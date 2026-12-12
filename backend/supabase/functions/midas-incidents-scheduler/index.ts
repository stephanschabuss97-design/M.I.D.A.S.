const ORIGIN = "https://jlylmservssinsavlkdi.supabase.co";
const KEY_NAME = "incidents_push_scheduler";
const PAYLOAD = JSON.stringify({
  trigger: "scheduler",
  mode: "incidents",
  window: "all",
});

type State =
  | "idle"
  | "no_subscriptions"
  | "accepted"
  | "partial"
  | "error"
  | "unknown";
type Result = { state: State; status: number | null };
type EnvReader = (name: string) => string | undefined;

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export function classifyResponse(value: unknown): State {
  const body = record(value);
  if (
    !body || body.ok !== true || body.trigger !== "scheduler" ||
    body.mode !== "incidents" || body.window !== "all" ||
    body.dryRun !== false ||
    record(body.evaluatedAtLocal)?.timeZone !== "Europe/Vienna" ||
    !Array.isArray(body.results) || body.results.length !== 1
  ) return "unknown";

  const result = record(body.results[0]);
  if (!result) return "unknown";
  if (result.status === "no-incidents") return "idle";
  if (result.status === "no-subscriptions") return "no_subscriptions";
  if (!Array.isArray(result.sent) || !Array.isArray(result.failed)) {
    return "unknown";
  }
  if (
    result.failed.some((entry) => {
      const error = record(entry)?.error;
      return typeof error !== "string" ||
        !/^status=[45][0-9]{2}(?: |$)/.test(error);
    })
  ) return "unknown";
  if (result.status === "push-failed") {
    return !result.sent.length && result.failed.length ? "error" : "unknown";
  }
  if (result.status !== "sent" || !result.sent.length) return "unknown";

  let failuresInSentEvents = 0;
  for (const entry of result.sent) {
    const sent = record(entry);
    if (
      !sent || !Array.isArray(sent.acceptedSubscriptions) ||
      !Array.isArray(sent.failedSubscriptions) ||
      !sent.acceptedSubscriptions.length ||
      sent.deliveredSubscriptions !== sent.acceptedSubscriptions.length
    ) return "unknown";
    failuresInSentEvents += sent.failedSubscriptions.length;
  }
  if (failuresInSentEvents > result.failed.length) return "unknown";
  return result.failed.length ? "partial" : "accepted";
}

async function limitedJson(response: Response): Promise<unknown> {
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
      if (bytes > 65536) return null;
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

function readKey(env: EnvReader): string | null {
  try {
    const project = new URL(env("SUPABASE_URL") ?? "");
    if (project.href !== `${ORIGIN}/`) return null;
    const key = record(JSON.parse(env("SUPABASE_SECRET_KEYS") ?? "{}"))
      ?.[KEY_NAME];
    return typeof key === "string" && /^sb_secret_[A-Za-z0-9_-]+$/.test(key)
      ? key
      : null;
  } catch {
    return null;
  }
}

export function createHandler(
  env: EnvReader = (name) => Deno.env.get(name),
  send: typeof fetch = fetch,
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
      throw new Error("MIDAS_INCIDENTS_RPC_FAILED");
    }
    const value = await limitedJson(reply);
    if (typeof value !== "boolean") {
      throw new Error("MIDAS_INCIDENTS_RPC_FAILED");
    }
    return value;
  };

  const evaluate = async (key: string): Promise<Result> => {
    let status: number | null = null;
    try {
      const reply = await post(
        "/functions/v1/midas-incident-push",
        key,
        PAYLOAD,
        20000,
      );
      status = reply.status;
      if (status === 200) {
        return { state: classifyResponse(await limitedJson(reply)), status };
      }
      await reply.body?.cancel().catch(() => undefined);
      return { state: status === 401 ? "error" : "unknown", status };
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
    const key = readKey(env);
    if (!key) return reply(503);

    try {
      if (!await rpc("midas_claim_incidents_tick", key, { p_token: token })) {
        return reply(409);
      }
      const outcome = await evaluate(key);
      const recorded = await rpc("midas_finish_incidents_tick", key, {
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
