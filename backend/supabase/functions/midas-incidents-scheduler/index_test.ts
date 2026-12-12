import { createHandler as createIncident } from "../midas-incident-push/index.ts";
import { classifyResponse, createHandler } from "./index.ts";

const ORIGIN = "https://jlylmservssinsavlkdi.supabase.co";
const KEY = "sb_secret_fixture_incidents";
const GRANT = "a".repeat(64);
const OWNER = "00000000-0000-4000-8000-000000000013";
const BODY = { trigger: "scheduler", mode: "incidents", window: "all" };
const env: Record<string, string> = {
  SUPABASE_URL: ORIGIN,
  SUPABASE_SECRET_KEYS: JSON.stringify({ incidents_push_scheduler: KEY }),
  SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({
    default: "sb_publishable_fixture",
  }),
  MIDAS_OWNER_USER_ID: OWNER,
  INCIDENTS_USER_ID: OWNER,
  VAPID_PUBLIC_KEY: "synthetic_public",
  VAPID_PRIVATE_KEY: "synthetic_private",
};

function equal(actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    );
  }
}

function wake(token = GRANT, method = "POST") {
  return new Request(`${ORIGIN}/functions/v1/midas-incidents-scheduler`, {
    method,
    headers: { authorization: `Bearer ${token}` },
  });
}

function responseFor(result: Record<string, unknown>) {
  return {
    ok: true,
    ...BODY,
    dryRun: false,
    evaluatedAtLocal: { timeZone: "Europe/Vienna" },
    results: [result],
  };
}

Deno.test("EX01-T02 allows only a claimed tick, fixed POST requests and the named project key", async () => {
  const steps: string[] = [];
  let grantAvailable = true;
  const send: typeof fetch = async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    equal(url.origin, ORIGIN);
    equal(request.method, "POST");
    equal(init?.redirect, "error");
    equal(request.headers.get("apikey"), KEY);
    equal(request.headers.get("authorization"), null);
    const body = await request.json();
    steps.push(url.pathname);
    switch (url.pathname) {
      case "/rest/v1/rpc/midas_claim_incidents_tick": {
        equal(body, { p_token: GRANT });
        const claimed = grantAvailable;
        grantAvailable = false;
        return Response.json(claimed);
      }
      case "/functions/v1/midas-incident-push":
        equal(body, BODY);
        return Response.json(responseFor({ status: "no-incidents" }));
      case "/rest/v1/rpc/midas_finish_incidents_tick":
        equal(body, { p_token: GRANT, p_state: "idle", p_http_status: 200 });
        return Response.json(true);
      default:
        throw new Error("Unexpected destination");
    }
  };
  const handler = createHandler((name) => env[name], send);
  equal((await handler(wake("bad"))).status, 401);
  equal((await handler(wake(GRANT, "GET"))).status, 405);
  const foreign = createHandler(
    (name) => name === "SUPABASE_URL" ? "https://other.invalid" : env[name],
    send,
  );
  equal((await foreign(wake())).status, 503);
  equal(steps, []);
  const success = await handler(wake());
  equal(success.status, 204);
  equal(await success.text(), "");
  equal((await handler(wake())).status, 409);
  equal(steps, [
    "/rest/v1/rpc/midas_claim_incidents_tick",
    "/functions/v1/midas-incident-push",
    "/rest/v1/rpc/midas_finish_incidents_tick",
    "/rest/v1/rpc/midas_claim_incidents_tick",
  ]);
});

Deno.test("EX01-T02 an ambiguous outbound request records unknown, including if its finish cannot be verified", async () => {
  for (const recorded of [true, false]) {
    let attempts = 0;
    let finish: unknown;
    const handler = createHandler((name) => env[name], async (input, init) => {
      const request = new Request(input, init);
      if (request.url.endsWith("/midas_claim_incidents_tick")) {
        return Response.json(true);
      }
      if (request.url.endsWith("/midas_finish_incidents_tick")) {
        finish = await request.json();
        return Response.json(recorded);
      }
      attempts++;
      equal(init?.redirect, "error");
      equal(init?.signal instanceof AbortSignal, true);
      throw new DOMException("fixture timeout", "TimeoutError");
    });
    equal((await handler(wake())).status, recorded ? 204 : 503);
    equal(attempts, 1);
    equal(finish, { p_token: GRANT, p_state: "unknown", p_http_status: null });
  }
});

