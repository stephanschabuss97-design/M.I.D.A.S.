'use strict';
/**
 * MODULE: supabase/api/vitals.js
 * Description: Aggregiert Vitaldaten aus Supabase-Views (Blutdruck, Körperwerte, Notizen) zu einer konsolidierten Tagesübersicht.
 * Submodules:
 *  - imports (Core- und Query-Abhängigkeiten)
 *  - globals (Diagnose-Hook)
 *  - calcMAPValue (Wrapper um globale MAP-Berechnung)
 *  - loadBpFromView (Blutdruckwerte)
 *  - loadBodyFromView (Körperwerte)
 *  - loadLabEventsRange (Labordaten)
 *  - loadNotesLastPerDay (letzte Notizen pro Tag)
 *  - joinViewsToDaily (Kombination aller Views in Tagesobjekte)
 *  - fetchDailyOverview (Hauptschnittstelle für Übersicht)
 */

// SUBMODULE: imports @internal - Supabase-Core und Hilfsfunktionen
import { fetchWithAuth } from '../core/http.js?v=37';
import { baseUrlFromRest } from '../core/client.js?v=37';
import { getUserId } from '../auth/core.js?v=37';
import { sbSelect, readDayGroups } from './select.js?v=37';

// SUBMODULE: globals @internal - Diagnose-Hook
const globalWindow = typeof window !== 'undefined' ? window : undefined;
const diag =
  (globalWindow?.diag ||
    globalWindow?.AppModules?.diag ||
    globalWindow?.AppModules?.diagnostics ||
    { add() {} });

// SUBMODULE: calcMAPValue @internal - Wrapper um globale calcMAP mit Fehlerabsicherung
const calcMAPValue = (sys, dia) => {
  const fn = globalWindow?.calcMAP;
  if (typeof fn !== 'function') {
    diag.add?.('[vitals] calcMAP not available on window');
    return null;
  }
  try {
    return fn(sys, dia);
  } catch (_) {
    diag.add?.('[vitals] calcMAP failed code=calculator_exception');
    return null;
  }
};

// SUBMODULE: normalizeBpCtx @internal - toleriert alte/neue ctx-Werte aus Views
const normalizeBpCtx = (ctx) => {
  const raw = (ctx ?? '').toString().trim();
  if (!raw) return null;

  // Accept: M/A (current), Morgen/Abend (legacy), morning/evening (optional)
  if (raw === 'M' || raw === 'Morgen' || raw.toLowerCase() === 'morning') return 'M';
  if (raw === 'A' || raw === 'Abend' || raw.toLowerCase() === 'evening') return 'A';

  return null;
};

// SUBMODULE: loadBpFromView @public - liest Blutdruckwerte aus v_events_bp
export async function loadBpFromView({ user_id, from, to }) {
  const filters = [['user_id', `eq.${user_id}`]];
  if (from) filters.push(['day', `gte.${from}`]);
  if (to) filters.push(['day', `lte.${to}`]);
  return (await readDayGroups({
    table: 'v_events_bp',
    select: 'id,day,ctx,sys,dia,pulse,comment',
    filters
  })).rows.reverse();
}

// SUBMODULE: loadBodyFromView @public - liest Körperdaten aus v_events_body
export async function loadBodyFromView({ user_id, from, to }) {
  const filters = [['user_id', `eq.${user_id}`]];
  if (from) filters.push(['day', `gte.${from}`]);
  if (to) filters.push(['day', `lte.${to}`]);
  return (await readDayGroups({
    table: 'v_events_body',
    select: 'id,day,kg,cm,fat_pct,muscle_pct,fat_kg,muscle_kg',
    filters
  })).rows.reverse();
}

// SUBMODULE: loadLabEventsRange @public - liest Laborwerte aus v_events_lab
export async function loadLabEventsRange({ user_id, from, to }) {
  const filters = [['user_id', `eq.${user_id}`]];
  if (from) filters.push(['day', `gte.${from}`]);
  if (to) filters.push(['day', `lte.${to}`]);
  return (await readDayGroups({
    table: 'v_events_lab',
    select: 'id,day,egfr,creatinine,hba1c,ldl,potassium,ckd_stage,doctor_comment',
    filters
  })).rows.reverse();
}

// SUBMODULE: loadLatestLabSnapshot @public - liefert letzte Labor-Messung (inkl. CKD-Stufe)
export async function loadLatestLabSnapshot({ user_id } = {}) {
  const uid = user_id || (await getUserId());
  if (!uid) return null;
  const filters = [['user_id', `eq.${uid}`]];
  const rows = await sbSelect({
    table: 'v_events_lab',
    select: 'id,day,egfr,creatinine,hba1c,ldl,potassium,ckd_stage,doctor_comment',
    filters,
    order: 'day.desc',
    limit: 1
  });
  if (Array.isArray(rows) && rows.length) {
    return rows[0];
  }
  return null;
}

