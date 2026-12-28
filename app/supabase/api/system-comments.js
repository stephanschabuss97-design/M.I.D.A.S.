'use strict';
/**
 * MODULE: supabase/api/system-comments.js
 * Description: Schreibt und aktualisiert system_comment-Einträge (Trendpilot etc.) in der Tabelle health_events.
 */

import { baseUrlFromRest, readSupabaseConfiguration } from '../core/client.js?v=37';
import { fetchWithAuth, headerUser } from '../core/http.js?v=37';
import { getUserId } from '../auth/core.js?v=37';
import { sbSelect } from './select.js?v=37';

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

const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const TABLE_NAME = 'health_events';

const defaultTextBySeverity = {
  warning: 'Trendpilot: leichter Aufwärtstrend – bitte beobachten.',
  critical: 'Trendpilot: deutlicher Anstieg – ärztliche Abklärung empfohlen.'
};

const ALLOWED_DOCTOR_STATUS = new Set(['none', 'planned', 'done']);
const isRecord = (value) =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const resolveRestEndpoint = async () => {
  const restUrl = await getConf('webhookUrl');
  const base = baseUrlFromRest(restUrl);
  if (!base) {
    const err = new Error('system-comment: missing REST endpoint');
    err.status = 500;
    throw err;
  }
  return `${base}/rest/v1/${TABLE_NAME}`;
};

export async function upsertSystemCommentRemote({ day, severity, metric = 'bp', context = {}, text }) {
  if (!ISO_DAY_RE.test(day || '')) throw new Error('system-comment: invalid day');
  if (!severity) throw new Error('system-comment: severity required');
  const userId = await getUserId();
  if (!userId) throw new Error('system-comment: user not available');

  const endpoint = await resolveRestEndpoint();
  const existing = await loadExistingComment({ userId, day, metric });
  const built = buildPayload({ severity, metric, context, text, existing });

  if (existing) {
    return await patchSystemComment({
      endpoint,
      id: existing.id,
      payload: built.payload
    });
  }
  return await postSystemComment({
    endpoint,
    userId,
    day,
    payload: built.payload
  });
}

const buildPayload = ({ severity, metric, context = {}, text, existing }) => {
  const payloadContext = { ...(existing?.payload?.context || {}), ...context };
  if (typeof payloadContext.ack !== 'boolean') {
    payloadContext.ack = Boolean(existing?.payload?.context?.ack);
  }
  if (!payloadContext.doctorStatus) {
    payloadContext.doctorStatus = existing?.payload?.context?.doctorStatus || 'none';
  }
  return {
    payload: {
      metric,
      severity,
      text: text || defaultTextBySeverity[severity] || 'Trendpilot-Hinweis',
      context: payloadContext
    }
  };
};

const normalizeSystemCommentRow = (row = {}, fallbackMetric = 'bp') => {
  const payload = isRecord(row.payload) ? row.payload : {};
  const context = isRecord(payload.context) ? payload.context : {};
  const meta = isRecord(payload.meta) ? payload.meta : {};
  const period = isRecord(payload.period) ? payload.period : null;
  const bpSeries = Array.isArray(payload.bp_series) ? payload.bp_series : [];
  const bodySeries = Array.isArray(payload.body_series) ? payload.body_series : [];
  const labSeries = Array.isArray(payload.lab_series) ? payload.lab_series : [];
  const activitySeries = Array.isArray(payload.activity_series)
    ? payload.activity_series
    : [];
  const normalizedPayload = {
    ...payload,
    context,
    meta,
    period,
    bp_series: bpSeries,
    body_series: bodySeries,
    lab_series: labSeries,
    activity_series: activitySeries
  };
  return {
    id: row.id ?? null,
    day: row.day || null,
    ts: row.ts ?? null,
    ack: Boolean(context.ack),
    doctorStatus: context.doctorStatus || 'none',
    metric: payload.metric || fallbackMetric,
    severity: payload.severity || 'info',
    text: payload.text || '',
    summary: payload.summary || '',
    reportMonth: payload.month || null,
    reportMonthLabel: payload.month_label || null,
    reportCreatedAt: payload.created_at || payload.generated_at || row.ts || null,
    reportGeneratedAt: payload.generated_at || null,
    subtype: payload.subtype || null,
    period,
    reportType: payload.report_type || payload.subtype || null,
    context,
    meta,
    bpSeries,
    bodySeries,
    labSeries,
    activitySeries,
    payload: normalizedPayload
  };
};

