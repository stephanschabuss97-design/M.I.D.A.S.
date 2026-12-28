'use strict';
/**
 * MODULE: bp.js
 * Description: Verwaltet Blutdruck-Erfassung, Validierung und Persistierung inkl. Kommentar-Pflicht, Panel-Reset und Datensynchronisation.
 * Submodules:
 *  - requiresBpComment (public, Kommentar-Pflichtprüfung)
 *  - updateBpCommentWarnings (public, UI-Hinweislogik)
 *  - bpFieldId / bpSelector (internal, ID-Mapping)
 *  - resetBpPanel (public, Panel-Reset)
 *  - blockHasData (internal, Eingabe-Erkennung)
 *  - saveBlock (public, Messwert-Speicherung)
 *  - appendNote (internal, Zusatz-Notizen)
 *  - allocateNoteTimestamp (internal, Zeitstempel-Generator)
 *  - API export & global attach (internal)
 */

// SUBMODULE: namespace init @internal - initialisiert globales Modul-Objekt
(function(global){
  global.AppModules = global.AppModules || {};
  const appModules = global.AppModules;
  const doc = global.document;
  const feedbackApi = appModules.feedback || global.AppModules?.feedback || null;
  const BP_CONTEXTS = Object.freeze(['M','A']);
  const CONTEXT_LABELS = Object.freeze({ M: 'Morgen', A: 'Abend' });
  const BP_SYS_THRESHOLD = 130;
  const BP_DIA_THRESHOLD = 90;
  const BP_SYS_MIN = 60;
  const BP_SYS_MAX = 260;
  const BP_DIA_MIN = 40;
  const BP_DIA_MAX = 160;
  const BP_PULSE_MIN = 25;
  const BP_PULSE_MAX = 240;
  const BP_WARN_ON_COLLISION = Boolean(global?.BP_DEBUG_COLLISIONS);

  const createBaseEntry =
    appModules.captureEntry?.createBaseEntry ||
    ((date, time, contextLabel) => {
      const safeDate = typeof date === 'string' && date ? date : todayStr();
      const safeTime = typeof time === 'string' && time ? time : '12:00';
      const iso = new Date(`${safeDate}T${safeTime}`).toISOString();
      const ts = new Date(`${safeDate}T${safeTime}`).getTime();
      return {
        date: safeDate,
        time: safeTime,
        dateTime: iso,
        ts,
        context: contextLabel || 'Tag',
        sys: null,
        dia: null,
        pulse: null,
        weight: null,
        map: null,
        notes: ''
      };
    });

  const normalizeContext = (ctx) => {
    if (ctx === 'A' || ctx === 'M') return ctx;
    throw new Error(`Invalid BP context "${ctx}"`);
  };

const getCommentElementUnsafe = (normalizedCtx) => {
  return document.getElementById(bpFieldId('bpComment', normalizedCtx));
};

  const getCommentElement = (ctx) => {
    const normalized = normalizeContext(ctx);
    return getCommentElementUnsafe(normalized);
  };

  const highPressure = (sys, dia) => sys > BP_SYS_THRESHOLD || dia > BP_DIA_THRESHOLD;

  function requiresBpComment(which) {
    let ctx;
    try {
      ctx = normalizeContext(which);
    } catch (_) {
      return false;
    }
    const sys = Number($(bpSelector('sys', ctx))?.value);
    const dia = Number($(bpSelector('dia', ctx))?.value);
    const el = getCommentElement(ctx);
    const comment = (el?.value || "").trim();
    return highPressure(sys, dia) && !comment;
  }

  function updateBpCommentWarnings() {
    BP_CONTEXTS.forEach(which => {
      let needs = false;
      try {
        needs = requiresBpComment(which);
      } catch (_) {
        needs = false;
      }
      const el = getCommentElement(which);
      if (!el) return;
      if (needs) {
        el.style.outline = "2px solid var(--danger)";
        el.setAttribute("aria-invalid", "true");
      } else {
        el.style.outline = "";
        el.removeAttribute("aria-invalid");
      }
    });
  }

  // SUBMODULE: bpFieldId @internal - maps BP field ids for capture contexts
  function bpFieldId(base, ctx){
    if (base === 'sys' && ctx === 'M') return 'captureAmount';
    return base + ctx;
  }

  // SUBMODULE: bpSelector @internal - resolves selector for BP inputs
  function bpSelector(base, ctx){
    return base === 'sys' && ctx === 'M' ? '#captureAmount' : `#${base}${ctx}`;
  }

  // SUBMODULE: resetBpPanel @internal - clears BP inputs per context
  function resetBpPanel(which, opts = {}) {
    const { focus = true } = opts;
    if (opts.intent) {
      feedbackApi?.feedback?.('vitals:reset', { intent: true, source: 'user' });
    }
    let ctx;
    try {
      ctx = normalizeContext(which);
    } catch (_) {
      ctx = 'M';
    }
    ['sys','dia','pulse','bpComment'].forEach(id => {
      const el = document.getElementById(bpFieldId(id, ctx));
      if (el) el.value = '';
    });
    updateBpCommentWarnings();
    if (focus) {
      const target = document.getElementById(bpFieldId('sys', ctx));
      if (target) target.focus();
    }
  }

  // SUBMODULE: blockHasData @internal - detects if BP panel has any input before saving
  function blockHasData(which){
    let ctx;
    try {
      ctx = normalizeContext(which);
    } catch (_) {
      return false;
    }
    const getVal = (sel) => document.querySelector(sel)?.value?.trim();
    const sys = getVal(bpSelector('sys', ctx));
    const dia = getVal(`#dia${ctx}`);
    const pulse = getVal(`#pulse${ctx}`);
    const commentEl = getCommentElement(ctx);
    const comment = (commentEl?.value || "").trim();
    return !!(sys || dia || pulse || comment);
  }

  // SUBMODULE: saveBlock @internal - persists BP measurements and optional comments
  const resolveContextLabel = (ctx, providedLabel) => {
    if (typeof providedLabel === 'string' && providedLabel.trim()) {
      return providedLabel.trim();
    }
    return CONTEXT_LABELS[ctx] || null;
  };

  const isFiniteBpNumber = (value) => typeof value === 'number' && Number.isFinite(value);

  const inBpRange = (value, min, max) => isFiniteBpNumber(value) && value >= min && value <= max;

  function validateMeasurement(sys, dia, bpm) {
    if (!inBpRange(sys, BP_SYS_MIN, BP_SYS_MAX)) return 'bp-systolic-out-of-range';
    if (!inBpRange(dia, BP_DIA_MIN, BP_DIA_MAX)) return 'bp-diastolic-out-of-range';
    if (sys <= dia) return 'bp-order-invalid';
    if (bpm != null && !inBpRange(bpm, BP_PULSE_MIN, BP_PULSE_MAX)) return 'bp-pulse-out-of-range';
    return null;
  }

  // Existing measurements must also satisfy the narrower SQL 13 contract.
  appModules.bp = Object.assign(appModules.bp || {}, {
    highPressure,
    correctionRanges: { sys: [70, BP_SYS_MAX], dia: [BP_DIA_MIN, BP_DIA_MAX], pulse: [35, 200] },
    validateMeasurement
  });

  async function persistBpEntry({
    context,
    systolic,
    diastolic,
    pulse = null,
    date,
    time,
    contextLabel,
    bpComment = '',
    source = 'user'
  } = {}) {
    let ctx;
    try {
      ctx = normalizeContext(context);
    } catch (err) {
      return { ok: false, reason: 'bp-context-invalid', error: err };
    }

    const sys = Number(systolic);
    const dia = Number(diastolic);
    const bpm = pulse == null ? null : Number(pulse);
    const reason = validateMeasurement(sys, dia, bpm);
    if (reason) return { ok: false, reason };

    const resolvedDate = typeof date === 'string' && date ? date : $("#date")?.value || todayStr();
    const resolvedTime = typeof time === 'string' && time ? time : (ctx === 'M' ? '07:00' : '22:00');
    const resolvedContextLabel = resolveContextLabel(ctx, contextLabel);
    if (!resolvedContextLabel) {
      return { ok: false, reason: 'bp-context-label-missing' };
    }

    const entry = createBaseEntry(resolvedDate, resolvedTime, resolvedContextLabel);
    entry.sys = sys;
    entry.dia = dia;
    entry.pulse = bpm;
    entry.map = calcMAP(sys, dia);
    entry.notes = '';
    entry.bp_comment = `${bpComment || ''}`.trim();

    const localId = await addEntry(entry);
    await syncWebhook(entry, localId);
    if (doc) {
      try {
        doc.dispatchEvent(new CustomEvent('bp:changed', {
          detail: {
            context: ctx,
            contextLabel: resolvedContextLabel,
            dayIso: resolvedDate,
            date: resolvedDate,
            source
          }
        }));
      } catch (_) {
        // ignore
      }
    }
    feedbackApi?.feedback?.('vitals:save', {
      intent: true,
      source,
      dedupeKey: `vitals:save:bp:${ctx}`
    });
    return {
      ok: true,
      context: ctx,
      date: resolvedDate,
      localId,
      entry
    };
  }

  async function saveIntentMeasurement(options = {}) {
    return persistBpEntry({
      context: options.context || options.which,
      systolic: options.systolic,
      diastolic: options.diastolic,
      pulse: options.pulse,
      date: options.date,
      time: options.time,
      contextLabel: options.contextLabel,
      bpComment: options.bpComment,
      source: options.source || 'assistant-intent'
    });
  }

  async function saveBlock(contextLabelInput, which, includeWeight=false, force=false){
  let ctx;
  try {
    ctx = normalizeContext(which);
  } catch (err) {
    try {
      diag.add?.(`[bp] invalid context "${which}": ${err?.message || err}`);
    } catch (_) { /* noop */ }
    uiError?.('Ung\u00fcltiger Messkontext \u2013 bitte morgens oder abends ausw\u00e4hlen.');
    return false;
  }
  const date = $("#date").value || todayStr();
  const time = ctx === 'M' ? '07:00' : '22:00';
  const contextLabel = resolveContextLabel(ctx, contextLabelInput);
  if (!contextLabel) {
    diag.add?.(`[bp] saveBlock missing context label for "${ctx}"`);
    uiError?.('Messzeitpunkt konnte nicht ermittelt werden.');
    return false;
  }

  const sys   = $(bpSelector('sys', ctx)).value   ? toNumDE($(bpSelector('sys', ctx)).value)   : null;
  const dia   = $(`#dia${ctx}`).value   ? toNumDE($(`#dia${ctx}`).value)   : null;
  const pulse = $(`#pulse${ctx}`).value ? toNumDE($(`#pulse${ctx}`).value) : null;

  const commentEl = getCommentElement(ctx);
  const comment = (commentEl?.value || '').trim();

  const hasAny = (sys != null) || (dia != null) || (pulse != null);
  const hasComment = comment.length > 0;

  if (!force && !hasAny && !hasComment) return false;
  if (hasComment && !hasAny) {
    const sysEl = document.getElementById(bpFieldId('sys', ctx));
    const diaEl = document.getElementById(bpFieldId('dia', ctx));
    if (sysEl && diaEl) {
      sysEl.required = true;
      diaEl.required = true;
      sysEl.reportValidity?.();
      diaEl.reportValidity?.();
      sysEl.required = false;
      diaEl.required = false;
    }
    return null;
  }

  if (hasAny){
    if ((sys != null && dia == null) || (dia != null && sys == null)){
      const sysEl = document.getElementById(bpFieldId('sys', ctx));
      const diaEl = document.getElementById(bpFieldId('dia', ctx));
      if (sysEl && diaEl) {
        sysEl.required = true;
        diaEl.required = true;
        if (sys == null) sysEl.reportValidity?.();
        if (dia == null) diaEl.reportValidity?.();
        sysEl.required = false;
        diaEl.required = false;
      }
      return null;
    }
    if (pulse != null && (sys == null || dia == null)){
      const sysEl = document.getElementById(bpFieldId('sys', ctx));
      const diaEl = document.getElementById(bpFieldId('dia', ctx));
      if (sysEl && diaEl) {
        sysEl.required = true;
        diaEl.required = true;
        sysEl.reportValidity?.();
        diaEl.reportValidity?.();
        sysEl.required = false;
        diaEl.required = false;
      }
      return null;
    }

    const persisted = await persistBpEntry({
      context: ctx,
      systolic: sys,
      diastolic: dia,
      pulse,
      date,
      time,
      contextLabel,
      bpComment: comment,
      source: 'user'
    });
    if (!persisted?.ok) {
      uiError?.('Speichern fehlgeschlagen. Bitte erneut versuchen.');
      return false;
    }
  }

  if (hasComment){
    if (commentEl) commentEl.value = '';
    updateBpCommentWarnings();
  }

  return hasAny || hasComment;
  }

  // SUBMODULE: appendNote @internal - stores supplemental note entries for BP comments
  async function appendNote(date, prefix, text){
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    const stamp = allocateNoteTimestamp(date);
    const entry = createBaseEntry(date, stamp.time, 'Tag');
    entry.dateTime = stamp.iso;
    entry.ts = stamp.ts;
    entry.notes = prefix + trimmed;
    const localId = await addEntry(entry);
    await syncWebhook(entry, localId);
  }

  // SUBMODULE: allocateNoteTimestamp @internal - generates staggered timestamps for notes
  function allocateNoteTimestamp(date){
    const base = new Date(date + "T22:30:00");
    const now = Date.now();
    const minuteOffset = now % 60;
    const secondOffset = Math.floor(now / 1000) % 60;
    base.setMinutes(base.getMinutes() + minuteOffset);
    base.setSeconds(base.getSeconds() + secondOffset);
    const iso = base.toISOString();
    return { iso, ts: base.getTime(), time: iso.slice(11,16) };
  }

// SUBMODULE: API export & global attach @internal - registriert Öffentliche Methoden unter AppModules.bp
  const bpApi = {
    requiresBpComment,
    updateBpCommentWarnings,
    resetBpPanel,
    blockHasData,
    saveBlock,
    saveIntentMeasurement
  };
  appModules.bp = Object.assign(appModules.bp || {}, bpApi);
  global.AppModules.bp = appModules.bp;
  // Expose functions globally, skip silently on collision (warn if debug enabled)
  Object.entries(bpApi).forEach(([name, fn]) => {
    if (typeof global[name] !== 'undefined') {
      if (BP_WARN_ON_COLLISION) {
        const existing = global[name];
        console.warn('[bp] global collision', {
          name,
          existingType: typeof existing,
          incomingType: typeof fn
        });
      }
      return;
    }
    global[name] = fn;
  });
})(typeof window !== 'undefined' ? window : globalThis);