// SUBMODULE: loadNotesLastPerDay @internal - extrahiert letzte Notizen pro Tag
const loadNotesLastPerDay = async ({ user_id, from, to }) => {
  const filters = [
    ['user_id', `eq.${user_id}`],
    ['type', 'eq.note']
  ];
  if (from) filters.push(['day', `gte.${from}`]);
  if (to) filters.push(['day', `lte.${to}`]);
  const { rows } = await readDayGroups({
    table: 'health_events',
    select: 'id,day,ts,payload',
    filters
  });
  const grouped = new Map();
  for (const row of rows) {
    const text = (row?.payload?.text || '').trim();
    if (!text) continue;
    if (!grouped.has(row.day)) grouped.set(row.day, []);
    grouped.get(row.day).push({ ts: row.ts, text });
  }
  const out = [];
  for (const [day, entries] of grouped.entries()) {
    entries.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    const lastTs = entries.length ? entries[entries.length - 1].ts : null;
    out.push({ day, ts: lastTs, text: entries.map((entry) => entry.text).join(' ') });
  }
  return out;
};

// SUBMODULE: joinViewsToDaily @internal - fusioniert View-Ergebnisse zu Tagesobjekten
const joinViewsToDaily = ({ bp, body, notes = [] }) => {
  const days = new Map();
  const appendNote = (entry, text) => {
    const raw = (text || '').trim();
    if (!raw) return;
    if (entry.notes) {
      entry.notes = `${entry.notes}\n${raw}`.trim();
      return;
    }
    entry.notes = raw;
  };
  const ensure = (day) => {
    let entry = days.get(day);
    if (!entry) {
      entry = {
        date: day,
        morning: { sys: null, dia: null, pulse: null, map: null },
        evening: { sys: null, dia: null, pulse: null, map: null },
        weight: null,
        waist_cm: null,
        fat_pct: null,
        muscle_pct: null,
        fat_kg: null,
        muscle_kg: null,
        notes: '',
        remoteIds: [],
        hasCloud: true
      };
      days.set(day, entry);
    }
    return entry;
  };

  for (const row of body) {
    const entry = ensure(row.day);
    if (row.kg != null) entry.weight = Number(row.kg);
    if (row.cm != null) entry.waist_cm = Number(row.cm);
    if (row.fat_pct != null) entry.fat_pct = Number(row.fat_pct);
    if (row.muscle_pct != null) entry.muscle_pct = Number(row.muscle_pct);
    if (row.fat_kg != null) entry.fat_kg = Number(row.fat_kg);
    if (row.muscle_kg != null) entry.muscle_kg = Number(row.muscle_kg);
  }

  // Body metrics
  for (const row of bp) {
    const entry = ensure(row.day);
    const nctx = normalizeBpCtx(row.ctx);
    const block = nctx === 'M' ? entry.morning : nctx === 'A' ? entry.evening : null;

      if (block) {
        if (row.sys != null) block.sys = Number(row.sys);
        if (row.dia != null) block.dia = Number(row.dia);
        if (row.pulse != null) block.pulse = Number(row.pulse);
        if (block.sys != null && block.dia != null) {
        let mapValue = null;
        try {
          mapValue = calcMAPValue(block.sys, block.dia);
        } catch (_) {
          // calcMAPValue should already guard, but keep this to be defensive
          diag.add?.('[vitals] calcMAP failed code=aggregation_exception');
        }
        block.map = mapValue ?? null;
      }
    }
    const commentRaw = (row.comment || '').trim();
    if (commentRaw && nctx) {
      const prefix = nctx === 'M' ? '[Morgens] ' : '[Abends] ';
      appendNote(entry, `${prefix}${commentRaw}`);
    }
  }

  // Notes
  for (const note of notes) {
    const entry = ensure(note.day);
    appendNote(entry, note.text || '');
  }

  return Array.from(days.values()).sort((a, b) => b.date.localeCompare(a.date));
};

// SUBMODULE: fetchDailyOverview @public - Hauptschnittstelle für Tagesübersicht
export async function fetchDailyOverview(fromIso, toIso) {
  const userId = await getUserId();
  if (!userId) throw new Error('Missing session');

  const [bp, body, notes] = await Promise.all([
    loadBpFromView({ user_id: userId, from: fromIso, to: toIso }),
    loadBodyFromView({ user_id: userId, from: fromIso, to: toIso }),
    loadNotesLastPerDay({ user_id: userId, from: fromIso, to: toIso })
  ]);

  return joinViewsToDaily({ bp, body, notes });
}