Deno.test("EX01-T01 + T03 relay reaches the real Incident handler for an evening medication and BP fixture", async () => {
  const originalFetch = globalThis.fetch;
  const RealDate = globalThis.Date;
  const tick = RealDate.parse("2026-01-15T19:00:00Z");
  class FixtureDate extends RealDate {
    constructor(value?: string | number | Date) {
      super(value ?? tick);
    }
    static override now() {
      return tick;
    }
  }
  globalThis.Date = FixtureDate as DateConstructor;
  try {
    for (const partial of [false, true]) {
      const attempts: string[] = [];
      const accepted: string[] = [];
      const deliveries: unknown[] = [];
      const sub = (id: string) => ({
        id,
        endpoint: `https://${id}.fixture.invalid`,
        p256dh: "fixture-public",
        auth: "fixture-auth",
      });
      const rows: Record<string, unknown[]> = {
        push_subscriptions: partial
          ? [sub("working"), sub("rejected")]
          : [sub("working")],
        push_notification_deliveries: [],
        health_medications: [{ id: "fixture-med" }],
        health_medication_schedule_slots: [{
          id: "fixture-slot",
          med_id: "fixture-med",
          slot_type: "evening",
          start_date: "2026-01-01",
        }],
        health_medication_slot_events: [],
        v_events_bp: [{ ctx: "M" }],
      };
      globalThis.fetch = async (input, init) => {
        const request = new Request(input, init);
        const url = new URL(request.url);
        equal(url.origin, ORIGIN);
        const table = url.pathname.split("/").at(-1) ?? "";
        if (request.method === "GET" && Object.hasOwn(rows, table)) {
          equal(url.searchParams.get("user_id"), `eq.${OWNER}`);
          return Response.json(rows[table]);
        }
        if (request.method === "PATCH" && table === "push_subscriptions") {
          return new Response(null, { status: 204 });
        }
        if (
          request.method === "POST" && table === "push_notification_deliveries"
        ) {
          deliveries.push((await request.json()).type);
          return new Response(null, { status: 201 });
        }
        throw new Error("Unexpected data request");
      };
      const incident = createIncident((name) => env[name], {
        setVapidDetails() {},
        sendNotification(sub: { endpoint: string }, json: string) {
          const payload = JSON.parse(json);
          const type = `${payload.data.type}/${payload.data.severity}`;
          attempts.push(type);
          if (sub.endpoint.includes("rejected")) {
            throw Object.assign(new Error("synthetic rejection"), {
              statusCode: 503,
            });
          }
          accepted.push(type);
          return Promise.resolve();
        },
      } as NonNullable<Parameters<typeof createIncident>[1]>);
      let finish: unknown;
      const relay = createHandler((name) => env[name], async (input, init) => {
        const request = new Request(input, init);
        if (request.url.endsWith("/midas_claim_incidents_tick")) {
          return Response.json(true);
        }
        if (request.url.endsWith("/midas_finish_incidents_tick")) {
          finish = await request.json();
          return Response.json(true);
        }
        return incident(request);
      });
      equal((await relay(wake())).status, 204);
      equal(finish, {
        p_token: GRANT,
        p_state: partial ? "partial" : "accepted",
        p_http_status: 200,
      });
      equal(accepted, ["medication_evening/reminder", "bp_evening/incident"]);
      equal(attempts.length, partial ? 4 : 2);
      equal(deliveries, ["medication_evening", "bp_evening"]);
    }
  } finally {
    globalThis.fetch = originalFetch;
    globalThis.Date = RealDate;
  }
});

Deno.test("EX01-T03 classifies no subscription, rejection and inconsistent transport/health outcomes", () => {
  equal(
    classifyResponse(responseFor({ status: "no-subscriptions" })),
    "no_subscriptions",
  );
  equal(
    classifyResponse(
      responseFor({
        status: "push-failed",
        sent: [],
        failed: [{ error: "status=410" }],
      }),
    ),
    "error",
  );
  equal(
    classifyResponse(
      responseFor({
        status: "push-failed",
        sent: [],
        failed: [{ error: "socket closed" }],
      }),
    ),
    "unknown",
  );
  equal(
    classifyResponse(responseFor({
      status: "sent",
      failed: [{ error: "status=410" }],
      sent: [{
        deliveredSubscriptions: 2,
        acceptedSubscriptions: [{}],
        failedSubscriptions: [{}],
      }],
    })),
    "unknown",
  );
});
