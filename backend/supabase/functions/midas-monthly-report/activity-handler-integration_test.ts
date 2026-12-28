import {
  ACTIVITY_EDGE_PRINCIPAL_SCHEMA,
  type ActivityEdgePrincipal,
} from "../_shared/activity-edge-principal.ts";
import { createActivityConsumerRuntime } from "../_shared/activity-consumer-runtime.ts";
import { createHandler } from "./index.ts";
import { buildActivityReportPayload } from "./activity-report.ts";
import {
  buildAndPersistRangeReport,
  type RangeReportRepository,
  type RangeReportWrite,
} from "./report-lifecycle.ts";

type DataRecord = Record<string, unknown>;

const fixtures = JSON.parse(
  await Deno.readTextFile(
    new URL(
      "../../../../app/modules/vitals-stack/activity/v2/activity-consumer.fixture.json",
      import.meta.url,
    ),
  ),
);
const cases = Object.fromEntries(
  fixtures.cases.map((entry: DataRecord) => [entry.name, entry]),
) as Record<string, DataRecord>;
const productSource = await Deno.readTextFile(
  new URL("./index.ts", import.meta.url),
);

const assert = (condition: boolean, message = "Assertion failed") => {
  if (!condition) throw new Error(message);
};

const assertEquals = (actual: unknown, expected: unknown) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(
      `Expected ${JSON.stringify(expected)}, received ${
        JSON.stringify(actual)
      }`,
    );
  }
};

const clone = <T>(value: T): T => structuredClone(value);

const basePayload = (
  range: { from: string; to: string },
  activitySeries: unknown[],
) => ({
  subtype: "range_report",
  period: { from: range.from, to: range.to },
  report_type: "range_report",
  summary: "Stabiler Bericht",
  text: [
    "**Patient**\n- Name: Test",
    "**Datengrundlage**\n- Blutdruck: 0 Messungen\n- Körper: 0 Messungen\n- Labor: 0 Kontrollen\n- Aktivität: 99 Einträge",
    "**Aktivität**\n- Letzte Aktivität: 01.01.2026\n- Trainings/Woche: 99\n- Gesamtdauer: 99 Min (Durchschnitt: 99 Min/Eintrag)",
    "**Trendpilot**\n- Hinweise gesamt: keine",
  ].join("\n\n"),
  meta: { stable: true, activity: { legacy: true } },
  bp_series: [],
  body_series: [],
  lab_series: [],
  activity_series: activitySeries,
});

const createRepository = () => {
  const calls = { find: 0, insert: 0, update: 0 };
  let lastWrite: RangeReportWrite | null = null;
  const repository: RangeReportRepository = {
    find() {
      calls.find += 1;
      return Promise.resolve([]);
    },
    insert(_userId, write) {
      calls.insert += 1;
      lastWrite = write;
      const period = write.payload.period as { to: string };
      return Promise.resolve({
        id: "00000000-0000-4000-8000-000000000101",
        day: period.to,
        ts: write.ts,
        payload: write.payload,
      });
    },
    update() {
      calls.update += 1;
      return Promise.resolve(null);
    },
  };
  return { repository, calls, lastWrite: () => lastWrite };
};

