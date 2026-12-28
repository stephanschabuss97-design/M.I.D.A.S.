'use strict';
/**
 * MODULE: supabase/api/select.js
 * Description: Führt autorisierte, generische REST-Abfragen auf Supabase-Tabellen aus (mit Filter-, Order-, Limit- und Offset-Unterstützung).
 * Submodules:
 *  - imports (Core- und Auth-Abhängigkeiten)
 *  - globals (Diagnose- und Config-Zugriff)
 *  - sbSelect (Hauptfunktion für dynamische REST-Abfragen)
 */

// SUBMODULE: imports @internal - REST- und Auth-Abhängigkeiten
import { baseUrlFromRest } from '../core/client.js?v=37';
import { fetchWithAuth } from '../core/http.js?v=37';
import { setConfigStatus } from '../auth/ui.js?v=37';

// SUBMODULE: globals @internal - Diagnose-Hook und globale Konfiguration
const globalWindow = typeof window !== 'undefined' ? window : undefined;
const diag =
  (globalWindow?.diag ||
    globalWindow?.AppModules?.diag ||
    globalWindow?.AppModules?.diagnostics ||
    { add() {} });

const getConf = (...args) => {
  const fn = globalWindow?.getConf;
  if (typeof fn !== 'function') return Promise.resolve(null);
  try {
    return Promise.resolve(fn(...args));
  } catch (err) {
    return Promise.reject(err);
  }
};

// SUBMODULE: sbSelect @public - generische Supabase-Select-Abfrage (REST)
export async function sbSelect({
  table,
  select,
  filters = [],
  order = null,
  limit = null,
  offset = null
}) {
  const tableName = typeof table === 'string' ? table.trim() : '';
  if (!tableName) {
    setConfigStatus('Bitte Tabelle konfigurieren.', 'error');
    const err = new Error('REST-Tabelle fehlt');
    err.status = 0;
    throw err;
  }

  const restUrl = await getConf('webhookUrl');
  const base = baseUrlFromRest(restUrl);
  if (!base) {
    setConfigStatus('Bitte REST-Endpoint konfigurieren.', 'error');
    const err = new Error('REST-Basis fehlt');
    err.status = 0;
    throw err;
  }

  const url = new URL(`${base}/rest/v1/${tableName}`);
  if (select) url.searchParams.set('select', select);
  for (const [key, value] of filters) url.searchParams.append(key, value);
  if (order) url.searchParams.set('order', order);
  if (limit) url.searchParams.set('limit', String(limit));
  if (offset !== null && offset !== undefined) {
    const normalizedOffset = Number(offset);
    if (!Number.isInteger(normalizedOffset) || normalizedOffset < 0) {
      throw new Error('REST-Offset muss eine nichtnegative Ganzzahl sein');
    }
    url.searchParams.set('offset', String(normalizedOffset));
  }

  const res = await fetchWithAuth(
    (headers) => fetch(url.toString(), { headers }),
    { requestUrl: url.toString(),  tag: `sbSelect:${tableName}`, maxAttempts: 2 }
  );
  if (!res.ok) {
    let details = '';
    try {
      const errJson = await res.json();
      details = errJson?.message || errJson?.details || '';
    } catch (_) {
      /* ignore */
    }
    diag.add?.('[sbSelect] REST failed code=read_failed');
    throw new Error(`REST ${tableName} failed ${res.status} - ${details}`);
  }
  return await res.json();
}

/** Stable descending keyset. A short response is not proof of exhaustion.
 * A page includes the entire last day. The next request resumes below it.
 * Only date/UUID fields supplied by our typed readers enter the predicate.
 */
export async function readDayGroups({ table, select, filters, field = 'day', days = Infinity,
  before = null, current = () => true }) {
  const result = [];
  let cursor = null;
  let groups = 0;
  const ids = new Set();
  while (current()) {
    const where = filters.slice();
    if (before) where.push([field, 'lt.' + before]);
    if (cursor) {
      const day = cursor[field];
      where.push(['or', '(' + field + '.lt.' + day + ',and(' + field + '.eq.' + day + ',id.lt.' + cursor.id + '))']);
    }
    const rows = await sbSelect({ table, select, filters: where, order: field + '.desc,id.desc', limit: Math.min(256, days * 2 + 1) });
    if (!Array.isArray(rows)) throw new Error('Invalid page');
    if (!rows.length) return { rows: result, before: null };
    for (const row of rows) {
      const day = row?.[field];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) ||
          !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(row.id) ||
          (before && day >= before) || ids.has(row.id) ||
          (cursor && (day > cursor[field] || (day === cursor[field] && row.id >= cursor.id)))) {
        throw new Error('Invalid or non-progressing page');
      }
      if (day !== cursor?.[field] && ++groups > days) {
        return { rows: result, before: cursor[field] };
      }
      ids.add(row.id);
      result.push(row);
      cursor = row;
    }
  }
  throw new Error('Reader closed');
}
