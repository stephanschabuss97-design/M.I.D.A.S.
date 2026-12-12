const ORIGIN = "https://jlylmservssinsavlkdi.supabase.co";
const PAYLOAD = JSON.stringify({ trigger: "scheduler" });

type State =
  | "updated"
  | "unchanged"
  | "inputs_unavailable"
  | "error"
  | "unknown";
type Result = { state: State; status: number | null };
type EnvReader = (name: string) => string | undefined;

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export function classifyResponse(status: number, value: unknown): State {
  if (status === 401) return "error";
  const body = record(value);
  if (!body) return "unknown";

  if (status === 400 && body.error === "Invalid request") {
    return body.reason === "weight_unavailable"
      ? "inputs_unavailable"
      : "error";
  }
  if (status === 500) {
    if (body.error === "Server configuration unavailable") return "error";
    if (
      body.error === "Internal server error" &&
      (body.reason === "profile_unavailable" ||
        body.reason === "birth_date_unavailable")
    ) return "inputs_unavailable";
  }
  if (status !== 200 || body.ok !== true || body.dry_run !== false) {
    return "unknown";
  }

  if (body.skipped === true) {
    if (body.reason === "cooldown_unchanged") return "unchanged";
    if (
      body.reason === "doctor_factor_missing" ||
      body.reason === "ckd_stage_missing"
    ) return "inputs_unavailable";
    return "unknown";
  }

  const input = record(body.input);
  return body.skipped === false && body.reason === null &&
      input?.trigger === "scheduler" && input.force === false &&
      input.dryRun === false && record(body.computed)
    ? "updated"
    : "unknown";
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

function readKeys(
  env: EnvReader,
): { rpcKey: string; proteinKey: string } | null {
  try {
    const project = new URL(env("SUPABASE_URL") ?? "");
    if (project.href !== `${ORIGIN}/`) return null;
    const keys = record(JSON.parse(env("SUPABASE_SECRET_KEYS") ?? "{}"));
    const rpcKey = keys?.default;
    const proteinKey = keys?.protein_targets_scheduler;
    const secretFormat = /^sb_secret_[A-Za-z0-9_-]+$/;
    if (
      typeof rpcKey !== "string" || !secretFormat.test(rpcKey) ||
      typeof proteinKey !== "string" || !secretFormat.test(proteinKey) ||
      rpcKey === proteinKey
    ) return null;
    return { rpcKey, proteinKey };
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
      throw new Error("MIDAS_PROTEIN_RPC_FAILED");
    }
    const value = await limitedJson(reply);
    if (typeof value !== "boolean") {
      throw new Error("MIDAS_PROTEIN_RPC_FAILED");
    }
    return value;
  };

  const evaluate = async (key: string): Promise<Result> => {
    let status: number | null = null;
    try {
      const reply = await post(
        "/functions/v1/midas-protein-targets",
        key,
        PAYLOAD,
        20000,
      );
      status = reply.status;
      if (status === 200 || status === 400 || status === 500) {
        return {
          state: classifyResponse(status, await limitedJson(reply)),
          status,
        };
      }
      await reply.body?.cancel().catch(() => undefined);
      return { state: classifyResponse(status, null), status };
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
        !await rpc("midas_claim_protein_tick", keys.rpcKey, { p_token: token })
      ) {
        return reply(409);
      }
      const outcome = await evaluate(keys.proteinKey);
      const recorded = await rpc("midas_finish_protein_tick", keys.rpcKey, {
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