const runHandlerSeam = async (
  fixture: DataRecord,
  rpcResult?: { data: unknown; error: unknown },
  repository = createRepository(),
) => {
  const range = fixture.range as { from: string; to: string };
  let rpcCalls = 0;
  const principal: ActivityEdgePrincipal = Object.freeze({
    schema_version: ACTIVITY_EDGE_PRINCIPAL_SCHEMA,
    mode: "user",
    owner_id: "00000000-0000-4000-8000-000000000001",
    rpc_client: {
      rpc(functionName, payload) {
        rpcCalls += 1;
        assertEquals(functionName, "activity_consumer_snapshot");
        assertEquals(payload, { p_from: range.from, p_to: range.to });
        return Promise.resolve(
          rpcResult ?? { data: clone(fixture.snapshot), error: null },
        );
      },
    },
  });
  const runtime = createActivityConsumerRuntime({
    today: () => fixtures.today,
  });
  const activitySnapshot = await runtime.loadSnapshot(principal, {
    from: range.from,
    to: range.to,
  });
  const legacyNarrativeInput = activitySnapshot.units.map((unit) => ({
    day: unit.day,
    activity: unit.label,
    duration_min: unit.duration_min,
    note: unit.note,
  }));
  await buildAndPersistRangeReport({
    repository: repository.repository,
    userId: principal.owner_id,
    reportAnchorTs: `${range.to}T12:00:00.000Z`,
    expectedDay: range.to,
    generatedAt: "2026-08-23T12:00:00.000Z",
    buildPayload: () =>
      buildActivityReportPayload(
        basePayload(range, legacyNarrativeInput),
        activitySnapshot,
      ),
  });
  return { rpcCalls, ...repository };
};

Deno.test("T-ACT-R13-04 real verified Monthly handler reads one RLS snapshot before report persistence", async () => {
  const owner = "00000000-0000-4000-8000-000000000013";
  const token = "fixture_header.fixture_payload.fixture_signature";
  const publicKey = "sb_publishable_fixture_public",
    secretKey = "sb_secret_fixture_monthly";
  const origin = "https://midas-fixture.supabase.co";
  const env: Record<string, string> = {
    MIDAS_OWNER_USER_ID: owner,
    SUPABASE_URL: origin,
    SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({ default: publicKey }),
    SUPABASE_SECRET_KEYS: JSON.stringify({ monthly_report_backend: secretKey }),
  };
  const fixture = cases.empty;
  const range = fixture.range as { from: string; to: string };
  const calls: string[] = [];
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (input, init) => {
      const req = new Request(input, init), url = new URL(req.url);
      assertEquals(url.origin, origin);
      calls.push(`${req.method} ${url.pathname}`);
      let result: unknown;
      if (url.pathname === "/auth/v1/user") {
        assertEquals(req.headers.get("apikey"), publicKey);
        assertEquals(req.headers.get("authorization"), `Bearer ${token}`);
        result = {
          id: owner,
          is_anonymous: false,
          aud: "authenticated",
          role: "authenticated",
          app_metadata: {},
          user_metadata: {},
        };
      } else if (url.pathname === "/rest/v1/rpc/read_report_sources") {
        assertEquals(req.headers.get("apikey"), publicKey);
        assertEquals(req.headers.get("authorization"), `Bearer ${token}`);
        const args = await req.json();
        assertEquals(args, { p_from: range.from, p_to: range.to });
        result = {
          period: { from: range.from, to: range.to },
          as_of: new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Vienna" })
            .format(new Date()),
          digest: "1".repeat(64),
          profile: null,
          bp: [],
          body: [],
          labs: [],
          events: [],
          medications: [],
          trends: [],
          activity: fixture.snapshot,
        };
      } else if (url.pathname === "/rest/v1/rpc/replace_range_report") {
        assertEquals(req.headers.get("apikey"), publicKey);
        assertEquals(req.headers.get("authorization"), "Bearer " + token);
        const args = await req.json();
        assertEquals(args.p_payload.activity_series, []);
        assertEquals(args.p_previous, null);
        result = {
          id: "fixture-report",
          day: range.to,
          ts: range.to + "T12:00:00Z",
        };
      } else {
        assertEquals(req.headers.get("apikey"), secretKey);
        assert(!url.pathname.includes("v_events_activity"));
        {
          assertEquals(req.method, "GET");
          assertEquals(url.pathname, "/rest/v1/health_events");
          assertEquals(url.searchParams.get("user_id"), `eq.${owner}`);
          result = req.headers.get("accept")?.includes("object+json")
            ? null
            : [];
        }
      }
      return new Response(JSON.stringify(result), {
        headers: { "Content-Type": "application/json" },
      });
    };
    const response = await createHandler((name) => env[name])(
      new Request(origin, {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, apikey: publicKey },
        body: JSON.stringify({
          report_type: "range_report",
          from: range.from,
          to: range.to,
        }),
      }),
    );
    assertEquals(response.status, 200);
    assertEquals(calls[0], "GET /auth/v1/user");
    const rpc = "POST /rest/v1/rpc/read_report_sources",
      write = "POST /rest/v1/rpc/replace_range_report";
    assertEquals(calls.filter((call) => call === rpc).length, 1);
    assertEquals(calls.filter((call) => call === write).length, 1);
    assert(calls.indexOf(rpc) < calls.indexOf(write));
    const payload = await response.json();
    assertEquals(payload.report.day, range.to);
    assertEquals(
      payload.report.payload.meta.activity.schema_version,
      "midas.activity-consumer.v1",
    );
  } finally {
    globalThis.fetch = original;
  }
});

