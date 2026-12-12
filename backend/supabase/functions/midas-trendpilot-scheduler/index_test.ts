import { createHandler } from "./index.ts";

const ORIGIN = "https://jlylmservssinsavlkdi.supabase.co";
const CLAIM = "/rest/v1/rpc/midas_claim_trendpilot_tick";
const FINISH = "/rest/v1/rpc/midas_finish_trendpilot_tick";
const UPSTREAM = "/functions/v1/midas-trendpilot";
const TOKEN = "a".repeat(64);
const RPC_KEY = "sb_secret_fixture_rpc";
const TREND_KEY = "sb_secret_fixture_trendpilot";
const KEYS = {
  default: RPC_KEY,
  trendpilot_scheduler: TREND_KEY,
  protein_targets_scheduler: "sb_secret_fixture_protein",
};
const ENV: Record<string, string> = {
  SUPABASE_URL: ORIGIN,
  SUPABASE_SECRET_KEYS: JSON.stringify(KEYS),
};
const WINTER = "2026-12-18T01:00:00Z";
const EMPTY_RESULT = {
  ok: true,
  trigger: "scheduler",
  range: { from: "2026-10-24", to: "2026-12-18" },
  events: [],
  written: [],
};
const PRIVATE_RESULT = {
  ...EMPTY_RESULT,
  events: [{ type: "body", severity: "warning", payload: "fixture-private" }],
  written: [{ type: "body", severity: "warning", id: "fixture-private-id" }],
};

function assertEquals(actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    );
  }
}

const wake = (token = TOKEN, method = "POST") =>
  new Request(`${ORIGIN}/functions/v1/midas-trendpilot-scheduler`, {
    method,
    headers: { authorization: `Bearer ${token}` },
  });

Deno.test("PT-020 only a claimed wake uses the dedicated key at the fixed handler", async () => {
  const calls: unknown[] = [];
  let claimed = false;
  const handler = createHandler((name) => ENV[name], async (url, init) => {
    const request = new Request(url, init);
    const path = new URL(request.url).pathname;
    calls.push({
      url: request.url,
      method: request.method,
      redirect: request.redirect,
      apikey: request.headers.get("apikey"),
      auth: request.headers.get("authorization"),
      body: await request.json(),
    });
    if (path === CLAIM) {
      const first = !claimed;
      claimed = true;
      return Response.json(first);
    }
    if (path === UPSTREAM) return Response.json(PRIVATE_RESULT);
    return Response.json(true);
  }, () => new Date(WINTER));

  const response = await handler(wake());
  assertEquals(response.status, 204);
  assertEquals(response.headers.get("cache-control"), "no-store");
  assertEquals(await response.text(), "");
  const post = (path: string, apikey: string, body: unknown) => ({
    url: `${ORIGIN}${path}`,
    method: "POST",
    redirect: "error",
    apikey,
    auth: null,
    body,
  });
  assertEquals(calls, [
    post(CLAIM, RPC_KEY, { p_token: TOKEN }),
    post(UPSTREAM, TREND_KEY, { trigger: "scheduler" }),
    post(FINISH, RPC_KEY, {
      p_token: TOKEN,
      p_state: "processed_with_events",
      p_http_status: 200,
    }),
  ]);
  assertEquals((await handler(wake())).status, 409);
  assertEquals(calls.length, 4);
});

Deno.test("PT-020 an invalid wake or key map cannot reach the database or handler", async () => {
  let fetchCount = 0;
  const noFetch: typeof fetch = () => {
    fetchCount++;
    return Promise.reject(new Error("unexpected fetch"));
  };
  const handler = createHandler((name) => ENV[name], noFetch);
  assertEquals((await handler(wake("bad token"))).status, 401);
  assertEquals((await handler(wake(TOKEN, "GET"))).status, 405);
  for (
    const overrides of [
      { SUPABASE_URL: "https://localhost" },
      { SUPABASE_SECRET_KEYS: "invalid" },
      {
        SUPABASE_SECRET_KEYS: JSON.stringify({
          default: RPC_KEY,
          protein_targets_scheduler: KEYS.protein_targets_scheduler,
        }),
      },
      {
        SUPABASE_SECRET_KEYS: JSON.stringify({ ...KEYS, default: TREND_KEY }),
      },
    ]
  ) {
    const config: Record<string, string | undefined> = { ...ENV, ...overrides };
    const bad = createHandler((name) => config[name], noFetch);
    assertEquals((await bad(wake())).status, 503);
  }
  assertEquals(fetchCount, 0);
});

async function observeUpstream(
  upstream: () => Response | Promise<Response>,
  state: string,
  status: number | null,
  instant = WINTER,
) {
  let invoked = 0;
  const finished: unknown[] = [];
  const handler = createHandler((name) => ENV[name], async (url, init) => {
    const path = new URL(String(url)).pathname;
    if (path === CLAIM) return Response.json(true);
    if (path === UPSTREAM) {
      invoked++;
      return upstream();
    }
    if (path !== FINISH) throw new Error("unexpected endpoint");
    finished.push(await new Request(url, init).json());
    return Response.json(true);
  }, () => new Date(instant));
  const response = await handler(wake());
  assertEquals(response.status, 204);
  assertEquals(await response.text(), "");
  assertEquals(invoked, 1);
  assertEquals(finished, [{
    p_token: TOKEN,
    p_state: state,
    p_http_status: status,
  }]);
}

Deno.test("PT-020 matches the Vienna date window and treats empty results as processed", async () => {
  await observeUpstream(
    () => Response.json(EMPTY_RESULT),
    "processed_without_events",
    200,
  );
  const summer = {
    ...EMPTY_RESULT,
    range: { from: "2027-05-08", to: "2027-07-02" },
  };
  for (const instant of ["2027-07-02T00:00:00Z", "2027-07-01T22:30:00Z"]) {
    await observeUpstream(
      () => Response.json(summer),
      "processed_without_events",
      200,
      instant,
    );
  }
});

Deno.test("PT-020 distinguishes confirmed pre-write failures from uncertain outcomes", async () => {
  for (
    const [status, error] of [
      [400, "Invalid request"],
      [400, "Invalid range"],
      [401, "Unauthorized"],
      [500, "Server configuration unavailable"],
      [502, "Activity snapshot unavailable"],
    ] as const
  ) {
    await observeUpstream(
      () => Response.json({ ok: false, error }, { status }),
      "error",
      status,
    );
  }
  const cases: Array<[number, unknown]> = [
    [500, { ok: false, error: "Internal server error" }],
    [502, { message: "Bad Gateway" }],
    [504, EMPTY_RESULT],
    [200, { ...EMPTY_RESULT, dry_run: true }],
    [200, { ...EMPTY_RESULT, trigger: "manual" }],
    [200, {
      ...EMPTY_RESULT,
      range: { ...EMPTY_RESULT.range, to: "2026-12-15" },
    }],
    [200, { ...PRIVATE_RESULT, written: [] }],
    [200, { ...PRIVATE_RESULT, written: [null] }],
  ];
  for (const [status, value] of cases) {
    await observeUpstream(
      () => Response.json(value, { status }),
      "unknown",
      status,
    );
  }
  await observeUpstream(
    () => Promise.reject(new Error("fixture-private transport failure")),
    "unknown",
    null,
  );
  await observeUpstream(() => new Response("{invalid"), "unknown", 200);
  await observeUpstream(
    () => new Response("a".repeat(256 * 1024 + 1)),
    "unknown",
    200,
  );
});
