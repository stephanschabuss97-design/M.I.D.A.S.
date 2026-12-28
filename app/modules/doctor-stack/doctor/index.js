'use strict';
/**
 * MODULE: app/doctor.js
 * Description: Steuert die Arzt-Ansicht lädt Tagesdaten, verwaltet Sperrlogik (Unlock), Scrollstatus und Exportfunktionen.
 * Submodules:
 *  - globals (AppModules, diag, Scroll-State)
 *  - access-control (Doctor-Unlock-Logik und Fehlerbehandlung)
 *  - renderDoctor (Haupt-Renderer mit Zugriffsschutz, Scrollwiederherstellung und Seitennavigation)
 *  - renderDoctorDay (Template-Funktion für Tageskarten)
 *  - exportDoctorJson (Exportfunktion für alle Gesundheitsdaten als JSON)
 *  - doctorApi (Registrierung im global.AppModules-Namespace)
 */

// SUBMODULE: globals @internal - Initialisierung globaler Handles & State
(function(global){
  global.AppModules = global.AppModules || {};
  const appModules = global.AppModules;
  const getSupabaseState = () => getSupabaseApi()?.supabaseState || {};
  const isAuthReady = () => getSupabaseState()?.authState !== 'unknown';
  const isStageReady = () => {
    const bootFlow = global.AppModules?.bootFlow;
    if (!bootFlow?.isStageAtLeast) return isAuthReady();
    return bootFlow.isStageAtLeast('INIT_MODULES') && isAuthReady();
  };
  const DEBUG_DOCTOR_LOGS =
    typeof appModules?.config?.DEV_ALLOW_DEFAULTS === 'boolean'
      ? appModules.config.DEV_ALLOW_DEFAULTS
      : false;
  const logDoctorConsole = (level, ...args) => {
    if (!DEBUG_DOCTOR_LOGS) return;
    try {
      global.console?.[level]?.(...args);
    } catch (_) {
      /* noop */
    }
  };
  const DOCTOR_TABS = ['bp', 'body', 'lab', 'activity'];
  const MAX_DOCTOR_RANGE_DAYS = 400;
  let __doctorActiveTab = DOCTOR_TABS[0];
  const getSupabaseApi = () => global.AppModules?.supabase || {};
  const toast =
    global.toast ||
    appModules.ui?.toast ||
    ((msg) => {
      try {
        diag.add?.(`[doctor:toast] ${msg}`);
      } catch (_) {}
      logDoctorConsole('info', '[doctor]', msg);
    });
  const escapeAttr = (value = '') =>
    String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] || ch));
  const fmtDateDE = (iso) => {
    if (!iso) return '-';
    try {
      const d = new Date(`${iso}T00:00:00Z`);
      if (Number.isNaN(d.getTime())) throw new Error('invalid');
      return d.toLocaleDateString('de-AT', { timeZone: 'Europe/Vienna', weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (_) {
      return '-';
    }
  };
  const TRENDPILOT_SEVERITY_META = {
    warning: { label: 'Warnung', className: 'is-warning' },
    critical: { label: 'Kritisch', className: 'is-critical' }
  };
  const getSeverityMeta = (severity) =>
    TRENDPILOT_SEVERITY_META[severity] || { label: 'Info', className: 'is-info' };

  const TRENDPILOT_TEXT_MAP = {
    'bp-trend-v1': {
      doctor:
        'BP-Trend: Wochenmittel ueber Baseline. Baseline {baseline_sys}/{baseline_dia}, aktuell {avg_sys}/{avg_dia}, Delta {delta_sys}/{delta_dia}, Dauer {weeks} Wochen.'
    },
    'body-weight-trend-v1': {
      doctor:
        'Gewicht-Trend: Wochenmittel ueber Baseline. Baseline {baseline_kg} kg, aktuell {avg_kg} kg, Delta {delta_kg} kg, Dauer {weeks} Wochen.'
    },
    'lab-egfr-creatinine-trend-v1': {
      doctor:
        'Labor-Trend: eGFR/Kreatinin. Baseline {baseline_egfr}/{baseline_creatinine}, aktuell {avg_egfr}/{avg_creatinine}, Delta {delta_egfr}/{delta_creatinine}, Dauer {weeks} Wochen.'
    },
    'bp-weight-correlation-v1': {
      doctor:
        'BP/Gewicht-Korrelation: Gewicht Delta {weight_delta_kg} kg, Zeitraum {window_from} bis {window_to}, BP-Events: {bp_event_ids}, Body-Events: {body_event_ids}.'
    },
    'baseline-normalized-v1': {
      doctor:
        'Baseline neu gesetzt: {baseline_sys}/{baseline_dia} seit {baseline_from} (stabile Wochen: {sample_weeks}).'
    }
  };

  const formatTrendpilotText = (template, payload) => {
    if (!template) return '';
    return String(template).replace(/\{(\w+)\}/g, (_, key) => {
      const value = payload?.[key];
      if (value == null) return '-';
      if (Array.isArray(value)) return value.join(', ');
      if (typeof value === 'number') return value.toFixed(1).replace(/\.0$/, '');
      return String(value);
    });
  };

  // SUBMODULE: access-control @internal - Unlock- und Authentifizierungslogik
  const fallbackRequireDoctorUnlock = async () => {
    diag.add?.('[doctor] requireDoctorUnlock missing - blocking access');
    logDoctorConsole('warn', '[doctor] requireDoctorUnlock not available; denying unlock');
    return false;
  };
  const getAuthGuardState = () => {
    const api = global.AppModules?.supabase;
    const state = api?.authGuardState;
    return state && typeof state === 'object' ? state : null;
  };
  const el = (id) => global.document?.getElementById(id);
  const isDoctorUnlockedSafe = () => !!getAuthGuardState()?.doctorUnlocked
    && getSupabaseState().authState === 'auth'
    && !global.document?.body?.classList.contains('app-locked');
  const doctorVisible = () => el('hubDoctorPanel')?.classList.contains('hub-panel-open');
  const currentAccess = () => {
    const { lastUserId, clientGeneration } = getSupabaseState();
    const lifecycle = primaryReportState.lifecycle;
    return () => doctorVisible() && isDoctorUnlockedSafe() && !!lastUserId
      && primaryReportState.lifecycle === lifecycle
      && getSupabaseState().lastUserId === lastUserId
      && getSupabaseState().clientGeneration === clientGeneration;
  };
  const requestDoctorUnlock = async () => {
    const unlockFn = global.AppModules?.supabase?.requireDoctorUnlock;
    if (typeof unlockFn === 'function') {
      return unlockFn();
    }
    return fallbackRequireDoctorUnlock();
  };
  const logDoctorError = (msg) => diag.add?.('[doctor] ' + msg);

  const resolveLabRangeLoader = () => {
    const api = getSupabaseApi();
    return typeof api.loadLabEventsRange === 'function' ? api.loadLabEventsRange : null;
  };

  const resolveUserIdFetcher = () => {
    const api = getSupabaseApi();
    return typeof api.getUserId === 'function' ? api.getUserId : null;
  };

  const formatTrendpilotRange = (entry, fmtDateDE) => {
    const from = entry?.window_from || entry?.day || '';
    const to = entry?.window_to || entry?.day || '';
    if (!from && !to) return '-';
    if (from && to && from != to) {
      return `${fmtDateDE(from)} - ${fmtDateDE(to)}`;
    }
    return fmtDateDE(from || to);
  };

  const resolveTrendpilotText = (entry) => {
    const payload = entry?.payload || {};
    const ruleId = payload.rule_id || entry?.source || '';
    const template = TRENDPILOT_TEXT_MAP[ruleId];
    const contextSentence = buildTrendpilotContextSentence(entry);
    if (template?.doctor) {
      const base = formatTrendpilotText(template.doctor, payload);
      return contextSentence ? `${base} ${contextSentence}` : base;
    }
    const fallback =
      payload.text ||
      payload.summary ||
      payload.rule_id ||
      entry?.source ||
      entry?.text ||
      'Trendpilot-Hinweis';
    return contextSentence ? `${fallback} ${contextSentence}` : fallback;
  };

  const buildTrendpilotContextSentence = (entry) => {
    if (!entry || (entry.severity !== 'warning' && entry.severity !== 'critical')) return '';
    if (entry.type === 'combined' || entry.type === 'lab') return '';
    const ctx = entry?.payload?.context;
    if (!ctx || typeof ctx !== 'object') return '';
    const weight = ctx.weight || {};
    const activity = ctx.activity || {};
    const bodycomp = ctx.bodycomp || {};
    const lab = ctx.lab || {};
    const weightUp = weight.trend === 'up';
    const waistUp = weight.waist_trend === 'up';
    const activityLevel = activity.level;
    const muscleUp = bodycomp.muscle_trend === 'up';
    const fatUp = bodycomp.fat_trend === 'up';
    const labDown = lab.egfr_trend === 'down';

    if (weightUp && waistUp) {
      return 'Kontext: Bauchumfang ist in der gleichen Phase gestiegen.';
    }
    if (weightUp && activityLevel === 'low') {
      return 'Kontext: Aktivitaet war in den letzten 4 Wochen niedrig.';
    }
    if (weightUp && activityLevel === 'high' && muscleUp) {
      return 'Kontext: Aktivitaet hoch, Muskelmasse ist gestiegen.';
    }
    if (weightUp && activityLevel === 'high' && fatUp) {
      return 'Kontext: Aktivitaet hoch, Fettanteil ist gestiegen.';
    }
    if (weightUp && activityLevel === 'high' && !muscleUp && !fatUp) {
      return 'Kontext: Aktivitaet hoch; Body-Comp fehlt fuer Einordnung.';
    }
    if (labDown) {
      return 'Kontext: Laborwerte in der Phase ruecklaeufig (eGFR).';
    }
    return '';
  };

  const renderTrendpilotRow = (entry, fmtDateDE) => {
    const severity = getSeverityMeta(entry.severity);
    const safeText = escapeAttr(resolveTrendpilotText(entry));
    const dateLabel = formatTrendpilotRange(entry, fmtDateDE);
    const ackLabel = entry.ack ? 'Bestätigt' : 'Akzeptieren';
    const ackDisabled = entry.ack ? ' disabled' : '';
    const ackClass = entry.ack ? 'ghost' : 'primary';
    return `
<article class="tp-row" data-trendpilot-id="${escapeAttr(entry.id || '')}">
  <div class="tp-meta">
    <span class="tp-date">${dateLabel}</span>
    <span class="tp-badge ${severity.className}">${severity.label}</span>
  </div>
  <div class="tp-text">${safeText}</div>
  <div class="tp-actions">
    <button class="btn ${ackClass}" type="button" data-trendpilot-action="ack"${ackDisabled}>${ackLabel}</button>
    <button class="btn ghost" type="button" data-trendpilot-action="delete">Löschen</button>
  </div>
</article>`;
  };

  const renderTrendpilotSection = (host, entries, fmtDateDE, { unavailable = false } = {}) => {
    if (!host) return;
    const count = entries?.length || 0;
    const countText = `${count} Hinweis${count === 1 ? '' : 'e'}`;
    let body = '';
    if (unavailable) {
      body = '<div class="doctor-trendpilot-empty">Trendpilot-Hinweise momentan nicht verfügbar.</div>';
    } else if (!entries?.length) {
      body = '<div class="doctor-trendpilot-empty">Keine Trendpilot-Hinweise vorhanden.</div>';
    } else {
      const rows = entries.map((entry) => renderTrendpilotRow(entry, fmtDateDE)).join('');
      body = `<div class="doctor-trendpilot-list">${rows}</div>`;
    }
    const hasUnacked = Array.isArray(entries) ? entries.some((entry) => !entry?.ack) : false;
    const openAttr = hasUnacked ? ' open' : '';
    host.innerHTML = `
<details class="doctor-accordion doctor-trendpilot-accordion"${openAttr}>
  <summary class="doctor-accordion-head">
    <strong>Trendpilot-Hinweise</strong>
    <span class="small">${countText}</span>
  </summary>
  <div class="doctor-accordion-body">
    ${body}
  </div>
</details>`;
  };

  const getDoctorTabPanels = () => {
    const doc = global.document;
    if (!doc) return {};
    return {
      bp: doc.getElementById('doctorTabBp'),
      body: doc.getElementById('doctorTabBody'),
      lab: doc.getElementById('doctorTabLab'),
      activity: doc.getElementById('doctorTabActivity')
    };
  };

  const primaryReportState = {
    userId: null,
    lifecycle: 0,
    status: 'idle',
    result: null,
    promise: null,
    createInFlight: false,
    pending: null,
    check: null
  };
  let reportCreateOpener = null;

  const validateLiveRange = (from, to) => {
    const reportsModule = global.AppModules?.reports;
    if (typeof reportsModule?.validateRangeReportInput === 'function') {
      return reportsModule.validateRangeReportInput({
        from,
        to,
        today: reportsModule.getViennaToday?.()
      });
    }
    const validIso = (value) => {
      const raw = String(value || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
      const date = new Date(`${raw}T00:00:00Z`);
      return !Number.isNaN(date.getTime())
        && date.toISOString().slice(0, 10) === raw;
    };
    const errors = [];
    if (!validIso(from)) errors.push('from_invalid');
    if (!validIso(to)) errors.push('to_invalid');
    if (validIso(from) && validIso(to) && from > to) errors.push('range_reversed');
    if (validIso(from) && validIso(to) && from <= to) {
      const spanDays =
        (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`))
          / 86_400_000 + 1;
      if (spanDays > MAX_DOCTOR_RANGE_DAYS) errors.push('range_too_long');
    }
    return { valid: errors.length === 0, errors, from, to };
  };

  const getLiveRangeErrorMessage = (validation) => {
    const errors = validation?.errors || [];
    if (errors.includes('future_to')) {
      return 'Das Bis-Datum darf nicht in der Zukunft liegen.';
    }
    if (errors.includes('range_reversed')) {
      return 'Das Von-Datum muss vor oder am Bis-Datum liegen.';
    }
    if (errors.includes('range_too_long')) {
      return `Der Zeitraum darf maximal ${MAX_DOCTOR_RANGE_DAYS} Tage umfassen.`;
    }
    return 'Bitte einen vollständigen gültigen Zeitraum wählen.';
  };

  const readPrimaryReportRange = () => {
    const report = primaryReportState.result?.report || null;
    const from = report?.period?.from || report?.payload?.period?.from || '';
    const to = report?.period?.to || report?.payload?.period?.to || '';
    const validation = validateLiveRange(from, to);
    return validation.valid
      ? { from: validation.from, to: validation.to, source: 'visible_report' }
      : null;
  };

  const shiftDay = (day, offset) =>
    new Date(Date.parse(day) + offset * 86400000).toISOString().slice(0, 10);
  const fallbackPeriod = () => {
    const to = getReportsModule().getViennaToday();
    return { from: shiftDay(to, -90), to };
  };
  let periodOpener = null;
  let exportTask = null;
  function closePeriod(focus = true) {
    const form = el('doctorPeriod');
    if (form) {
      form.hidden = true;
      form.reset();
    }
    periodOpener?.setAttribute('aria-expanded', 'false');
    if (focus) periodOpener?.focus();
    periodOpener = null;
  }
  function checkPeriod() {
    const result = validateLiveRange(el('doctorPeriodFrom').value, el('doctorPeriodTo').value);
    const count = (Date.parse(result.to) - Date.parse(result.from)) / 86400000 + 1;
    el('doctorPeriodDays').textContent = result.valid ? (count === 1 ? '1 Tag' : count + ' Tage') : '';
    el('doctorPeriodError').hidden = result.valid;
    el('doctorPeriodError').textContent = result.valid ? '' : getLiveRangeErrorMessage(result);
    return result;
  }
  async function openConsumerPeriod(action) {
    if (!isStageReady() || !doctorVisible() || primaryReportState.createInFlight) return;
    if (!isDoctorUnlockedSafe()) {
      const guard = getAuthGuardState();
      if (!guard) return;
      guard.pendingAfterUnlock = action;
      if (!await requestDoctorUnlock() || !guard.pendingAfterUnlock) return;
      guard.pendingAfterUnlock = null;
    }
    const current = currentAccess();
    if (primaryReportState.promise) await primaryReportState.promise;
    if (!current()) return;
    const chart = action === 'chart';
    const button = el(chart ? 'doctorChartBtn' : 'doctorExportJson');
    if (button === periodOpener) return closePeriod();
    closePeriod(false);
    closeReportCreatePanel({ restoreFocus: false });
    periodOpener = button;
    button.setAttribute('aria-expanded', 'true');
    const range = readPrimaryReportRange() || fallbackPeriod();
    const form = el('doctorPeriod');
    form.dataset.action = action;
    el('doctorExportScope').hidden = chart;
    el('doctorPeriodTitle').textContent = chart ? 'Verlauf' : 'Export JSON';
    el('doctorPeriodSubmit').textContent = chart ? 'Verlauf anzeigen' : 'JSON herunterladen';
    el('doctorPeriodFrom').value = range.from;
    el('doctorPeriodTo').value = range.to;
    for (const input of form.querySelectorAll('input')) input.max = getReportsModule().getViennaToday();
    checkPeriod();
    form.hidden = false;
    el('doctorPeriodFrom').focus({ preventScroll: true });
    form.scrollIntoView({ block: 'nearest' });
  }
  function submitPeriod(event) {
    event.preventDefault();
    if (!periodOpener || !currentAccess()()) return;
    const { valid, from, to } = checkPeriod();
    if (!valid) return;
    const action = event.currentTarget.dataset.action;
    closePeriod();
    if (action === 'chart') {
      appModules.charts.chartPanel.show({ range: { from, to }, metric: 'bp' });
      global.requestUiRefresh({ reason: 'doctor:chart-open', doctor: false, chart: true });
    } else if (action === 'export' && !exportTask) {
      const task = downloadExport({ from, to });
      exportTask = task;
      task.finally(() => { if (exportTask === task) exportTask = null; });
    }
  }

  const setPrimaryReportStatus = (message, state = 'loading') => {
    const doc = global.document;
    const statusEl = doc?.getElementById('doctorPrimaryReportStatus');
    if (!statusEl) return;
    statusEl.textContent = message || '';
    statusEl.hidden = !message;
    statusEl.classList.toggle('is-error', state === 'error');
    statusEl.classList.toggle('is-partial', state === 'partial');
    statusEl.dataset.state = state;
  };

  const closeReportCreatePanel = ({ restoreFocus = true } = {}) => {
    const doc = global.document;
    const panel = doc?.getElementById('doctorReportCreatePanel');
    const opener = doc?.getElementById('doctorNewRangeReportBtn');
    const errorEl = doc?.getElementById('doctorReportCreateError');
    if (panel) panel.hidden = true;
    if (opener) opener.setAttribute('aria-expanded', 'false');
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
    const focusTarget = reportCreateOpener;
    reportCreateOpener = null;
    if (
      restoreFocus
      && focusTarget?.isConnected
      && typeof focusTarget.focus === 'function'
    ) {
      focusTarget.focus();
    }
  };

  const setReportCreateBusy = (busy) => {
    const doc = global.document;
    const submitBtn = doc?.getElementById('doctorReportCreateSubmit');
    const fromInput = doc?.getElementById('doctorReportFrom');
    const toInput = doc?.getElementById('doctorReportTo');
    for (const id of ['doctorReportCreateCancel', 'doctorReportCreateDismiss']) el(id).disabled = busy;
    if (submitBtn) submitBtn.disabled = busy;
    if (fromInput) fromInput.disabled = busy;
    if (toInput) toInput.disabled = busy;
  };

  const resetDoctorState = ({ clearDom = true, status = 'loading', preserveUnlock = false } = {}) => {
    localOwner ??= getSupabaseState().lastUserId || null;
    const guard = getAuthGuardState();
    if (!preserveUnlock && guard) {
      guard.pendingAfterUnlock = null;
      if (guard.doctorUnlocked) {
        // The guard setter synchronously calls reset with preserveUnlock.
        guard.doctorUnlocked = false;
        return;
      }
    }
    closePeriod(false);
    if (exportTask) {
      exportTask = null;
      el('doctorExportJson').disabled = false;
      el('doctorExportJson').textContent = 'Export JSON';
    }
    if (appModules.charts?.chartPanel?.open) appModules.charts.chartPanel.hide();
    if (el('doctorPrimaryReportTitle')) el('doctorPrimaryReportTitle').textContent = 'Gespeicherter Bericht';
    el('doctorReportCreateForm')?.reset();
    primaryReportState.lifecycle += 1;
    primaryReportState.check = null;
    primaryReportState.pending = null;
    el('doctorReportReload').hidden = true;
    el('doctorNewRangeReportBtn').disabled = true;
    primaryReportState.userId = null;
    primaryReportState.status = 'idle';
    primaryReportState.result = null;
    primaryReportState.promise = null;
    primaryReportState.createInFlight = false;
    setReportCreateBusy(false);
    clearHistory();
    closeReportCreatePanel({ restoreFocus: false });
    const doc = global.document;
    const details = doc?.getElementById('doctorDailyWrap');
    const detailsBtn = doc?.getElementById('doctorDetailsBtn');
    if (details) details.hidden = true;
    if (detailsBtn) detailsBtn.setAttribute('aria-expanded', 'false');
    if (!clearDom) return;
    const reportHost = doc?.getElementById('doctorPrimaryReport');
    if (reportHost) reportHost.innerHTML = '';
    if (status === 'loading') {
      setPrimaryReportStatus('Bericht wird geladen ...', 'loading');
    } else {
      setPrimaryReportStatus('', status);
    }
  };

  const beginDoctorPanelLifecycle = () => {
    resetDoctorState({ clearDom: true, preserveUnlock: true });
    if (scrollRoot()) scrollRoot().scrollTop = 0;
    return primaryReportState.lifecycle;
  };

  const setDoctorActiveTab = (tab) => {
    const doc = global.document;
    if (!doc) return;
    const target = DOCTOR_TABS.includes(tab) ? tab : DOCTOR_TABS[0];
    __doctorActiveTab = target;
    doc.querySelectorAll('[data-doctor-tab]').forEach((btn) => {
      const btnTab = btn.getAttribute('data-doctor-tab');
      const isActive = btnTab === target;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
      if (btn.hasAttribute('aria-selected')) {
        btn.setAttribute('aria-selected', String(isActive));
      }
    });
    doc.querySelectorAll('[data-doctor-panel]').forEach((panel) => {
      const panelTab = panel.getAttribute('data-doctor-panel');
      const isActive = panelTab === target;
      panel.classList.toggle('is-active', isActive);
      panel.hidden = !isActive;
    });
  };

  const bindDoctorTabs = () => {
    const doc = global.document;
    if (!doc || doc.__doctorTabsBound) return;
    doc.addEventListener('click', (event) => {
      const btn = event.target?.closest?.('[data-doctor-tab]');
      if (!btn || !btn.closest('#doctor')) return;
      const tab = btn.getAttribute('data-doctor-tab');
      if (!tab) return;
      switchTab(tab);
    });
    doc.addEventListener('keydown', (event) => {
      const btn = event.target?.closest?.('[data-doctor-tab]');
      if (!btn || !btn.closest('#doctor')) return;
      const tabButtons = Array.from(
        doc.querySelectorAll('#doctor [data-doctor-tab]')
      );
      const currentIndex = tabButtons.indexOf(btn);
      if (currentIndex < 0) return;
      let nextIndex = currentIndex;
      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % tabButtons.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + tabButtons.length) % tabButtons.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabButtons.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      const nextButton = tabButtons[nextIndex];
      switchTab(nextButton.getAttribute('data-doctor-tab'));
      nextButton.focus({ preventScroll: true });
    });
    setDoctorActiveTab(__doctorActiveTab);
    doc.__doctorTabsBound = true;
  };

  if (global.document?.readyState === 'loading') {
    global.document.addEventListener('DOMContentLoaded', bindDoctorTabs, { once: true });
  } else {
    bindDoctorTabs();
  }

  // A page is published as a unit, only while this panel, tab and session still own it.
  const pages = new Map();
  const detailsOpen = () => doctorVisible() && !el('doctorDailyWrap')?.hidden && isDoctorUnlockedSafe();
  const hostFor = (tab) => tab === 'trend' ? el('doctorTrendpilot') : getDoctorTabPanels()[tab];
  const headerHeight = () => el('hubDoctorTitle').parentElement.offsetHeight;
  const scrollRoot = () => el('hubDoctorContent')?.closest('.hub-panel-scroll');
  const labelFor = { bp: 'Blutdruck und Notizen', body: 'Körperwerte', lab: 'Laborwerte',
    activity: 'Training', trend: 'Trendpilot-Hinweise' };

  let trainingLink;
  function clearHistory() {
    const link = trainingLink;
    trainingLink = null;
    link?.close?.();
    appModules.doctorCorrections?.reset();
    pages.clear();
    for (const tab of [...DOCTOR_TABS, 'trend']) hostFor(tab)?.replaceChildren();
  }

  function switchTab(tab) {
    if (!detailsOpen() || tab === __doctorActiveTab) return;
    if (trainingLink && !trainingLink.close) trainingLink = null;
    const previous = pages.get(__doctorActiveTab);
    const scroller = scrollRoot();
    const view = el('doctorView');
    const inset = headerHeight() + el('doctorTabBpBtn').parentElement.offsetHeight + 8;
    const position = () => scroller.getBoundingClientRect().top + inset - view.getBoundingClientRect().top;
    if (previous) {
      previous.offset = Math.max(0, position());
      previous.request = null;
      showFooter(previous);
    }
    // Keep room for the first card while an uncached tab is loading. Otherwise
    // the browser clamps scrollTop to the temporary (empty) list height.
    view.style.minHeight = Math.max(0, scroller.clientHeight - inset) + 'px';
    setDoctorActiveTab(tab);
    loadPage(tab);
    const target = pages.get(tab)?.offset || 0;
    scroller.scrollTop += target - position();
  }

  async function activityPage({ userId, before, current }) {
    const through = before ? shiftDay(before, -1) : getReportsModule().getViennaToday();
    const to = await getSupabaseApi().findActivityDay(userId, through);
    if (!to) return { rows: [], before: null };
    let width = 60;
    while (current()) {
      const from = shiftDay(to, 1 - width);
      try {
        const snapshot = await appModules.activityV2.consumerDataAccess.loadSnapshot({ from, to });
        if (snapshot.units.at(-1)?.day !== to) throw new Error('Activity boundary changed');
        return { rows: snapshot.units, before: from };
      } catch (error) {
        if (error.code !== 'LIMIT_EXCEEDED' || width === 1) throw error;
        width = Math.ceil(width / 2);
      }
    }
    throw new Error('Closed');
  }

  // Legacy local entries have no owner. Never carry them across a change of identity.
  let localOwner;
  function acceptsLocalEntry(row) {
    const id = getSupabaseState().lastUserId;
    return !!id && (row.user_id || localOwner) === id;
  }

  async function localPage(tab) {
    if (tab === 'activity' || tab === 'trend') return { rows: [] };
    const entries = await getAllEntries();
    const local = entries.filter(row => row.date && acceptsLocalEntry(row));
    if (tab === 'lab') return { rows: buildLabRowsFromLocalEntries(local) };
    const rows = buildDailyFromLocalEntries(local).filter(row => tab === 'body'
      ? [row.weight, row.waist_cm, row.fat_pct, row.muscle_pct].some(x => x != null)
      : row.notes || row.morning.sys != null || row.evening.sys != null);
    return { rows };
  }

  function showFooter(page) {
    const { tab, footer, more, status, rows, offline } = page;
    const busy = !!page.request;
    footer.hidden = false;
    more.hidden = (busy && page.refresh) || (page.done && !page.error && !offline);
    more.disabled = busy;
    more.textContent = busy ? 'Wird geladen …' : page.error ? 'Erneut versuchen'
      : offline ? 'Online neu laden' : tab === 'trend' ? 'Ältere Hinweise' : 'Ältere Einträge';
    status.textContent = busy && page.refresh ? 'Wird aktualisiert …'
      : page.refresh && page.error ? 'Aktualisierung fehlgeschlagen. Bisheriger Stand.'
      : page.error ? labelFor[tab] + ' konnten nicht geladen werden.'
      : offline && tab === 'trend' ? 'Trendpilot-Hinweise sind offline nicht verfügbar.'
      : offline ? (rows.length ? 'Offline · Lokaler Teilbestand.' : 'Offline · Keine lokale Ansicht verfügbar.')
      : !page.done ? '' : rows.length ? 'Ende der Liste' : 'Keine Einträge vorhanden.';
    if (offline) {
      if (busy || page.error) status.textContent = 'Offline · ' + (status.textContent || 'Wird geladen …');
      footer.parentElement.prepend(footer);
    }
  }

  function makePage(tab) {
    const host = hostFor(tab);
    host.replaceChildren();
    const footer = document.createElement('div');
    footer.className = 'doctor-page-footer';
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'btn ghost';
    more.addEventListener('click', () => loadPage(tab, true));
    footer.append(status, more);
    host.append(footer);
    const page = { tab, rows: [], footer, more, status, offline: !navigator.onLine };
    pages.set(tab, page);
    return page;
  }

  function attachTraining(card, unit) {
    if (unit.source === 'activity_v1') {
      addActions(card, 'activity', [{ id: unit.id, day: unit.day, type: 'activity_event', label: unit.label }]);
      return;
    }
    if (unit.source !== 'activity_v2') return;
    card.dataset.actions = unit.source + ':' + unit.id;
    const actions = document.createElement('footer');
    actions.className = 'doctor-actions';
    actions.append(appModules.doctorCorrections.button('In Training bearbeiten', async event => {
      const page = pages.get('activity');
      if (trainingLink || page?.request || !navigator.onLine || !card.isConnected) return;
      const access = currentAccess();
      const anchor = rememberCard(card, event.currentTarget);
      const link = trainingLink = {};
      const current = () => trainingLink === link && access() && detailsOpen() &&
        __doctorActiveTab === 'activity' && pages.get('activity') === page;
      const back = async changed => {
        if (!current()) return;
        trainingLink = null;
        if (changed) void checkFreshness();
        page.refresh = true;
        await loadPage('activity', false, true);
        if (!access() || !detailsOpen() || __doctorActiveTab !== 'activity') return;
        const target = restoreCard(anchor);
        if (changed) showCorrectionStatus(target, 'Training geändert. ' + reportNotice +
          (page.error ? ' Liste noch nicht aktualisiert.' : ''));
      };
      try {
        link.close = await appModules.hub.editDoctorTraining(unit, current, back);
      } catch { link.close = null; }
      if (!link.close && trainingLink === link) {
        trainingLink = null;
        if (access()) showCorrectionStatus(card, 'Training nicht verfügbar. Bitte prüfe offene Entwürfe und die Trainingshistorie.');
      }
    }));
    card.append(actions);
  }

  function addActions(card, tab, targets) {
    const editor = appModules.doctorCorrections;
    if (!editor) return;
    card.dataset.actions = targets.map(t => (t.type === 'activity_event' ? 'activity_v1:' : '') + t.id).join(' ');
    const actions = document.createElement('footer');
    actions.className = 'doctor-actions';
    const start = (deleting, trigger) => {
      const page = pages.get(tab);
      if (!page || page.offline || !navigator.onLine || page.request || page.writing || !card.isConnected) return;
      const access = currentAccess();
      const valid = () => access() && detailsOpen() && pages.get(tab) === page && __doctorActiveTab === tab;
      el('doctorCorrectionStatus')?.remove();
      const anchor = rememberCard(card, trigger);
      editor.open({ targets, deleting, valid, date: fmtDateDE(targets[0].day),
        owner: getSupabaseState().lastUserId,
        async finish(outcome) {
          if (!valid()) return;
          if (!outcome && navigator.onLine) return restoreCard(anchor);
          // Changing the visible tab may cancel its list read, but must not
          // cancel the authorised refresh of today's state after a write.
          if (outcome) void checkFreshness();
          const effects = outcome && refreshAffected(outcome, access).then(() => true, () => false);
          page.refresh = true;
          page.request = null;
          await loadPage(tab, false, true);
          if (!valid()) return;
          const target = restoreCard(anchor);
          if (!outcome) return;
          const context = outcome.row.type === 'bp' ? ' (' + outcome.row.ctx + ')' : '';
          let message = outcome.confirmed
            ? (outcome.deleting ? 'Gelöscht' : 'Gespeichert') + context + '. ' + reportNotice
            : ['missing', 'conflict'].includes(outcome.result?.status)
              ? 'Eintrag inzwischen geändert oder gelöscht. Keine Änderung übernommen.'
              : 'Ergebnis unklar. Bitte prüfe den aktuellen Stand. Keine automatische Wiederholung.';
          if (page.error) message += ' Liste noch nicht aktualisiert.';
          if (outcome.localFailed) message += ' Offlinebestand unvollständig.';
          const status = showCorrectionStatus(target, message);
          if (!await effects && access()) status.textContent += ' Folgedaten noch nicht bestätigt.';
        }
      });
    };
    if (targets[0].type !== 'activity_event') {
      actions.append(editor.button('Bearbeiten', e => start(false, e.currentTarget)));
    }
    actions.append(editor.button('Löschen', e => start(true, e.currentTarget), 'ghost remove'));
    for (const button of actions.children) {
      button.setAttribute('aria-label', button.textContent + ' · ' + fmtDateDE(targets[0].day));
    }
    card.append(actions);
  }

  function rememberCard(card, trigger) {
    const cards = [...hostFor(__doctorActiveTab).querySelectorAll('[data-actions]')];
    const index = cards.indexOf(card);
    return { tab: __doctorActiveTab, top: card.getBoundingClientRect().top,
      ids: [card, cards[index + 1], cards[index - 1]].flatMap(c => c?.dataset.actions.split(' ') || []),
      remove: trigger.classList.contains('remove') };
  }

  function restoreCard({ tab, top, ids, remove }) {
    const host = hostFor(tab);
    const cards = [...host.querySelectorAll('[data-actions]')];
    const card = ids.map(id => cards.find(c => c.dataset.actions.split(' ').includes(id))).find(Boolean);
    const action = card?.querySelector(remove ? '.doctor-actions .remove' : '.doctor-actions button');
    const target = action || card?.querySelector('button') || el('doctorTabBpBtn').parentElement.querySelector('[aria-selected=true]');
    const root = scrollRoot();
    const visibleTop = el('doctorTabBpBtn').parentElement.getBoundingClientRect().bottom + 8;
    if (card) {
      const bounds = card.getBoundingClientRect();
      const fits = bounds.height <= root.getBoundingClientRect().bottom - visibleTop;
      root.scrollTop += bounds.top - (fits ? Math.max(top, visibleTop) : top);
    }
    target?.focus({ preventScroll: true });
    if (target && card && (target.getBoundingClientRect().top < visibleTop ||
        target.getBoundingClientRect().bottom > root.getBoundingClientRect().bottom)) {
      target.scrollIntoView({ block: 'center' });
    }
    return card || host;
  }

  const reportNotice = 'Ein gespeicherter Arztbericht wird erst bei Neuerstellung aktualisiert.';
  function showCorrectionStatus(target, message) {
    el('doctorCorrectionStatus')?.remove();
    const status = document.createElement('div');
    status.id = 'doctorCorrectionStatus';
    status.setAttribute('role', 'status');
    if (target.dataset.actions) target.append(status);
    else target.prepend(status);
    status.textContent = message;
    // Keep the reading position unless the feedback would be clipped.
    const root = scrollRoot();
    const clipped = status.getBoundingClientRect().bottom - root.getBoundingClientRect().bottom;
    if (clipped > 0) root.scrollTop += clipped + 8;
    return status;
  }

  async function refreshAffected({ row, confirmed, result, deleting, changes }, current) {
    const today = getReportsModule().getViennaToday();
    const api = getSupabaseApi();
    const owner = getSupabaseState().lastUserId;
    if (row.type === 'bp' && row.day === today) {
      const applySnapshot = appModules.incidents.beginBpSnapshot(today);
      const remaining = await api.loadBpFromView({ user_id: owner, from: today, to: today });
      if (current()) applySnapshot(remaining);
      return;
    }
    if (!confirmed) {
      if (row.type === 'lab_event') await appModules.profile.refreshLab(current);
      if (row.type === 'body') appModules.protein.invalidateWeight();
      return;
    }
    const activity = row.type === 'activity_event' && row.day <= today && row.day >= shiftDay(today, -27);
    if (!activity && !result.latest) return;
    const weight = row.type === 'body' && (deleting || Object.hasOwn(changes, 'kg'));
    const stage = row.type === 'lab_event' && (deleting || Object.hasOwn(changes, 'ckd_stage'));
    if (row.type === 'lab_event') {
      await appModules.profile.refreshLab(current);
    }
    if (current() && (weight || stage || activity)) {
      await appModules.protein.refreshAfterCorrection(today, current);
    }
  }

  function appendRows(page, rows, replace = false) {
    const { tab, footer } = page;
    const host = hostFor(tab);
    if (tab === 'activity') {
      if (!rows.length) {
        if (replace) host.replaceChildren(footer);
        return;
      }
      const fragment = document.createDocumentFragment();
      appModules.doctor.activityConsumerView.render(fragment, {
        unlocked: isDoctorUnlockedSafe(), opened: detailsOpen(), status: 'ready', snapshot: { units: rows }
      }, { attachActions: attachTraining });
      if (replace) host.replaceChildren(fragment, footer);
      else footer.before(fragment);
    } else if (tab === 'trend') {
      if (page.offline) return;
      const top = host.querySelector('.doctor-accordion-body')?.scrollTop || 0;
      const opened = host.querySelector('details')?.open;
      renderTrendpilotSection(host, page.rows, fmtDateDE);
      const details = host.querySelector('details');
      if (opened != null) details.open = opened;
      if (!page.done) details.querySelector('summary span').textContent = page.rows.length + '+';
      const body = details.querySelector('.doctor-accordion-body');
      body.append(footer);
      body.scrollTop = top;
    } else {
      const render = { bp: renderDoctorDay, body: renderDoctorBodyDay, lab: renderDoctorLabDay }[tab];
      const html = rows.map(render).join('');
      if (replace) host.replaceChildren(footer);
      footer.insertAdjacentHTML('beforebegin', html);
      if (!page.offline) {
        for (const card of host.querySelectorAll('.doctor-day:not([data-actions])')) {
          const day = card.dataset.date;
          if (tab !== 'bp') {
            addActions(card, tab, [{ id: card.dataset.id, day, type: card.dataset.type,
              label: tab === 'body' ? 'Körperwerte' : 'Laborwerte' }]);
            continue;
          }
          const row = rows.find(item => item.date === day);
          const targets = [
            { id: row.ids.M, day, type: 'bp', ctx: 'Morgen', label: 'Blutdruck morgens' },
            { id: row.ids.A, day, type: 'bp', ctx: 'Abend', label: 'Blutdruck abends' },
            { id: row.ids.note, day, type: 'note', label: 'Tagesnotiz' }
          ].filter(target => target.id);
          if (targets.length) addActions(card, tab, targets);
        }
      }
    }
  }

  // Re-read the already visited pages as a unit. Retain the old cards until
  // the complete replacement is ready, including on failure or tab change.
  async function readPages(page, options) {
    const { tab, current } = options;
    if (page.offline) return localPage(tab);
    const api = getSupabaseApi();
    const read = tab === 'activity' ? activityPage
      : tab === 'trend' ? api.loadDoctorHints : api.loadDoctorDays;
    const rows = [];
    let before = page.refresh ? null : page.before;
    const depth = page.refresh ? page.depth || 1 : 1;
    let count = 0;
    do {
      const result = await read({ ...options, before });
      if (!current()) throw new Error('Closed');
      rows.push(...result.rows);
      before = result.before;
      count++;
    } while (before && count < depth);
    return { rows, before, count };
  }

  async function loadPage(tab, more = false, afterCorrection = false) {
    if (!detailsOpen() || (tab !== 'trend' && tab !== __doctorActiveTab)) return;
    let page = pages.get(tab);
    if (page && page.offline !== !navigator.onLine) page = null;
    if (!page) page = makePage(tab);
    if (page.offline && page.done && more && !page.refresh) {
      page.status.textContent = 'Noch offline. Bitte Verbindung prüfen.';
      return;
    }
    if (trainingLink || page.request || page.writing || (page.tab !== 'trend' && appModules.doctorCorrections?.active)) return;
    if (!page.refresh && (page.done || (!more && page.rows.length && !page.error))) return;
    const access = currentAccess();
    const request = { afterCorrection };
    page.request = request;
    page.error = false;
    const current = () => access() && pages.get(tab) === page && page.request === request && detailsOpen();
    const options = { tab, userId: getSupabaseState().lastUserId, current };
    showFooter(page);
    let timer;
    try {
      const task = readPages(page, options);
      const result = await Promise.race([task, new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Timeout')), 20000);
      })]);
      if (!current()) return;
      const done = !result.before;
      const rows = page.refresh ? result.rows : page.rows.concat(result.rows);
      if (!page.refresh || done !== page.done || JSON.stringify(rows) !== JSON.stringify(page.rows)) {
        appendRows({ ...page, done, rows }, result.rows, page.refresh);
      }
      page.depth = (page.refresh ? 0 : page.depth || 0) + (result.count || 1);
      page.refresh = false;
      page.rows = rows;
      page.done = done;
      page.before = result.before;
    } catch (_) {
      if (current()) page.error = true;
    } finally {
      clearTimeout(timer);
      if (current()) {
        page.request = null;
        showFooter(page);
      }
    }
  }

  async function onHintAction(event) {
    const button = event.target.closest('[data-trendpilot-action]');
    const page = pages.get('trend');
    if (!button || !page || page.refresh || page.request || page.writing || !detailsOpen() || !navigator.onLine) return;
    const id = button.closest('[data-trendpilot-id]')?.dataset.trendpilotId;
    const row = page.rows.find(entry => entry.id === id);
    if (!row) return;
    const action = button.dataset.trendpilotAction;
    const remove = action === 'delete';
    if (remove ? !confirm('Diesen Trendpilot-Hinweis wirklich löschen?') : action !== 'ack' || row.ack) return;
    const access = currentAccess();
    const current = () => access() && pages.get('trend') === page;
    if (!current()) return;
    page.writing = true;
    button.disabled = true;
    const api = getSupabaseApi();
    const body = button.closest('.doctor-accordion-body');
    const top = body.scrollTop;
    try {
      if (remove) await api.deleteTrendpilotEvent({ id });
      else await api.setTrendpilotAck({ id, ack: true });
    } catch (_) {
      // A lost response is ambiguous. Read back before offering another action.
    }
    if (!current()) return;
    try {
      if (remove) void checkFreshness();
      const result = await api.loadDoctorHints({
        userId: getSupabaseState().lastUserId, current,
        days: new Set(page.rows.map(entry => entry.window_from)).size
      });
      if (!current()) return;
      const after = result.rows.find(entry => entry.id === id);
      page.rows = result.rows;
      page.before = result.before;
      page.done = !result.before;
      page.error = false;
      appendRows(page, page.rows);
      showFooter(page);
      hostFor('trend').querySelector('.doctor-accordion-body').scrollTop = top;
      if (remove ? after || (result.before && row.window_from < result.before) : !after?.ack) {
        page.status.textContent = 'Änderung nicht bestätigt. Bitte prüfen.';
      } else {
        toast(remove ? 'Hinweis gelöscht.' : 'Trendpilot bestätigt.');
      }
    } catch (_) {
      if (!current()) return;
      const retry = makePage('trend');
      retry.error = true;
      showFooter(retry);
      retry.status.textContent = 'Änderung unklar. Hinweise neu laden.';
    } finally {
      page.writing = false;
    }
  }

  function onDetailScroll() {
    const root = scrollRoot();
    const page = pages.get(__doctorActiveTab);
    if (!detailsOpen() || !page || page.error || page.offline || !page.rows.length) return;
    if (root.scrollHeight - root.clientHeight - root.scrollTop < 120) loadPage(page.tab, true);
  }

  async function renderDoctor(reason = 'manual') {
    if (!isStageReady() || !doctorVisible() || !isDoctorUnlockedSafe()) return;
    await renderPrimaryDoctorReport();
    if (!detailsOpen()) return;
    if (trainingLink || appModules.doctorCorrections?.active) return;
    if (reason !== 'panel-open') {
      for (const page of pages.values()) {
        // The post-write read owns focus and feedback. A simultaneous generic
        // refresh (including Activity's Protein refresh) can share that read.
        if (page.writing || page.request?.afterCorrection) continue;
        page.request = null;
        page.refresh = true;
      }
    }
    loadPage(__doctorActiveTab);
    loadPage('trend');
  }

  const dash = value => value == null || value === '' ? '–' : String(value);
  const isDayInRange = day => !!day && day <= getReportsModule().getViennaToday();


  const normalizeLocalCtx = (value) => {
    const raw = String(value || '').trim().toLowerCase();
    if (!raw) return null;
    if (raw === 'm' || raw.startsWith('morg')) return 'M';
    if (raw === 'a' || raw.startsWith('aben')) return 'A';
    return null;
  };
  const buildDailyFromLocalEntries = (entries = []) => {
    const days = new Map();
    for (const entry of entries) {
      const day = entry?.date || entry?.day || '';
      if (!day || !isDayInRange(day)) continue;
      let bucket = days.get(day);
      if (!bucket) {
        bucket = {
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
          hasCloud: false,
          __notesTs: -1,
          __noteText: '',
          __bpNotes: []
        };
        days.set(day, bucket);
      }
      const ts = Number.isFinite(entry?.ts) ? entry.ts : Date.parse(entry?.dateTime || '') || 0;
      const note = (entry?.notes || '').trim();
      if (note && ts >= (bucket.__notesTs ?? -1)) {
        bucket.__noteText = note;
        bucket.__notesTs = ts;
      }
      const ctx = normalizeLocalCtx(entry?.context || entry?.ctx);
      const bpComment = (entry?.bp_comment || '').trim();
      if (bpComment && ctx) {
        const prefix = ctx === 'M' ? '[Morgens] ' : '[Abends] ';
        bucket.__bpNotes.push(`${prefix}${bpComment}`.trim());
      }
      if (entry?.sys != null || entry?.dia != null || entry?.pulse != null) {
        const block = ctx === 'M' ? bucket.morning : ctx === 'A' ? bucket.evening : null;
        if (block) {
          if (entry.sys != null) block.sys = entry.sys;
          if (entry.dia != null) block.dia = entry.dia;
          if (entry.pulse != null) block.pulse = entry.pulse;
          block.map = block.sys != null && block.dia != null ? calcMAP(block.sys, block.dia) : null;
        }
      }
      if (
        entry?.weight != null ||
        entry?.waist_cm != null ||
        entry?.fat_pct != null ||
        entry?.muscle_pct != null ||
        entry?.fat_kg != null ||
        entry?.muscle_kg != null
      ) {
        if (entry.weight != null) bucket.weight = entry.weight;
        if (entry.waist_cm != null) bucket.waist_cm = entry.waist_cm;
        if (entry.fat_pct != null) bucket.fat_pct = entry.fat_pct;
        if (entry.muscle_pct != null) bucket.muscle_pct = entry.muscle_pct;
        if (entry.fat_kg != null) bucket.fat_kg = entry.fat_kg;
        if (entry.muscle_kg != null) bucket.muscle_kg = entry.muscle_kg;
      }
    }
    const arr = Array.from(days.values());
    arr.forEach((row) => {
      const parts = [];
      if (Array.isArray(row.__bpNotes)) parts.push(...row.__bpNotes);
      if (row.__noteText) parts.push(row.__noteText);
      row.notes = parts.filter(Boolean).join('\n').trim();
      delete row.__notesTs;
      delete row.__noteText;
      delete row.__bpNotes;
    });
    arr.sort((a, b) => b.date.localeCompare(a.date));
    return arr;
  };
  const buildLabRowsFromLocalEntries = (entries = []) => {
    const byDay = new Map();
    for (const entry of entries) {
      const day = entry?.date || entry?.day || '';
      if (!day || !isDayInRange(day)) continue;
      const hasLab =
        entry?.egfr != null ||
        entry?.creatinine != null ||
        entry?.hba1c != null ||
        entry?.ldl != null ||
        entry?.potassium != null ||
        entry?.ckd_stage != null ||
        entry?.lab_comment != null;
      if (!hasLab) continue;
      const ts = Number.isFinite(entry?.ts) ? entry.ts : Date.parse(entry?.dateTime || '') || 0;
      const existing = byDay.get(day);
      if (existing && ts < existing.__ts) continue;
      byDay.set(day, {
        day,
        egfr: entry?.egfr ?? null,
        creatinine: entry?.creatinine ?? null,
        hba1c: entry?.hba1c ?? null,
        ldl: entry?.ldl ?? null,
        potassium: entry?.potassium ?? null,
        ckd_stage: entry?.ckd_stage ?? null,
        doctor_comment: entry?.lab_comment ?? null,
        __ts: ts
      });
    }
    const rows = Array.from(byDay.values());
    rows.forEach((row) => { delete row.__ts; });
    rows.sort((a, b) => (b.day || '').localeCompare(a.day || ''));
    return rows;
  };
  const formatNotesHtml = (notes) => {
    const raw = (notes || '').trim();
    if (!raw) return '-';
    const escaped = escapeAttr(raw);
    if (typeof nl2br === 'function') {
      return nl2br(escaped);
    }
    return escaped.replace(/\r?\n/g, '<br>');
  };
  // SUBMODULE: renderDoctorDay @internal - templates per-day HTML card for doctor view
  const metric = value => value == null ? '–' : fmtNum(value);
  // Keep the usual precision as a minimum. Mark unusually long fractions
  // as rounded. The editor always loads the full original from the source.
  const measurement = (value, min = 1) => {
    if (value == null || value === '') return '–';
    const number = Number(value);
    if (!Number.isFinite(number)) return '–';
    const rounded = number.toFixed(3);
    const digits = Math.max(min, rounded.split('.')[1]?.replace(/0+$/, '').length || 0);
    return (Number(rounded) === number ? '' : '≈') + number.toFixed(digits).replace('.', ',');
  };
  const calcPulsePressure = (sys, dia) => {
    if (sys == null || dia == null) return null;
    const s = Number(sys);
    const d = Number(dia);
    if (!Number.isFinite(s) || !Number.isFinite(d)) return null;
    return s - d;
  };

  const renderDoctorDay = (day) => {

    const morningPp = calcPulsePressure(day.morning.sys, day.morning.dia);
    const eveningPp = calcPulsePressure(day.evening.sys, day.evening.dia);
    return `
<section class="doctor-day doctor-bp-day" data-date="${escapeAttr(day.date)}">
  <div class="col-date">
    <div class="date-top">
      <span class="date-label">${fmtDateDE(day.date)}</span>
      <span class="date-cloud" title="In Cloud gespeichert?">${day.hasCloud ? "&#9729;&#65039;" : ""}</span>
    </div>
  </div>

  ${day.morning.sys == null && day.evening.sys == null ? '' : `<div class="col-measure">
    <div class="measure-head">
      <div></div>
      <div>Sys</div><div>Dia</div><div>Puls</div><div>MAP</div><div>PP</div>
    </div>
    <div class="measure-grid">
      <div class="measure-row" data-type="bp" data-ctx="M" data-id="${escapeAttr(day.ids?.M || '')}">
        <div class="label">morgens</div>
        <div class="num ${ (day.morning.sys!=null && day.morning.sys>130) ? 'alert' : '' }">${escapeAttr(dash(day.morning.sys))}</div>
        <div class="num ${ (day.morning.dia!=null && day.morning.dia>90)  ? 'alert' : '' }">${escapeAttr(dash(day.morning.dia))}</div>
        <div class="num">${escapeAttr(dash(day.morning.pulse))}</div>
        <div class="num ${ (day.morning.map!=null && day.morning.map>100) ? 'alert' : '' }">${escapeAttr(metric(day.morning.map))}</div>
        <div class="num">${escapeAttr(metric(morningPp))}</div>
      </div>
      <div class="measure-row" data-type="bp" data-ctx="A" data-id="${escapeAttr(day.ids?.A || '')}">
        <div class="label">abends</div>
        <div class="num ${ (day.evening.sys!=null && day.evening.sys>130) ? 'alert' : '' }">${escapeAttr(dash(day.evening.sys))}</div>
        <div class="num ${ (day.evening.dia!=null && day.evening.dia>90)  ? 'alert' : '' }">${escapeAttr(dash(day.evening.dia))}</div>
        <div class="num">${escapeAttr(dash(day.evening.pulse))}</div>
        <div class="num ${ (day.evening.map!=null && day.evening.map>100) ? 'alert' : '' }">${escapeAttr(metric(day.evening.map))}</div>
        <div class="num">${escapeAttr(metric(eveningPp))}</div>
      </div>
    </div>
  </div>`}

  ${day.notes || day.dayNote ? `<div class="col-special">
    ${day.notes ? `<div class="notes">${formatNotesHtml(day.notes)}</div>` : ''}
    ${day.dayNote ? `<div class="notes" data-note-id="${escapeAttr(day.ids.note)}">${formatNotesHtml(day.dayNote)}</div>` : ''}
  </div>` : ''}
</section>
`;
  };

  const renderDoctorBodyDay = (day) => {
    const hasBody =
      day.weight != null ||
      day.waist_cm != null ||
      day.fat_pct != null ||
      day.muscle_pct != null;
    if (!hasBody) return '';
    return `
<section class="doctor-day doctor-body-day" data-id="${escapeAttr(day.ids?.body || '')}" data-type="body" data-date="${escapeAttr(day.date)}">
  <div class="col-date">
    <div class="date-top">
      <span class="date-label">${fmtDateDE(day.date)}</span>
      <span class="date-cloud" title="In Cloud gespeichert?">${day.hasCloud ? "&#9729;&#65039;" : ""}</span>
    </div>
  </div>
  <div class="col-measure doctor-body-metrics">
    <div class="measure-head">
      <div>Gewicht (kg)</div>
      <div>Bauchumfang (cm)</div>
      <div>Fett (%)</div>
      <div>Muskel (%)</div>
    </div>
    <div class="measure-grid">
      <div class="measure-row">
        <div class="num">${measurement(day.weight)}</div>
        <div class="num">${measurement(day.waist_cm)}</div>
        <div class="num">${measurement(day.fat_pct)}</div>
        <div class="num">${measurement(day.muscle_pct)}</div>
      </div>
    </div>
  </div>
</section>`;
  };

  const renderDoctorLabDay = (entry) => {
    const formatLabValue = measurement;
    const createLabGroup = (columns) => {
      const head = columns.map((col) => `<div>${escapeAttr(col.label)}</div>`).join('');
      const values = columns
        .map((col) => `<div class="num">${escapeAttr(col.value)}</div>`)
        .join('');
      return `
    <div class="doctor-lab-group">
      <div class="measure-head doctor-lab-head">
        ${head}
      </div>
      <div class="measure-grid doctor-lab-grid">
        <div class="measure-row">
          ${values}
        </div>
      </div>
    </div>`;
    };
    const commentRaw = formatNotesHtml(entry.doctor_comment);
    const commentHtml =
      commentRaw === '-'
        ? '<span class="doctor-lab-comment-empty">Kein Kommentar</span>'
        : commentRaw;
    const stageValue = entry.ckd_stage || '-';
    return `
<section class="doctor-day doctor-lab-day" data-type="lab_event" data-id="${escapeAttr(entry.id || '')}" data-date="${escapeAttr(entry.day || '')}">
  <div class="col-date">
    <div class="date-top">
      <span class="date-label">${fmtDateDE(entry.day)}</span>
      <span class="date-cloud" title="In Cloud gespeichert?">${entry.id ? "&#9729;&#65039;" : ""}</span>
    </div>
  </div>
  <div class="col-measure doctor-lab-metrics">
    ${createLabGroup([
      { label: 'eGFR (ml/min/1,73 m²)', value: formatLabValue(entry.egfr, 0) },
      { label: 'Kreatinin (mg/dl)', value: formatLabValue(entry.creatinine, 2) },
      { label: 'Kalium (mmol/l)', value: formatLabValue(entry.potassium, 2) }
    ])}
    ${createLabGroup([
      { label: 'HbA1c (%)', value: formatLabValue(entry.hba1c, 1) },
      { label: 'LDL (mg/dl)', value: formatLabValue(entry.ldl, 0) },
      { label: 'CKD-Stufe', value: stageValue }
    ])}
  </div>
  <div class="col-special doctor-lab-special">
    <div class="doctor-lab-comment">
      <div class="doctor-lab-comment-label">Kommentar</div>
      <div class="doctor-lab-comment-text">${commentHtml}</div>
    </div>
  </div>
</section>`;
  };

const HEALTH_EXPORT_SCHEMA_VERSION = 'midas.health-export.v2';
const HEALTH_EXPORT_DOMAINS = [
  'blood_pressure',
  'body',
  'notes',
  'labs',
  'activities'
];
const HEALTH_EXPORT_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

const exportNumberOrNull = (value, field) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Ungültiger Zahlenwert in ${field}.`);
  }
  return parsed;
};

const buildHealthExportV2 = ({
  range,
  daily,
  labs,
  activities,
  generatedAt = new Date()
} = {}) => {
  const validation = validateLiveRange(range?.from || '', range?.to || '');
  if (!validation.valid) {
    throw new Error('Ungültiger Exportzeitraum.');
  }
  if (!Array.isArray(daily) || !Array.isArray(labs) || !Array.isArray(activities)) {
    throw new Error('Unvollständige Exportdaten.');
  }

  const normalizedGeneratedAt = new Date(generatedAt);
  if (Number.isNaN(normalizedGeneratedAt.getTime())) {
    throw new Error('Ungültiger Exportzeitpunkt.');
  }

  const { from, to } = validation;
  const isCanonicalExportDay = (day) => {
    const raw = String(day || '');
    if (!HEALTH_EXPORT_DAY_RE.test(raw)) return false;
    const date = new Date(`${raw}T00:00:00Z`);
    return !Number.isNaN(date.getTime())
      && date.toISOString().slice(0, 10) === raw;
  };
  const isDayInRange = (day) =>
    isCanonicalExportDay(day) && day >= from && day <= to;
  const assertDay = (day, domain) => {
    if (!isCanonicalExportDay(day)) {
      throw new Error(`Ungültiger Tag in ${domain}.`);
    }
    return day;
  };

  const bloodPressure = [];
  const body = [];
  const notes = [];
  daily.forEach((entry) => {
    const day = assertDay(entry?.date, 'daily');
    if (!isDayInRange(day)) return;
    [
      ['morning', entry?.morning],
      ['evening', entry?.evening]
    ].forEach(([daypart, values]) => {
      const systolic = exportNumberOrNull(values?.sys, `${day}.${daypart}.sys`);
      const diastolic = exportNumberOrNull(values?.dia, `${day}.${daypart}.dia`);
      const pulse = exportNumberOrNull(values?.pulse, `${day}.${daypart}.pulse`);
      if (systolic === null && diastolic === null && pulse === null) return;
      bloodPressure.push({
        day,
        daypart,
        systolic_mmhg: systolic,
        diastolic_mmhg: diastolic,
        pulse_bpm: pulse
      });
    });

    const bodyEntry = {
      day,
      weight_kg: exportNumberOrNull(entry?.weight, `${day}.weight`),
      waist_cm: exportNumberOrNull(entry?.waist_cm, `${day}.waist_cm`),
      fat_kg: exportNumberOrNull(entry?.fat_kg, `${day}.fat_kg`),
      muscle_kg: exportNumberOrNull(entry?.muscle_kg, `${day}.muscle_kg`)
    };
    if (Object.values(bodyEntry).slice(1).some((value) => value !== null)) {
      body.push(bodyEntry);
    }

    const text = String(entry?.notes || '').trim();
    if (text) notes.push({ day, text });
  });

  const normalizedLabs = labs.filter((entry) => isDayInRange(entry?.day)).map((entry) => {
    const day = assertDay(entry?.day, 'labs');
    return {
      day,
      egfr: exportNumberOrNull(entry?.egfr, `${day}.egfr`),
      creatinine: exportNumberOrNull(entry?.creatinine, `${day}.creatinine`),
      hba1c: exportNumberOrNull(entry?.hba1c, `${day}.hba1c`),
      ldl: exportNumberOrNull(entry?.ldl, `${day}.ldl`),
      potassium: exportNumberOrNull(entry?.potassium, `${day}.potassium`),
      ckd_stage: entry?.ckd_stage == null ? null : String(entry.ckd_stage),
      doctor_comment:
        entry?.doctor_comment == null ? null : String(entry.doctor_comment)
    };
  });

  const normalizedActivities = activities
    .filter((entry) => isDayInRange(entry?.day))
    .map((entry) => {
      const day = assertDay(entry?.day, 'activities');
      const id = String(entry?.id || '').trim();
      const activity = String(entry?.activity || '').trim();
      const occurredAt = new Date(entry?.ts || entry?.occurred_at || '');
      if (!id || !activity || Number.isNaN(occurredAt.getTime())) {
        throw new Error(`Ungültiger Trainingseintrag am ${day}.`);
      }
      const durationMin = exportNumberOrNull(
        entry?.duration_min,
        `${day}.duration_min`
      );
      if (durationMin === null) {
        throw new Error(`Fehlende Trainingsdauer am ${day}.`);
      }
      const normalized = {
        id,
        occurred_at: occurredAt.toISOString(),
        day,
        activity,
        duration_min: durationMin
      };
      const note = String(entry?.note || '').trim();
      if (note) normalized.note = note;
      return normalized;
    });

  const daypartOrder = { morning: 0, evening: 1 };
  bloodPressure.sort(
    (left, right) =>
      left.day.localeCompare(right.day)
      || daypartOrder[left.daypart] - daypartOrder[right.daypart]
  );
  body.sort((left, right) => left.day.localeCompare(right.day));
  notes.sort((left, right) => left.day.localeCompare(right.day));
  normalizedLabs.sort((left, right) => left.day.localeCompare(right.day));
  normalizedActivities.sort(
    (left, right) =>
      left.occurred_at.localeCompare(right.occurred_at)
      || left.id.localeCompare(right.id)
  );

  const counts = {
    blood_pressure: bloodPressure.length,
    body: body.length,
    notes: notes.length,
    labs: normalizedLabs.length,
    activities: normalizedActivities.length
  };

  return {
    schema_version: HEALTH_EXPORT_SCHEMA_VERSION,
    generated_at: normalizedGeneratedAt.toISOString(),
    timezone: 'Europe/Vienna',
    range: { from, to },
    completeness: {
      status: 'complete',
      loaded_domains: [...HEALTH_EXPORT_DOMAINS],
      counts
    },
    blood_pressure: bloodPressure,
    body,
    notes,
    labs: normalizedLabs,
    activities: normalizedActivities
  };
};

// SUBMODULE: exportDoctorJson @internal - creates one complete, versioned health export
async function downloadExport(range) {
  const current = currentAccess();
  if (global.navigator?.onLine === false) {
    if (typeof global.uiError === 'function') {
      global.uiError('Export nicht möglich: MIDAS ist offline.');
    } else {
      toast('Export nicht möglich: MIDAS ist offline.');
    }
    return false;
  }

  const exportButton = global.document?.getElementById('doctorExportJson');
  const previousLabel = exportButton?.textContent || 'Export JSON';
  if (exportButton) {
    exportButton.disabled = true;
    exportButton.textContent = 'Exportiere ...';
  }

  try {
    const loggedIn = await isLoggedInFast();
    if (!loggedIn) {
      throw new Error('Keine aktive Supabase-Sitzung.');
    }
    const labLoader = resolveLabRangeLoader();
    const activityAdapter = appModules?.activityV2?.consumerDataAccess;
    const healthExportV3 = appModules?.doctor?.healthExportV3;
    const userIdFetcher = resolveUserIdFetcher();
    if (
      typeof fetchDailyOverview !== 'function'
      || typeof labLoader !== 'function'
      || typeof activityAdapter?.loadSnapshot !== 'function'
      || typeof healthExportV3?.createLoader !== 'function'
      || typeof userIdFetcher !== 'function'
    ) {
      throw new Error('Ein Export-Datenbereich ist nicht verfügbar.');
    }
    const userId = await userIdFetcher();
    if (!userId) throw new Error('Benutzerkontext ist nicht verfügbar.');

    const exportLoader = healthExportV3.createLoader({
      async loadBaseExportV2(exportRange) {
        const [daily, labs] = await Promise.all([
          fetchDailyOverview(exportRange.from, exportRange.to),
          labLoader({ user_id: userId, from: exportRange.from, to: exportRange.to })
        ]);
        return buildHealthExportV2({
          range: exportRange,
          daily,
          labs,
          activities: []
        });
      },
      loadActivitySnapshot: activityAdapter.loadSnapshot
    });
    const payload = await exportLoader.load({ from: range.from, to: range.to });
    if (!current() || userId !== getSupabaseState().lastUserId) return false;
    dl('gesundheitslog.json', JSON.stringify(payload, null, 2), 'application/json');
    return true;
  } catch (err) {
    if (!current()) return false;
    diag.add?.('[doctor] health export v3 failed');
    if (typeof global.uiError === 'function') {
      global.uiError('Export fehlgeschlagen. Es wurde keine Datei erstellt.');
    } else {
      toast('Export fehlgeschlagen. Es wurde keine Datei erstellt.');
    }
    return false;
  } finally {
    if (exportButton && current()) {
      exportButton.disabled = false;
      exportButton.textContent = previousLabel;
    }
  }
}

  const getRangeValidationMessage = (validation) => {
    const errors = validation?.errors || [];
    if (errors.includes('future_to')) {
      return 'Das Bis-Datum darf nicht in der Zukunft liegen.';
    }
    if (errors.includes('range_reversed')) {
      return 'Das Von-Datum muss vor oder am Bis-Datum liegen.';
    }
    if (errors.includes('range_too_long')) {
      return `Der Zeitraum darf maximal ${MAX_DOCTOR_RANGE_DAYS} Tage umfassen.`;
    }
    return 'Bitte einen gültigen Zeitraum wählen.';
  };

  // Bind the reply to this exact rendering, including checks within one lifecycle.
  async function checkFreshness() {
    const state = primaryReportState;
    const report = state.result?.report;
    const notice = el('doctorPrimaryReport')?.querySelector('.range-document .state');
    const access = currentAccess();
    if (state.createInFlight && !state.promise) return;
    if (!notice || !report || !access() || state.status !== 'ready') return;
    const token = state.check = {};
    const current = () => access() && state.check === token && notice.isConnected &&
      state.result?.report === report && state.status === 'ready';
    const format = getReportsModule().formatReportDateTime;
    notice.className = 'state unknown';
    notice.textContent = 'Datenstand wird geprüft …';
    let result;
    try {
      if (format(report.payload.generated_at) !== '-') {
        result = await getSupabaseApi().checkRangeReport({ owner: state.userId, current }, report);
      }
    } catch { /* No comparison without a confirmed response. */ }
    if (!current()) return;
    const when = format(result?.checked_at);
    const same = when !== '-' && result?.state === 'same';
    const changed = when !== '-' && result?.state === 'changed';
    const replaced = result?.state === 'replaced';
    const title = document.createElement('b');
    title.textContent = same ? 'Keine Änderung festgestellt' : changed ? 'Daten seit der Erstellung geändert' :
      replaced ? 'Gespeicherter Bericht inzwischen geändert' : 'Aktualität nicht geprüft';
    notice.className = 'state ' + (same ? 'same' : changed || replaced ? 'changed' : 'unknown');
    notice.replaceChildren(title);
    if (same || changed) {
      const detail = document.createElement('span');
      detail.textContent = 'Verglichen am ' + when + ' Uhr (Wien)';
      notice.append(detail);
    }
    if (replaced) {
      state.status = 'replaced';
      closeReportCreatePanel({ restoreFocus: false });
      el('doctorNewRangeReportBtn').disabled = true;
      el('doctorReportReload').hidden = false;
    } else if (!same) {
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'btn ghost redo';
      action.textContent = changed ? 'Neuer Bericht' : 'Erneut prüfen';
      action.addEventListener('click', changed ? openReportCreatePanel : checkFreshness);
      notice.append(action);
    }
  }

  async function renderPrimaryDoctorReport({ force = false } = {}) {
    const state = primaryReportState;
    const host = el('doctorPrimaryReport');
    const current = currentAccess();
    if (!host || !current()) return null;
    if (state.promise) return state.promise;
    if (!force && state.status === 'ready') {
      void checkFreshness();
      return state.result;
    }
    if (!force && (state.pending || state.status === 'replaced')) return null;
    state.status = 'loading';
    state.result = null;
    host.replaceChildren();
    el('doctorNewRangeReportBtn').disabled = true;
    el('doctorReportReload').hidden = true;
    setPrimaryReportStatus('Bericht wird geladen …');
    const task = Promise.resolve().then(async () => {
      const userId = await resolveUserIdFetcher()();
      if (!current() || !userId || userId !== getSupabaseState().lastUserId) throw Error();
      state.userId = userId;
      const reports = getReportsModule();
      const result = await reports.loadLatestRangeReport({ scope: { owner: userId, current } });
      if (!current()) return null;
      const report = result.report;
      const unreadable = result.status === 'invalid';
      if (unreadable && !result.replacementKey) throw Error();
      if (report) reports.renderPrimaryRangeReport(host, report);
      const pending = state.pending;
      let message = report ? '' : 'Noch kein Arztbericht vorhanden.';
      if (pending) {
        const match = report?.payload?.meta?.document?.request === pending.request &&
          (!pending.saved || (pending.saved.id === report.id &&
            pending.saved.generated === report.payload.generated_at));
        if (match) toast('Arztbericht gespeichert.');
        else message = pending.saved ? 'Bericht gespeichert. Inzwischen liegt ein anderer Stand vor.' :
          pending.conflict ? 'Daten inzwischen geändert. Bitte prüfe den geladenen Stand.' :
          'Speicherung nicht bestätigt. Bitte prüfe den geladenen Stand vor einem neuen Versuch.';
      }
      state.pending = null;
      if (unreadable) {
        const warning = 'Der gespeicherte Bericht ist nicht lesbar. Du kannst ihn mit „Neuer Bericht“ ersetzen.';
        message = pending ? message + ' ' + warning : warning;
      }
      state.result = result;
      state.status = 'ready';
      el('doctorNewRangeReportBtn').disabled = false;
      setPrimaryReportStatus(message, unreadable || (message && pending) ? 'partial' : result.status === 'empty' ? 'empty' : 'ready');
      void checkFreshness();
      return result;
    }).catch(() => {
      if (!current()) return null;
      state.status = 'error';
      const prefix = state.pending?.saved ? 'Bericht gespeichert. ' :
        state.pending?.conflict ? 'Daten inzwischen geändert. ' : state.pending ? 'Speicherung unklar. ' : '';
      setPrimaryReportStatus(prefix + 'Bericht konnte nicht geladen werden. Bitte erneut laden.', 'error');
      el('doctorReportReload').hidden = false;
      return null;
    }).finally(() => {
      if (state.promise === task) state.promise = null;
    });
    state.promise = task;
    return task;
  }


  const openReportCreatePanel = () => {
    const doc = global.document;
    const reportsModule = global.AppModules?.reports || {};
    const panel = doc?.getElementById('doctorReportCreatePanel');
    const fromInput = doc?.getElementById('doctorReportFrom');
    const toInput = doc?.getElementById('doctorReportTo');
    const errorEl = doc?.getElementById('doctorReportCreateError');
    if (!panel || !fromInput || !toInput) return;
    const today = reportsModule.getViennaToday?.() || '';
    if (!currentAccess()() || primaryReportState.createInFlight || primaryReportState.status !== 'ready') return;
    closePeriod(false);
    const proposed = readPrimaryReportRange()?.to || fallbackPeriod().from;
    fromInput.value = proposed;
    toInput.value = today;
    fromInput.max = today;
    toInput.max = today;
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
    const validation = validateLiveRange(proposed, today);
    if (!validation.valid && errorEl) {
      errorEl.textContent = getLiveRangeErrorMessage(validation);
      errorEl.hidden = false;
    }
    reportCreateOpener = doc.activeElement;
    panel.hidden = false;
    doc.getElementById('doctorNewRangeReportBtn')
      ?.setAttribute('aria-expanded', 'true');
    fromInput.focus();
  };

  async function submitRangeReport(event) {
    event.preventDefault();
    if (primaryReportState.createInFlight || !currentAccess()() || el('doctorReportCreatePanel').hidden) return;
    const doc = global.document;
    const reportsModule = getReportsModule();
    const fromInput = doc?.getElementById('doctorReportFrom');
    const toInput = doc?.getElementById('doctorReportTo');
    const errorEl = doc?.getElementById('doctorReportCreateError');
    const today = reportsModule.getViennaToday?.() || '';
    const validation = reportsModule.validateRangeReportInput?.({
      from: fromInput?.value || '',
      to: toInput?.value || '',
      today
    });
    if (!validation?.valid) {
      if (errorEl) {
        errorEl.textContent = getRangeValidationMessage(validation);
        errorEl.hidden = false;
      }
      return;
    }

    const state = primaryReportState;
    if (state.status !== 'ready' || state.promise) return;
    const current = currentAccess();
    const before = state.result.report;
    const pending = { request: global.crypto.randomUUID() };
    state.check = null;
    const notice = el('doctorPrimaryReport').querySelector('.state');
    if (notice) {
      notice.className = 'state unknown';
      notice.textContent = 'Neuer Bericht wird erstellt …';
    }
    state.createInFlight = true;
    setReportCreateBusy(true);
    errorEl.hidden = true;
    try {
      const { report } = await reportsModule.generateDoctorReport({
        from: validation.from, to: validation.to, today,
        owner: state.userId, current, request_id: pending.request,
        previous: before
          ? { id: before.id, generated: before.payload.generated_at ?? null }
          : state.result.replacementKey ?? null
      });
      pending.saved = { id: report.id, generated: report.payload.generated_at };
    } catch (error) {
      pending.conflict = error?.status === 409;
    }
    if (!current()) return;
    state.pending = pending;
    closeReportCreatePanel({ restoreFocus: false });
    scrollRoot().scrollTop = 0;
    try {
      await renderPrimaryDoctorReport({ force: true });
    } finally {
      if (current()) {
        state.createInFlight = false;
        setReportCreateBusy(false);
      }
    }
  }


  const bindReportFirstControls = () => {
    const doc = global.document;
    if (!doc || doc.__doctorReportFirstBound) return;
    el('doctorReportReload')?.addEventListener('click', () => {
      if (!primaryReportState.createInFlight) void renderPrimaryDoctorReport({ force: true });
    });
    doc.getElementById('doctorNewRangeReportBtn')?.addEventListener(
      'click',
      openReportCreatePanel
    );
    doc.getElementById('doctorReportCreateCancel')?.addEventListener(
      'click',
      closeReportCreatePanel
    );
    doc.getElementById('doctorReportCreateDismiss')?.addEventListener(
      'click',
      closeReportCreatePanel
    );
    doc.getElementById('doctorReportCreateForm')?.addEventListener(
      'submit',
      submitRangeReport
    );
    doc.getElementById('doctorReportCreatePanel')?.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape' || primaryReportState.createInFlight) return;
        event.preventDefault();
        closeReportCreatePanel();
      }
    );
    el('doctorDetailsBtn')?.addEventListener('click', (event) => {
      if (!currentAccess()()) return;
      const details = el('doctorDailyWrap');
      details.hidden = !details.hidden;
      event.currentTarget.setAttribute('aria-expanded', String(!details.hidden));
      if (details.hidden) return clearHistory();
      details.style.setProperty('--doctor-head-height', headerHeight() + 'px');
      setDoctorActiveTab('bp');
      loadPage('bp');
      loadPage('trend');
      const root = scrollRoot();
      root.scrollTop += details.getBoundingClientRect().top - root.getBoundingClientRect().top - headerHeight() - 8;
    });
    el('doctorTrendpilot')?.addEventListener('click', onHintAction);
    scrollRoot()?.addEventListener('scroll', onDetailScroll, { passive: true });
    global.addEventListener('offline', () => {
      if (trainingLink || appModules.doctorCorrections?.active) return;
      clearHistory();
      if (detailsOpen()) {
        loadPage(__doctorActiveTab);
        loadPage('trend');
      }
    });
    el('doctorPeriod')?.addEventListener('submit', submitPeriod);
    el('doctorPeriod')?.addEventListener('input', checkPeriod);
    el('doctorPeriodCancel')?.addEventListener('click', () => closePeriod());
    el('doctorPeriod')?.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      closePeriod();
    });
    doc.__doctorReportFirstBound = true;
    // A native modal sits above the login overlay. A rejected request must
    // release the protected surface before the user can sign in again.
    const login = el('loginOverlay');
    if (login) new MutationObserver(() => {
      if (login.style.display === 'flex' && doctorVisible()) {
        resetDoctorState();
      }
    }).observe(login, { attributes: true, attributeFilter: ['style'] });
  };

