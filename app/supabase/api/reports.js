import { readSupabaseConfiguration } from '../core/client.js?v=37';
import { fetchWithAuth, headerUser } from '../core/http.js?v=37';

async function post(scope, path, body) {
  const config = await readSupabaseConfiguration();
  if (!config || !scope.current()) throw new Error('report-unavailable');
  const url = config.base + path;
  const response = await fetchWithAuth(async headers => {
    if (!scope.current() || !scope.owner || headerUser(headers) !== scope.owner) {
      throw new Error('report-locked');
    }
    const result = await fetch(url, {
      method: 'POST', headers, cache: 'no-store', redirect: 'error',
      body: JSON.stringify(body)
    });
    return { status: result.status, data: result.ok ? await result.json() : null };
  }, { requestUrl: url, maxAttempts: 0, retry401: false, tag: 'doctor-report' });
  if (!scope.current()) throw new Error('report-locked');
  if (response.status !== 200) {
    throw Object.assign(new Error('report-request'), { status: response.status });
  }
  return response.data;
}

export async function generateDoctorReportRemote({ from, to, previous, request_id, ...scope }) {
  const result = await post(scope, '/functions/v1/midas-monthly-report', {
    from, to, report_type: 'range_report', previous, request_id
  });
  const row = result?.report;
  if (!row?.id || !row.payload?.generated_at || row.payload.meta?.document?.request !== request_id ||
      row.payload.period?.from !== from || row.payload.period?.to !== to) {
    throw new Error('report-unconfirmed');
  }
  return result;
}

export function checkRangeReport(scope, report) {
  return post(scope, '/rest/v1/rpc/check_range_report', {
    p_id: report.id, p_generated: report.payload.generated_at,
    p_request: report.payload.meta.document.request
  });
}
