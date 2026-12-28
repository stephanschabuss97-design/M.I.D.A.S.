import { readSupabaseConfiguration } from '../core/client.js?v=37';
import { fetchWithAuth, headerUser } from '../core/http.js?v=37';
import { authGuardState } from '../auth/guard.js?v=37';

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/;
const day = value => {
  if (!/^(?!0000)\d{4}-\d\d-\d\d$/.test(value)) return false;
  const ms = Date.parse(value + 'T12:00:00Z');
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value;
};
const vienna = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Vienna', year: 'numeric', month: '2-digit', day: '2-digit'
});
export const medicalToday = () => vienna.format(new Date());

export function medicalEventError({ title, date_from, date_to, relevance }) {
  const today = medicalToday();
  if (typeof title !== 'string' || !title || title !== title.trim() ||
      [...title].length > 120 || /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(title) ||
      /[\ud800-\udfff]/u.test(title)) return ['title', 'Bitte gib 1 bis 120 Zeichen in einer Zeile ein.'];
  if (!day(date_from) || date_from > today) return ['from', 'Der Beginn darf höchstens heute sein.'];
  if (date_to !== null && (!day(date_to) || date_to < date_from || date_to > today)) {
    return ['to', 'Das Ende muss zwischen Beginn und heute liegen. Für „andauernd“ leer lassen.'];
  }
  if (![1, 2, 3, 4, 5].includes(relevance)) return ['relevance', 'Bitte wähle deine persönliche Relevanz.'];
  return null;
}

const check = (scope, headers) => {
  if (scope.signal.aborted || !window.AppModules?.medicalEvents?.active ||
      !authGuardState.allowsEvents(scope.owner)) throw new Error('events-locked');
  if (headers && headerUser(headers) !== scope.owner) {
    authGuardState.invalidate();
    throw new Error('events-locked');
  }
};

async function rpc(scope, name, args) {
  check(scope);
  const config = await readSupabaseConfiguration();
  if (!config) throw new Error('events-config');
  const url = config.base + '/rest/v1/rpc/' + name;
  const response = await fetchWithAuth(async headers => {
    check(scope, headers);
    const res = await fetch(url, {
      method: 'POST', headers, cache: 'no-store', redirect: 'error',
      signal: scope.signal, body: JSON.stringify(args)
    });
    // Include body consumption in the transport timeout and session recheck.
    return { status: res.status, data: res.ok ? await res.json() : null };
  }, { requestUrl: url, maxAttempts: 0, retry401: false, tag: 'events' });
  check(scope);
  if (response.status === 400) throw new Error('events-rejected');
  if (response.status === 409) throw new Error('events-conflict');
  if (response.status !== 200) throw new Error('events-request');
  return response.data;
}

export async function readMedicalEvents(scope, { id = null, before = null } = {}) {
  const page = await rpc(scope, 'read_medical_events', {
    p_id: id, p_before: before?.date_from ?? null, p_cursor: before?.id ?? null
  });
  const rows = page?.items;
  if (!Array.isArray(rows) || rows.length > (id ? 1 : 20) ||
      typeof page.more !== 'boolean' || (page.more && rows.length !== 20)) throw new Error('events-page');
  let previous = before;
  for (const row of rows) {
    if (!uuid.test(row.id) || !uuid.test(row.version) || medicalEventError(row) ||
        (id && row.id !== id) || (previous && (row.date_from > previous.date_from ||
        (row.date_from === previous.date_from && row.id >= previous.id)))) throw new Error('events-row');
    previous = row;
  }
  return page;
}

export async function writeMedicalEvent(scope, action, { id, version, ...fields }) {
  if (!uuid.test(id) || !['create', 'update', 'delete'].includes(action) ||
      (action === 'create' ? version !== null : !uuid.test(version)) ||
      (action !== 'delete' && medicalEventError(fields))) throw new Error('events-input');
  const args = { p_action: action, p_id: id, p_version: version };
  if (action !== 'delete') Object.assign(args, {
    p_title: fields.title, p_date_from: fields.date_from,
    p_date_to: fields.date_to, p_relevance: fields.relevance
  });
  const result = await rpc(scope, 'write_medical_event', args);
  if (!uuid.test(result)) throw new Error('events-response');
  return result;
}