const loadExistingComment = async ({ userId, day, metric }) => {
  try {
    const rows = await sbSelect({
      table: TABLE_NAME,
      select: 'id,payload',
      filters: [
        ['user_id', `eq.${userId}`],
        ['type', 'eq.system_comment'],
        ['day', `eq.${day}`],
        ['payload->>metric', `eq.${metric}`]
      ],
      order: 'ts.desc',
      limit: 1
    });
    if (!Array.isArray(rows)) return null;
    const first = rows[0] || null;
    if (first) first.doctorStatus = first.payload?.context?.doctorStatus || 'none';
    return first;
  } catch (err) {
    diag.add?.(`[system-comment] loadExisting failed: ${err?.message || err}`);
    return null;
  }
};

export async function fetchSystemCommentsRange({
  from,
  to,
  metric = 'bp',
  limit,
  order = 'day.asc'
} = {}) {
  const userId = await getUserId();
  if (!userId) return [];
  const filters = [
    ['user_id', `eq.${userId}`],
    ['type', 'eq.system_comment'],
    ['payload->>subtype', 'is.null']
  ];
  if (from) filters.push(['day', `gte.${from}`]);
  if (to) filters.push(['day', `lte.${to}`]);
  if (metric) filters.push(['payload->>metric', `eq.${metric}`]);
  const rows = await sbSelect({
    table: TABLE_NAME,
    select: 'id,day,ts,payload',
    filters,
    order,
    ...(limit ? { limit: Number(limit) } : {})
  });
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => normalizeSystemCommentRow(row, metric));
}

// Unlike generic comment reads, the protected report must stay within the
// unlocked session through response consumption and bypass HTTP caches.
async function readReportPage({ owner, current }, filters, order, limit, offset) {
  const config = await readSupabaseConfiguration();
  if (!config || !current()) throw new Error('report-unavailable');
  const url = new URL(config.base + '/rest/v1/health_events');
  for (const [key, value] of filters) url.searchParams.append(key, value);
  url.searchParams.set('select', 'id,day,ts,payload');
  url.searchParams.set('order', order);
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('offset', String(offset));
  const result = await fetchWithAuth(async headers => {
    if (!current() || !owner || headerUser(headers) !== owner) throw new Error('report-locked');
    const res = await fetch(url, { headers, cache: 'no-store', redirect: 'error' });
    return { status: res.status, data: res.ok ? await res.json() : null };
  }, { requestUrl: url.href, tag: 'doctor-report-read', maxAttempts: 0, retry401: false });
  if (!current() || result.status !== 200 || !Array.isArray(result.data)) throw new Error('report-read');
  return result.data;
}

export async function fetchSystemCommentsBySubtype({
  scope,
  from,
  to,
  subtype,
  limit,
  offset,
  order = 'day.asc'
} = {}) {
  if (!subtype) throw new Error('system-comment subtype fetch: subtype required');
  const userId = await getUserId();
  if (!userId && subtype === 'range_report') throw new Error('report-locked');
  if (!userId) return [];
  const filters = [
    ['user_id', `eq.${userId}`],
    ['type', 'eq.system_comment'],
    ['payload->>subtype', `eq.${subtype}`]
  ];
  if (from) filters.push(['day', `gte.${from}`]);
  if (to) filters.push(['day', `lte.${to}`]);
  if (subtype === 'range_report') {
    if (!scope?.current() || scope.owner !== userId) throw new Error('report-locked');
    const page = await readReportPage(scope, filters, order, limit, offset);
    return page.map(row => normalizeSystemCommentRow(row));
  }
  const rows = await sbSelect({
    table: TABLE_NAME,
    select: 'id,day,ts,payload',
    filters,
    order,
    ...(limit ? { limit: Number(limit) } : {}),
    ...(offset !== null && offset !== undefined ? { offset } : {})
  });
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => normalizeSystemCommentRow(row));
}