Deno.test("T-ACT-R13-04 persists exact V1, V2, mixed, and empty projections", async () => {
  for (const name of ["v1_only", "v2_only", "mixed", "empty"]) {
    const fixture = cases[name];
    const result = await runHandlerSeam(fixture);
    const snapshot = fixture.snapshot as DataRecord;
    const summary = snapshot.summary as DataRecord;
    const write = result.lastWrite();
    assertEquals(result.rpcCalls, 1);
    assertEquals(result.calls, { find: 1, insert: 1, update: 0 });
    assert(write !== null);
    assertEquals(write?.payload.activity_series, snapshot.units);
    assertEquals(
      (write?.payload.meta as DataRecord).activity,
      {
        schema_version: "midas.activity-consumer.v1",
        unit_count: summary.unit_count,
        active_day_count: summary.active_day_count,
        active_days_per_week: summary.active_days_per_week,
        total_duration_min: summary.total_duration_min,
        average_duration_min: summary.average_duration_min,
        last_day: summary.last_day,
        mixed_source_day_count:
          (snapshot.quality as DataRecord).mixed_source_day_count,
      },
    );
    assertEquals((write?.payload.meta as DataRecord).stable, true);
  }
});

Deno.test("T-ACT-R13-04 snapshot and projection errors occur before every repository call", async () => {
  for (
    const rpcResult of [
      { data: null, error: { message: "opaque database failure" } },
      { data: { schema_version: "invalid" }, error: null },
    ]
  ) {
    const repository = createRepository();
    let caught: unknown;
    try {
      await runHandlerSeam(cases.mixed, rpcResult, repository);
    } catch (error) {
      caught = error;
    }
    assert(caught instanceof Error);
    assertEquals(
      (caught as Error).message,
      "The activity consumer runtime request failed.",
    );
    assert(!Object.hasOwn(caught as object, "cause"));
    assertEquals(repository.calls, { find: 0, insert: 0, update: 0 });
  }

  const repository = createRepository();
  let caught: unknown;
  try {
    await buildAndPersistRangeReport({
      repository: repository.repository,
      userId: "00000000-0000-4000-8000-000000000001",
      reportAnchorTs: "2026-08-23T12:00:00.000Z",
      expectedDay: "2026-08-23",
      generatedAt: "2026-08-23T12:00:00.000Z",
      buildPayload: () =>
        buildActivityReportPayload(
          {
            ...basePayload(
              cases.mixed.range as { from: string; to: string },
              [],
            ),
            text: "invalid",
          },
          clone(cases.mixed.snapshot),
        ),
    });
  } catch (error) {
    caught = error;
  }
  assert(caught instanceof Error);
  assertEquals(repository.calls, { find: 0, insert: 0, update: 0 });
});

Deno.test("T-ACT-R13-04 keeps stored reports outside normal explicit lifecycle untouched", () => {
  assert(!/\.(update|upsert|insert)\(/.test(productSource));
  assertEquals(productSource.match(/rpc\("replace_range_report"/g)?.length, 1);
  assert(!/delete\(|delete\s+from|migration/i.test(productSource));
});