// BP and notes share one cursor so a note-only day cannot fall between two pages.
export async function loadDoctorDays({ tab, userId, before, current }) {
  const filters = [['user_id', 'eq.' + userId]];
  let table, select;
  if (tab === 'bp') {
    table = 'health_events';
    select = 'day,id,type,ctx,payload';
    filters.push(['type', 'in.(bp,note)']);
  } else if (tab === 'body') {
    table = 'v_events_body';
    select = 'id,day,kg,cm,fat_pct,muscle_pct,fat_kg,muscle_kg';
  } else if (tab === 'lab') {
    table = 'v_events_lab';
    select = 'id,day,egfr,creatinine,hba1c,ldl,potassium,ckd_stage,doctor_comment';
  } else {
    throw new Error('Unknown detail tab');
  }
  const page = await readDayGroups({ table, select, filters, before, days: 12, current });
  if (tab === 'lab') return page;
  const bp = [], keys = new Map(), notes = new Map();
  for (const row of page.rows) {
    if (!keys.has(row.day)) keys.set(row.day, {});
    const key = keys.get(row.day);
    if (tab === 'body') key.body = row.id;
    else if (row.type === 'note') {
      key.note = row.id;
      notes.set(row.day, row.payload.text);
    } else {
      const ctx = normalizeBpCtx(row.ctx);
      if (!ctx || row.type !== 'bp' || key[ctx]) throw new Error('Invalid BP context');
      key[ctx] = row.id;
      bp.push({ ...row.payload, day: row.day, ctx });
    }
  }
  bp.sort((left, right) => right.ctx.localeCompare(left.ctx));
  const rows = joinViewsToDaily({
    bp, body: tab === 'body' ? page.rows : [],
    notes: Array.from(notes.keys(), day => ({ day }))
  });
  for (const row of rows) {
    row.ids = keys.get(row.date);
    row.dayNote = notes.get(row.date);
  }
  return { rows, before: page.before };
}

// Probe only dates under the existing owner/RLS contract. The snapshot RPC
// remains the sole source of sessions, labels, durations and counts.
export async function findActivityDay(userId, through) {
  const days = await Promise.all(['v_events_activity', 'health_activity_sessions'].map(async table => {
    const rows = await sbSelect({
      table, select: 'day', filters: [['user_id', 'eq.' + userId], ['day', 'lte.' + through]],
      order: 'day.desc,id.desc', limit: 1
    });
    if (!Array.isArray(rows) || (rows.length && (!/^\d{4}-\d{2}-\d{2}$/.test(rows[0]?.day)
        || rows[0].day > through))) throw new Error('Invalid activity boundary');
    return rows[0]?.day || '';
  }));
  return days.sort().pop();
}

// The editor reads authoritative decimal strings. Never rebuild a payload from
// rounded cards or send a mutation through syncWebhook's insert fallback.
export async function correctHealthEvent(target, current, action = 'read', changes = {}) {
  const { id, day, type, ctx = null, version } = target;
  const base = baseUrlFromRest(await globalWindow.getConf('webhookUrl'));
  if (!base || !current() || !navigator.onLine) throw new Error('Unavailable');
  const url = base + '/rest/v1/rpc/correct_health_event';
  const body = JSON.stringify({
    p_id: id, p_day: day, p_type: type, p_ctx: ctx, p_action: action,
    p_expected: action === 'read' ? null : version, p_changes: changes
  });
  const result = await fetchWithAuth(async headers => {
    if (!current() || !navigator.onLine) throw new Error('Closed');
    return fetch(url, { method: 'POST', headers, body, redirect: 'error', cache: 'no-store',
      signal: AbortSignal.timeout(10000) });
  }, { requestUrl: url, tag: 'single-event', maxAttempts: 0, retry401: false });
  if (!result.ok || !current()) throw new Error('Unconfirmed');
  const row = await result.json();
  if (!current()) throw new Error('Closed');
  if (row?.status === 'missing' || row?.status === 'conflict') return row;
  if (row?.status !== action || row.id !== id || row.day !== day || row.type !== type ||
      row.ctx !== ctx || typeof row.version !== 'string' || !row.version ||
      !Number.isFinite(Date.parse(row.ts)) || !row.fields || typeof row.fields !== 'object' ||
      (type === 'bp' && row.fields.ctx !== ctx) ||
      (action !== 'read' && (row.ts !== target.ts || typeof row.latest !== 'boolean'))) {
    throw new Error('Unexpected correction result');
  }
  return row;
}