const postSystemComment = async ({ endpoint, userId, day, payload }) => {
  const res = await fetchWithAuth(
    (headers) =>
      fetch(endpoint, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify({
          user_id: userId,
          day,
          type: 'system_comment',
          payload
        })
      }),
    { requestUrl: endpoint,  tag: 'systemComment:post', maxAttempts: 2 }
  );
  if (!res.ok) {
    const msg = await safeErrorMessage(res);
    throw new Error(`system-comment insert failed ${res.status} ${msg}`);
  }
  const data = await res.json();
  return { id: data?.[0]?.id ?? null, mode: 'insert' };
};

const patchSystemComment = async ({ endpoint, id, payload }) => {
  const url = `${endpoint}?id=eq.${encodeURIComponent(id)}`;
  const res = await fetchWithAuth(
    (headers) =>
      fetch(url, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload })
      }),
    { requestUrl: url,  tag: 'systemComment:patch', maxAttempts: 2 }
  );
  if (!res.ok) {
    const msg = await safeErrorMessage(res);
    throw new Error(`system-comment patch failed ${res.status} ${msg}`);
  }
  return { id, mode: 'patch' };
};

export async function setSystemCommentAck({ id, ack = true }) {
  if (!id) throw new Error('system-comment ack: id required');
  const endpoint = await resolveRestEndpoint();
  const rows = await sbSelect({
    table: TABLE_NAME,
    select: 'payload',
    filters: [['id', `eq.${id}`]],
    limit: 1
  });
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) throw new Error('system-comment ack: entry not found');
  const payload = row.payload || {};
  payload.context = { ...(payload.context || {}), ack: Boolean(ack) };
  await patchSystemComment({ endpoint, id, payload });
  return { id, mode: 'ack' };
}

export async function setSystemCommentDoctorStatus({ id, doctorStatus }) {
  if (!id) throw new Error('system-comment doctorStatus: id required');
  const normalized =
    typeof doctorStatus === 'string' && ALLOWED_DOCTOR_STATUS.has(doctorStatus) ? doctorStatus : null;
  if (!normalized) throw new Error('system-comment doctorStatus: invalid status');
  const endpoint = await resolveRestEndpoint();
  const rows = await sbSelect({
    table: TABLE_NAME,
    select: 'payload',
    filters: [['id', `eq.${id}`]],
    limit: 1
  });
  const row = Array.isArray(rows) ? rows[0] : null;
  if (!row) throw new Error('system-comment doctorStatus: entry not found');
  const payload = row.payload || {};
  payload.context = { ...(payload.context || {}), doctorStatus: normalized };
  await patchSystemComment({ endpoint, id, payload });
  return { id, mode: 'doctorStatus' };
}

export async function deleteSystemComment({ id }) {
  if (!id) throw new Error('system-comment delete: id required');
  const endpoint = await resolveRestEndpoint();
  const url = `${endpoint}?id=eq.${encodeURIComponent(id)}`;
  const res = await fetchWithAuth(
    (headers) =>
      fetch(url, {
        method: 'DELETE',
        headers: { ...headers, Prefer: 'return=minimal' }
      }),
    { requestUrl: url,  tag: 'systemComment:delete', maxAttempts: 1 }
  );
  if (!res.ok) {
    const msg = await safeErrorMessage(res);
    throw new Error(`system-comment delete failed ${res.status} ${msg}`);
  }
  return { id, mode: 'delete' };
}

const safeErrorMessage = async (res) => {
  try {
    const json = await res.clone().json();
    return json?.message || json?.details || '';
  } catch (_) {
    return '';
  }
};
