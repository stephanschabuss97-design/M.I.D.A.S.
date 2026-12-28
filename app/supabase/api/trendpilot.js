'use strict';
/**
 * MODULE: supabase/api/trendpilot.js
 * Description: Lies/aktualisiert Trendpilot-Events (warning/critical) aus der Trendpilot-Tabelle.
 */

import { baseUrlFromRest } from '../core/client.js?v=37';
import { fetchWithAuth } from '../core/http.js?v=37';
import { getUserId } from '../auth/core.js?v=37';
import { sbSelect, readDayGroups } from './select.js?v=37';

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
const EVENTS_VIEW = 'trendpilot_events_range';
const EVENT_FIELDS = 'id,user_id,ts,type,severity,ack,ack_at,source,window_from,window_to,payload,created_at';
const EVENTS_TABLE = 'trendpilot_events';

const resolveRestEndpoint = async () => {
  const restUrl = await getConf('webhookUrl');
  const base = baseUrlFromRest(restUrl);
  if (!base) {
    const err = new Error('trendpilot: missing REST endpoint');
    err.status = 500;
    throw err;
  }
  return `${base}/rest/v1/${EVENTS_TABLE}`;
};

export async function fetchTrendpilotEventsRange({
  from,
  to,
  type,
  severity,
  limit,
  order = 'window_from.desc'
} = {}) {
  const userId = await getUserId();
  if (!userId) return [];
  const filters = [['user_id', `eq.${userId}`]];
  if (from && ISO_DAY_RE.test(from)) filters.push(['window_from', `gte.${from}`]);
  if (to && ISO_DAY_RE.test(to)) filters.push(['window_to', `lte.${to}`]);
  if (type) filters.push(['type', `eq.${type}`]);
  if (severity) filters.push(['severity', `eq.${severity}`]);

  if (from && to && !limit && order === 'window_from.asc') {
    const { rows } = await readDayGroups({
      table: EVENTS_VIEW, select: EVENT_FIELDS, filters, field: 'window_from'
    });
    return rows.reverse();
  }
  const rows = await sbSelect({
    table: EVENTS_VIEW,
    select: EVENT_FIELDS,
    filters,
    order,
    ...(limit ? { limit: Number(limit) } : {})
  });
  return Array.isArray(rows) ? rows : [];
}

export async function setTrendpilotAck({ id, ack = true } = {}) {
  if (!id) throw new Error('trendpilot ack: id required');
  const endpoint = await resolveRestEndpoint();
  const ackValue = Boolean(ack);
  const ackAt = ackValue ? new Date().toISOString() : null;
  const url = `${endpoint}?id=eq.${encodeURIComponent(id)}`;
  const res = await fetchWithAuth(
    (headers) =>
      fetch(url, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ack: ackValue, ack_at: ackAt })
      }),
    { requestUrl: url,  tag: 'trendpilot:ack', maxAttempts: 2 }
  );
  if (!res.ok) {
    let details = '';
    try {
      const errJson = await res.json();
      details = errJson?.message || errJson?.details || '';
    } catch (_) {
      /* ignore */
    }
    diag.add?.(`[trendpilot] ack failed ${res.status}`);
    throw new Error(`trendpilot ack failed ${res.status} ${details}`);
  }
  return { id, ack: ackValue, ack_at: ackAt };
}

export async function deleteTrendpilotEvent({ id } = {}) {
  if (!id) throw new Error('trendpilot delete: id required');
  const endpoint = await resolveRestEndpoint();
  const url = `${endpoint}?id=eq.${encodeURIComponent(id)}`;
  const res = await fetchWithAuth(
    (headers) =>
      fetch(url, {
        method: 'DELETE',
        headers: { ...headers, 'Content-Type': 'application/json' }
      }),
    { requestUrl: url,  tag: 'trendpilot:delete', maxAttempts: 2 }
  );
  if (!res.ok) {
    let details = '';
    try {
      const errJson = await res.json();
      details = errJson?.message || errJson?.details || '';
    } catch (_) {
      /* ignore */
    }
    diag.add?.(`[trendpilot] delete failed ${res.status}`);
    throw new Error(`trendpilot delete failed ${res.status} ${details}`);
  }
  return { id };
}

export function loadDoctorHints({ userId, before, current, days = 3 }) {
  return readDayGroups({
    table: EVENTS_VIEW, select: EVENT_FIELDS, field: 'window_from',
    filters: [['user_id', 'eq.' + userId]], before, current, days
  });
}
