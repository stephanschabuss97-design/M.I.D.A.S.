const ORIGIN = "https://jlylmservssinsavlkdi.supabase.co";
const PAYLOAD = JSON.stringify({ trigger: "scheduler" });

type State =
  | "processed_with_events"
  | "processed_without_events"
  | "error"
  | "unknown";
type Result = { state: State; status: number | null };
type EnvReader = (name: string) => string | undefined;
type DateRange = { from: string; to: string };

const viennaDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Vienna",
  calendar: "iso8601",
  numberingSystem: "latn",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function expectedRange(now: Date): DateRange {
  const parts = viennaDay.formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((value) => value.type === type)?.value;
  const to = `${part("year")}-${part("month")}-${part("day")}`;
  const start = new Date(`${to}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - 55);
  return { from: start.toISOString().slice(0, 10), to };
}

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function classifyResponse(
  status: number,
  value: unknown,
  expected: DateRange,
): State {
  const body = record(value);
  if (!body) return "unknown";

  if (
    body.ok === false &&
    ((status === 400 &&
      (body.error === "Invalid request" || body.error === "Invalid range")) ||
      (status === 401 && body.error === "Unauthorized") ||
      (status === 500 && body.error === "Server configuration unavailable") ||
      (status === 502 && body.error === "Activity snapshot unavailable"))
  ) return "error";

  const range = record(body.range);
  const { events, written } = body;
  if (
    status !== 200 || body.ok !== true || body.trigger !== "scheduler" ||
    Object.hasOwn(body, "dry_run") ||
    range?.from !== expected.from || range?.to !== expected.to ||
    !Array.isArray(events) || !Array.isArray(written) ||
    events.length !== written.length
  ) return "unknown";

  const matchingResults = events.every((value, index) => {
    const event = record(value);
    const result = record(written[index]);
    return typeof event?.type === "string" &&
      typeof event.severity === "string" &&
      result?.type === event.type && result.severity === event.severity;
  });
  if (!matchingResults) return "unknown";
  return events.length ? "processed_with_events" : "processed_without_events";
}

async function limitedJson(
  response: Response,
  maxBytes: number,
): Promise<unknown> {
  if (!response.body) return null;
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      bytes += value.byteLength;
      if (bytes > maxBytes) return null;
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

function readKeys(
  env: EnvReader,
): { rpcKey: string; trendpilotKey: string } | null {
  try {
    const project = new URL(env("SUPABASE_URL") ?? "");
    if (project.href !== `${ORIGIN}/`) return null;
    const keys = record(JSON.parse(env("SUPABASE_SECRET_KEYS") ?? "{}"));
    const rpcKey = keys?.default;
    const trendpilotKey = keys?.trendpilot_scheduler;
    const secretFormat = /^sb_secret_[A-Za-z0-9_-]+$/;
    if (
      typeof rpcKey !== "string" || !secretFormat.test(rpcKey) ||
      typeof trendpilotKey !== "string" || !secretFormat.test(trendpilotKey) ||
      rpcKey === trendpilotKey
    ) return null;
    return { rpcKey, trendpilotKey };
  } catch {
    return null;
  }
}

export function createHandler(
  env: EnvReader = (name) => Deno.env.get(name),
  send: typeof fetch = fetch,
  now: () => Date = () => new Date(),
) {
  const post = (path: string, key: string, body: string, timeout: number) =>
    send(`${ORIGIN}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", apikey: key },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(timeout),
    });

  const rpc = async (
    path: string,
    key: string,
    args: Record<string, unknown>,
  ) => {
    const reply = await post(
      `/rest/v1/rpc/${path}`,
      key,
      JSON.stringify(args),
      5000,
    );
    if (!reply.ok) {
      await reply.body?.cancel().catch(() => undefined);
      throw new Error("MIDAS_TRENDPILOT_RPC_FAILED");
    }
    const value = await limitedJson(reply, 1024);
    if (typeof value !== "boolean") {
      throw new Error("MIDAS_TRENDPILOT_RPC_FAILED");
    }
    return value;
  };

  const evaluate = async (key: string): Promise<Result> => {
    let status: number | null = null;
    try {
      const range = expectedRange(now());
      const reply = await post(
        "/functions/v1/midas-trendpilot",
        key,
        PAYLOAD,
        20000,
      );
      status = reply.status;
      if ([200, 400, 401, 500, 502].includes(status)) {
        return {
          state: classifyResponse(
            status,
            await limitedJson(reply, 256 * 1024),
            range,
          ),
          status,
        };
      }
      await reply.body?.cancel().catch(() => undefined);
      return { state: "unknown", status };
    } catch {
      return { state: "unknown", status };
    }
  };

  return async (request: Request): Promise<Response> => {
    const reply = (status: number) =>
      new Response(null, {
        status,
        headers: { "cache-control": "no-store" },
      });
    if (request.method !== "POST") return reply(405);
    const token = /^Bearer ([0-9a-f]{64})$/.exec(
      request.headers.get("authorization") ?? "",
    )?.[1];
    if (!token) return reply(401);
    const keys = readKeys(env);
    if (!keys) return reply(503);

    try {
      if (
        !await rpc("midas_claim_trendpilot_tick", keys.rpcKey, {
          p_token: token,
        })
      ) {
        return reply(409);
      }
      const outcome = await evaluate(keys.trendpilotKey);
      const recorded = await rpc("midas_finish_trendpilot_tick", keys.rpcKey, {
        p_token: token,
        p_state: outcome.state,
        p_http_status: outcome.status,
      });
      return reply(recorded ? 204 : 503);
    } catch {
      // The claimed row survives an ambiguous write or disconnect and blocks
      // later ticks until the operator reconciles its outcome.
      return reply(503);
    }
  };
}

if (import.meta.main) Deno.serve(createHandler());
