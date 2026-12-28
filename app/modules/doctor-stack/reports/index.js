'use strict';

(function(global){
  global.AppModules = global.AppModules || {};

  const REPORT_PAGE_SIZE = 20;
  const MAX_REPORT_PAGES = 50;
  const MAX_RANGE_DAYS = 400;
  const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  const getSupabaseApi = () => global.AppModules?.supabase || {};

  const escapeAttr = (value = '') =>
    String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch] || ch));

  const formatReportDateTime = (iso) => {
    if (typeof iso !== 'string' || !/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(iso)
        || !isValidIsoDay(iso.slice(0, 10))) return '-';
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '-';
      return d.toLocaleString('de-AT', {
        timeZone: 'Europe/Vienna',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_) {
      return '-';
    }
  };

  const markdownToHtml = (text = '') => {
    let html = escapeAttr(text);
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    return html;
  };

  const formatReportNarrative = (text) => {
    const raw = (text || '').trim();
    if (!raw) return '<p class="report-empty">Kein Berichtstext vorhanden.</p>';
    const lines = raw.split(/\r?\n/);
    const blocks = [];
    let bulletBuffer = [];

    const flushBullets = () => {
      if (!bulletBuffer.length) return;
      const items = bulletBuffer.map((entry) => `<li>${markdownToHtml(entry)}</li>`).join('');
      blocks.push(`<ul>${items}</ul>`);
      bulletBuffer = [];
    };

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        flushBullets();
        return;
      }
      if (trimmed.startsWith('- ')) {
        bulletBuffer.push(trimmed.slice(2));
      } else {
        flushBullets();
        blocks.push(`<p>${markdownToHtml(trimmed)}</p>`);
      }
    });
    flushBullets();
    return blocks.join('');
  };

  const reportFlags = (report) => {
    const flags = report?.payload?.meta?.flags;
    if (!Array.isArray(flags)) return [];
    return flags.filter((flag) => typeof flag === 'string' && flag.trim());
  };

  const pickReportSortTime = (report) => report?.reportGeneratedAt
    || report?.payload?.generated_at
    || report?.reportCreatedAt
    || report?.payload?.created_at
    || report?.ts
    || '';

  const dayLabel = day => day.split('-').reverse().join('.');
  const generatedLabel = report => {
    const date = formatReportDateTime(report.payload?.generated_at ?? report.reportGeneratedAt);
    return date === '-' ? 'Erstellungszeit unbekannt' : 'Erstellt am ' + date + ' Uhr (Wien)';
  };

  function renderSnapshot(report) {
    const { period, meta, lab_series, body_series } = report.payload;
    const { document: doc, activity: a } = meta;
    const e = escapeAttr;
    const day = value => e(dayLabel(value));
    const time = formatReportDateTime(report.payload.generated_at);
    const count = (n, one, many) => e(n) + ' ' + (n === 1 ? one : many);
    const line = (label, value) => `<div class="line"><b>${e(label)}</b><span>${e(value)}</span></div>`;
    const dates = doc.labDays;
    const stage = meta.lab?.latest?.ckd_stage;
    const labs = !dates.length ? 'Keine Labordaten im Zeitraum.' : `
      ${lab_series.length > 2 ? 'Letzte zwei von ' : ''}${count(lab_series.length, 'Kontrolle', 'Kontrollen')} im Berichtszeitraum</p>
      ${doc.labRows.length ? `<table><thead><tr><th>Messwert</th>${dates.map(d => `<th>${day(d)}</th>`).join('')}</tr></thead>
      <tbody>${doc.labRows.map(([name, unit, ...values]) =>
        `<tr><td>${e(name)} <small>${e(unit)}</small></td>${values.map(v => `<td>${e(v)}</td>`).join('')}</tr>`
      ).join('')}</tbody></table>` : '<p class="detail">Keine Messwerte erfasst.</p>'}
      <p class="foot">${doc.labRows.some(row => row.includes('–')) ? '– nicht erfasst ' : ''}
      ${stage ? `<span>CKD-Stadium am ${day(dates.at(-1))} eingetragen als ${e(stage)}</span>` : ''}`;
    const pressure = doc.windows.map(w => `<div class="bpRow">
      <div><b>${e(w.label)}</b><small>ab ${day(w.from)}</small></div>
      ${w.count ? `<div>${e(w.count)} an ${count(w.days, 'Tag', 'Tagen')}<small>${e(w.contexts)}</small></div>
      <strong>${Math.round(w.avg_sys)}/${Math.round(w.avg_dia)}</strong>
      <span data-label="Syst.">${e(w.min_sys)}–${e(w.max_sys)}</span>
      <span data-label="Diast.">${e(w.min_dia)}–${e(w.max_dia)}</span>
      <span data-label="Ø MAP">${e(w.map_avg)}</span>
      <span data-label="Ø Pulsdruck">${Math.round(w.pulse_avg)}</span>` : '<div>Keine Messungen</div>'}
    </div>`).join('');
    const events = doc.events.length ? `<ol>${doc.events.map(([when, title]) =>
      `<li><small>${e(when)}</small><bdi>${e(title)}</bdi></li>`).join('')}</ol>` :
      '<p class="detail">Keine für den Bericht ausgewählten Ereignisse dokumentiert.</p>';
    const active = a.unit_count ? `${count(a.unit_count, 'Einheit', 'Einheiten')} an ${count(a.active_day_count, 'Tag', 'Tagen')} · zuletzt am ${day(a.last_day)}</p>
      <p class="detail">${e(String(a.active_days_per_week).replace('.', ','))} aktive Tage pro Woche · ${e(a.total_duration_min)} Min gesamt<br>
      Durchschnittlich ${e(a.average_duration_min)} Min pro Einheit` : 'Keine Einträge im Zeitraum.';
    return `<article class="range-document">
      <div class="head"><div><p class="eyebrow">Arztbericht · ${count((Date.parse(period.to) - Date.parse(period.from)) / 86400000 + 1, 'Tag', 'Tage')}</p>
        <h2>${day(period.from)} – ${day(period.to)}</h2>
        <p class="ident"><b>${e(doc.patient[0])}</b>${doc.patient.length > 1 ? '<i> · </i>' + e(doc.patient.slice(1).join(' · ')) : ''}</p>
      </div><div class="stamp">${time === '-' ? 'Erstellungszeit unbekannt' :
        `<div class="eyebrow">Erstellt · Wiener Zeit</div><b>${e(time)} Uhr</b>`}</div></div>
      <div class="state unknown" role="status">Aktualität nicht geprüft</div>
      <div class="columns">
        <section class="lab"><h3>Labor und Nierenfunktion</h3><p class="sub">${labs}</p></section>
        <section class="ev"><h3>Erkrankungen und Verletzungen <span>Eigenangaben</span></h3>
          <p class="sub">Persönlich ausgewählt · Originalwortlaut</p>
          ${doc.events.length > 6 ? '<button class="btn ghost skip" type="button">Weiter zum Blutdruck ↓</button>' : ''}
          ${events}</section>
      </div>
      <section class="bp"><h3>Blutdruck <span class="label">Alle Druckwerte in mmHg</span></h3>
        <p class="sub">Mittelwerte aus einzelnen Messungen. Die Zeiträume enden am ${day(period.to)} und überschneiden sich.</p>
        <div class="data"><div class="bpRow"><div>Zeitraum</div><div>Messungen</div><div>Ø Blutdruck</div><div>Systolisch</div><div>Diastolisch</div><div>Ø MAP</div><div>Ø Pulsdruck</div></div>${pressure}</div>
        <p class="foot">Die Spannen zeigen Einzelgrenzen, keine Messpaare. MAP = mittlerer arterieller Druck.</p>
        ${reportFlags(report).map(text => `<p class="foot">Automatischer Hinweis · ${e(text)}</p>`).join('')}
      </section>
      <div class="columns">
        <section><h3>Medikation bei Erstellung</h3><p class="sub">Hinterlegter Plan am ${day(doc.as_of)} · keine Einnahmebestätigung</p>
          ${doc.medications.map(([name, plan]) => line(name, plan)).join('') || '<p class="detail">Keine aktiven Medikamente hinterlegt.</p>'}</section>
        <section><h3>Körperwerte</h3><p class="sub">${count(body_series.length, 'Eintrag', 'Einträge')} im Berichtszeitraum</p>
          ${doc.bodyRows.map(([label, value, span, derived]) => line(label, value) +
            `<p class="foot">${e([span, derived].filter(Boolean).join(' · '))}</p>`).join('')}</section>
        <section><h3>Aktivität</h3><p class="detail">${active}</p></section>
        <section><h3>Trendpilot</h3><p class="sub">Automatische Hinweise mit überlappendem Zeitfenster</p>
          ${doc.trends.map(([label, severity, window]) => `<p class="detail"><b>${e(label)}</b> · ${e(severity)}</p><p class="foot">${e(window)} · gespeicherter Hinweis</p>`).join('') ||
            '<p class="detail">Keine Warnungen oder kritischen Hinweise im Zeitraum.</p>'}</section>
      </div>
      <p class="end">Grundlage sind die in MIDAS dokumentierten Angaben. Die medizinische Beurteilung liegt beim Arzt.</p>
    </article>`;
  }


  const renderPrimaryRangeReport = (panel, report) => {
    if (!panel) return;
    if (!report) {
      panel.innerHTML = '';
      return;
    }
    const periodFrom = report.period?.from || report.payload?.period?.from || '';
    const periodTo = report.period?.to || report.payload?.period?.to || '';
    if (report.payload?.meta?.document?.version === 1) {
      panel.innerHTML = renderSnapshot(report);
      panel.querySelector('.ev .skip')?.addEventListener('click', () => {
        const heading = panel.querySelector('.bp h3');
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ block: 'center' });
      });
      return;
    }
    const createdLabel = generatedLabel(report);
    const summaryText = (report.summary || '').trim();
    const flags = reportFlags(report);
    const flagHtml = flags
      .map((flag) => `<span class="report-flag">${escapeAttr(flag)}</span>`)
      .join('');
    const summaryHtml = summaryText || flagHtml
      ? `<div class="doctor-report-summary">${escapeAttr(summaryText)}${flagHtml}</div>`
      : '';

    panel.innerHTML = `
<article class="doctor-primary-report-document">
  <div class="doctor-report-head">
    <div class="doctor-report-period">
      <strong>Arzt-Bericht</strong>
      <span>Zeitraum: ${escapeAttr(periodFrom || '-')} bis ${escapeAttr(periodTo || '-')}</span>
    </div>
    <div class="doctor-report-meta">${escapeAttr(createdLabel)} · Aktualität nicht geprüft</div>
  </div>
  ${summaryHtml}
  <div class="doctor-report-body">${formatReportNarrative(report.text)}</div>
</article>`;
  };

  const isValidIsoDay = (value) => {
    if (!ISO_DAY_RE.test(value || '')) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === day;
  };

  const getViennaToday = (now = new Date()) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Vienna',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now);
    const values = Object.fromEntries(
      parts
        .filter((part) => part.type !== 'literal')
        .map((part) => [part.type, part.value])
    );
    return `${values.year}-${values.month}-${values.day}`;
  };

  const validateRangeReportInput = ({
    from,
    to,
    today = getViennaToday()
  } = {}) => {
    const errors = [];
    if (!isValidIsoDay(from)) errors.push('from_invalid');
    if (!isValidIsoDay(to)) errors.push('to_invalid');
    if (isValidIsoDay(from) && isValidIsoDay(to) && from > to) {
      errors.push('range_reversed');
    }
    if (isValidIsoDay(to) && isValidIsoDay(today) && to > today) {
      errors.push('future_to');
    }
    if (isValidIsoDay(from) && isValidIsoDay(to) && from <= to) {
      const spanDays =
        (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`))
          / 86_400_000 + 1;
      if (spanDays > MAX_RANGE_DAYS) errors.push('range_too_long');
    }
    return {
      valid: errors.length === 0,
      errors,
      from: from || '',
      to: to || '',
      today
    };
  };

  const parseReportGeneratedAt = (report) => {
    const value = pickReportSortTime(report);
    const timestamp = Date.parse(value);
    return Number.isFinite(timestamp) ? timestamp : null;
  };

  const validatePrimaryRangeReport = (report, today = getViennaToday()) => {
    const subtype = report?.subtype || report?.reportType || report?.payload?.subtype;
    const period = report?.period || report?.payload?.period;
    const from = period?.from || '';
    const to = period?.to || '';
    const text = typeof report?.text === 'string'
      ? report.text.trim()
      : typeof report?.payload?.text === 'string'
        ? report.payload.text.trim()
        : '';
    const reasons = [];

    if (subtype !== 'range_report') reasons.push('wrong_subtype');
    if (!isValidIsoDay(from) || !isValidIsoDay(to) || from > to) {
      reasons.push('invalid_period');
    }
    if (isValidIsoDay(to) && isValidIsoDay(today) && to > today) {
      reasons.push('future_period');
    }
    if (!isValidIsoDay(to) || report?.day !== to) reasons.push('anchor_mismatch');
    if (!text) reasons.push('empty_text');

    return {
      valid: reasons.length === 0,
      reasons
    };
  };

  const compareStringsDesc = (left, right) =>
    left === right ? 0 : left > right ? -1 : 1;

  const comparePrimaryRangeReports = (left, right) => {
    const leftTo = left?.period?.to || left?.payload?.period?.to || '';
    const rightTo = right?.period?.to || right?.payload?.period?.to || '';
    const periodOrder = compareStringsDesc(leftTo, rightTo);
    if (periodOrder !== 0) return periodOrder;

    const leftGeneratedAt = parseReportGeneratedAt(left);
    const rightGeneratedAt = parseReportGeneratedAt(right);
    if (leftGeneratedAt !== rightGeneratedAt) {
      if (leftGeneratedAt === null) return 1;
      if (rightGeneratedAt === null) return -1;
      return rightGeneratedAt - leftGeneratedAt;
    }
    return compareStringsDesc(String(left?.id || ''), String(right?.id || ''));
  };

  const resolveRangeReportFetcher = () => {
    const api = getSupabaseApi();
    return typeof api.fetchSystemCommentsBySubtype === 'function'
      ? api.fetchSystemCommentsBySubtype
      : null;
  };

  const resolveDoctorReportGenerator = () => {
    const api = getSupabaseApi();
    if (typeof api.generateDoctorReportRemote === 'function') {
      return api.generateDoctorReportRemote;
    }
    return null;
  };

  const loadLatestRangeReport = async ({ now = new Date(), scope, pageSize = REPORT_PAGE_SIZE } = {}) => {
    const fetcher = resolveRangeReportFetcher();
    if (typeof fetcher !== 'function') {
      throw new Error('range report fetcher missing');
    }
    const safePageSize = Number.isInteger(pageSize) && pageSize > 0
      ? pageSize
      : REPORT_PAGE_SIZE;
    const today = getViennaToday(now);
    const candidates = [];
    let offset = 0;
    let discardedCount = 0;
    let replacementKey = null;
    let rowsRead = 0;
    let pagesRead = 0;
    let previousPageSignature = null;

    while (pagesRead < MAX_REPORT_PAGES) {
      const page = await fetcher({
        scope,
        subtype: 'range_report',
        order: 'day.desc,ts.desc,id.desc',
        limit: safePageSize,
        offset
      });
      if (!Array.isArray(page)) {
        throw new Error('range report fetch returned invalid data');
      }
      const pageSignature = page
        .map((report) => String(report?.id || ''))
        .join('|');
      if (pagesRead > 0 && pageSignature === previousPageSignature) {
        throw new Error('range report pagination made no progress');
      }
      previousPageSignature = pageSignature;
      pagesRead += 1;
      rowsRead += page.length;

      page.forEach((report) => {
        const validation = validatePrimaryRangeReport(report, today);
        if (validation.valid) {
          candidates.push(report);
        } else {
          discardedCount += 1;
          // Only the singleton's comparison key may leave the invalid path.
          const generated = report?.payload?.generated_at ?? null;
          if (rowsRead === 1 && report?.payload?.subtype === 'range_report' &&
              typeof report.id === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(report.id) &&
              (generated === null || typeof generated === 'string')) {
            replacementKey = { id: report.id, generated };
          }
        }
      });

      candidates.sort(comparePrimaryRangeReports);
      const latest = candidates[0] || null;
      const sourceExhausted = page.length < safePageSize;
      const lastDay = page.at(-1)?.day || '';
      const latestDay = latest?.period?.to || latest?.payload?.period?.to || '';
      const latestIsFixed = Boolean(latestDay && lastDay && lastDay < latestDay);

      if (sourceExhausted || latestIsFixed) {
        return {
          status: latest ? 'success' : rowsRead ? 'invalid' : 'empty',
          report: latest,
          ...(rowsRead === 1 && sourceExhausted && replacementKey ? { replacementKey } : {}),
          discardedCount,
          rowsRead,
          pagesRead,
          sourceExhausted
        };
      }
      offset += safePageSize;
    }
    throw new Error('range report pagination limit exceeded');
  };

  const generateDoctorReport = async (options = {}, deps = {}) => {
    const {
      toast,
      logError,
      refreshAfter
    } = deps;
    const from = options.from || '';
    const to = options.to || '';
    const validation = validateRangeReportInput({
      from,
      to,
      today: options.today || getViennaToday()
    });
    if (!validation.valid) {
      const err = new Error('Ungültiger Berichtszeitraum.');
      err.validation = validation;
      if (typeof logError === 'function') {
        logError('range report invalid range', err);
      }
      throw err;
    }
    const generator = resolveDoctorReportGenerator();
    if (typeof generator !== 'function') {
      const err = new Error('doctor report generator missing');
      if (typeof logError === 'function') {
        logError('doctor report generator unavailable', err);
      }
      throw err;
    }
    let result;
    try {
      result = await generator({ ...options, from, to });
    } catch (err) {
      if (typeof logError === 'function') {
        logError('doctor report edge call failed', err);
      }
      throw err;
    }
    if (typeof toast === 'function') {
      toast('Arzt-Bericht erstellt.');
    }
    if (typeof refreshAfter === 'function') {
      try {
        await refreshAfter({ from, to });
      } catch (err) {
        if (typeof logError === 'function') {
          logError('doctor report refresh failed', err);
        }
      }
    }
    return result;
  };

  global.AppModules.reports = {
    renderPrimaryRangeReport,
    formatReportDateTime,
    formatReportNarrative,
    reportFlags,
    markdownToHtml,
    loadLatestRangeReport,
    validatePrimaryRangeReport,
    validateRangeReportInput,
    comparePrimaryRangeReports,
    getViennaToday,
    generateDoctorReport
  };
})(window);