// SUBMODULE: doctorApi @internal - registriert Öffentliche API-Funktionen im globalen Namespace
  const doctorApi = {
    renderDoctor,
    exportDoctorJson: () => openConsumerPeriod('export'),
    openConsumerPeriod,
    buildHealthExportV2,
    acceptsLocalEntry,
    beginDoctorPanelLifecycle,
    resetDoctorState,
  };

  if (global.document?.readyState === 'loading') {
    global.document.addEventListener('DOMContentLoaded', bindReportFirstControls, {
      once: true
    });
  } else {
    bindReportFirstControls();
  }

  function bindHubDoctorCloseButton() {
    try {
      const doc = global.document;
      if (!doc) return;
      const panel = doc.getElementById('hubDoctorPanel');
      if (!panel) return;
      const btn = panel.querySelector('[data-panel-close]');
      if (!btn || btn.dataset.hubDoctorCloseBound === '1') return;
      btn.dataset.hubDoctorCloseBound = '1';
      btn.addEventListener('click', (event) => {
        const hub = global.AppModules?.hub;
        const closeFn = hub?.closePanel;
        if (typeof closeFn !== 'function') {
          diag.add?.('[doctor] hub.closePanel missing');
          return;
        }
        let closed = closeFn('doctor');
        if (!closed && typeof hub?.forceClosePanel === 'function') {
          diag.add?.('[doctor] closePanel fallback -> forceClosePanel');
          closed = hub.forceClosePanel('doctor', { instant: true });
        }
        if (closed) {
          event.preventDefault();
          event.stopPropagation();
        }
      }, { capture: true });
    } catch (_) {
      /* noop */
    }
  }

  if (global.document?.readyState === 'loading') {
    global.document.addEventListener('DOMContentLoaded', bindHubDoctorCloseButton, { once: true });
  } else {
    bindHubDoctorCloseButton();
  }

  const getReportsModule = () => global.AppModules?.reports || {};
  appModules.doctor = appModules.doctor || {};
  Object.assign(appModules.doctor, doctorApi);
})(typeof window !== 'undefined' ? window : globalThis);
