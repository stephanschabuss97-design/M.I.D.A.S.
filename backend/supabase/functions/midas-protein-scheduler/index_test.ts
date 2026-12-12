import { classifyResponse, createHandler } from "./index.ts";

function assertEquals(actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    );
  }
}

const ORIGIN = "https://jlylmservssinsavlkdi.supabase.co";
const TOKEN = "a".repeat(64);
const RPC_KEY = "sb_secret_fixture_rpc";
const PROTEIN_KEY = "sb_secret_fixture_protein";
const keys = { default: RPC_KEY, protein_targets_scheduler: PROTEIN_KEY };
const environment: Record<string, string> = {
  SUPABASE_URL: ORIGIN,
  SUPABASE_SECRET_KEYS: JSON.stringify(keys),
};
const wake = (token = TOKEN, method = "POST") =>
  new Request(`${ORIGIN}/functions/v1/midas-protein-scheduler`, {
    method,
    headers: { authorization: `Bearer ${token}` },
  });

const updated = {
  ok: true,
  skipped: false,
  reason: null,
  dry_run: false,
  input: { trigger: "scheduler", force: false, dryRun: false },
  computed: { fixture: "never recorded" },
};

Deno.test("EX02 maps only the existing protein response contract", () => {
  const skipped = { ok: true, skipped: true, dry_run: false };
  const cases: Array<[number, unknown, string]> = [
    [200, updated, "updated"],
    [200, { ...skipped, reason: "cooldown_unchanged" }, "unchanged"],
    [
      200,
      { ...skipped, reason: "doctor_factor_missing" },
      "inputs_unavailable",
    ],
    [200, { ...skipped, reason: "ckd_stage_missing" }, "inputs_unavailable"],
    [200, { ...skipped, reason: "unrecognised" }, "unknown"],
    [200, { ...updated, dry_run: true }, "unknown"],
    [200, { ...updated, input: { ...updated.input, force: true } }, "unknown"],
    [200, { ...updated, computed: null }, "unknown"],
    [200, null, "unknown"],
    [
      400,
      { error: "Invalid request", reason: "weight_unavailable" },
      "inputs_unavailable",
    ],
    [400, { error: "Invalid request" }, "error"],
    [401, null, "error"],
    [
      500,
      { error: "Internal server error", reason: "profile_unavailable" },
      "inputs_unavailable",
    ],
    [
      500,
      { error: "Internal server error", reason: "birth_date_unavailable" },
      "inputs_unavailable",
    ],
    [500, { error: "Server configuration unavailable" }, "error"],
    [500, { error: "Internal server error" }, "unknown"],
    [504, updated, "unknown"],
  ];
  for (const [status, response, expected] of cases) {
    assertEquals(classifyResponse(status, response), expected);
  }
});

Deno.test("EX02 uses the protein key only for the fixed, non-forced call after claim", async () => {
  const calls: Array<{
    path: string;
    method: string;
    redirect: RequestRedirect;
    key: string | null;
    auth: string | null;
    body: unknown;
  }> = [];
  let claimed = false;
  const handler = createHandler(
    (name) => environment[name],
    async (url, init) => {
      const request = new Request(url, init);
      const path = new URL(request.url).pathname;
      calls.push({
        path,
        method: request.method,
        redirect: request.redirect,
        key: request.headers.get("apikey"),
        auth: request.headers.get("authorization"),
        body: await request.json(),
      });
      if (path.endsWith("midas_claim_protein_tick")) {
        const first = !claimed;
        claimed = true;
        return Response.json(first);
      }
      if (path.endsWith("midas-protein-targets")) return Response.json(updated);
      return Response.json(true);
    },
  );
  const response = await handler(wake());
  assertEquals(response.status, 204);
  assertEquals(await response.text(), "");
  const transport = (path: string, key: string, body: unknown) => ({
    path,
    method: "POST",
    redirect: "error",
    key,
    auth: null,
    body,
  });
  assertEquals(calls, [
    transport("/rest/v1/rpc/midas_claim_protein_tick", RPC_KEY, {
      p_token: TOKEN,
    }),
    transport("/functions/v1/midas-protein-targets", PROTEIN_KEY, {
      trigger: "scheduler",
    }),
    transport("/rest/v1/rpc/midas_finish_protein_tick", RPC_KEY, {
      p_token: TOKEN,
      p_state: "updated",
      p_http_status: 200,
    }),
  ]);
  assertEquals((await handler(wake())).status, 409);
  assertEquals(calls.length, 4);
});

Deno.test("EX02 rejects ambiguous or missing target and key configuration before a network call", async () => {
  let fetchCount = 0;
  const noFetch: typeof fetch = () => {
    fetchCount++;
    return Promise.reject(new Error("unexpected fetch"));
  };
  const handler = createHandler((name) => environment[name], noFetch);
  assertEquals((await handler(wake("bad token"))).status, 401);
  assertEquals((await handler(wake(TOKEN, "GET"))).status, 405);
  for (
    const overrides of [
      { SUPABASE_URL: "https://localhost" },
      { SUPABASE_SECRET_KEYS: JSON.stringify({ default: RPC_KEY }) },
      {
        SUPABASE_SECRET_KEYS: JSON.stringify({
          ...keys,
          default: PROTEIN_KEY,
        }),
      },
    ]
  ) {
    const config: Record<string, string | undefined> = {
      ...environment,
      ...overrides,
    };
    const bad = createHandler((name) => config[name], noFetch);
    assertEquals((await bad(wake())).status, 503);
  }
  assertEquals(fetchCount, 0);
});

Deno.test("EX02 records an ambiguous upstream exactly once and publishes no response body", async () => {
  for (
    const [upstream, status] of [
      [() => Promise.reject(new Error("synthetic transport failure")), null],
      [() => new Response("{invalid"), 200],
      [() => new Response("a".repeat(65537)), 200],
    ] as const
  ) {
    let handled = 0;
    const finished: unknown[] = [];
    const handler = createHandler(
      (name) => environment[name],
      (url, init) => {
        const path = new URL(String(url)).pathname;
        if (path.endsWith("midas_claim_protein_tick")) {
          return Promise.resolve(Response.json(true));
        }
        if (path.endsWith("midas-protein-targets")) {
          handled++;
          return Promise.resolve(upstream());
        }
        finished.push(JSON.parse(String(init?.body)));
        return Promise.resolve(Response.json(false));
      },
    );
    const result = await handler(wake());
    assertEquals(result.status, 503);
    assertEquals(await result.text(), "");
    assertEquals(handled, 1);
    assertEquals(finished, [{
      p_token: TOKEN,
      p_state: "unknown",
      p_http_status: status,
    }]);
  }
});
