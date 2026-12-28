import { buildReport } from "./index.ts";
import { aggregateActivityUnits } from "./activity-consumer.ts";
import { readSources } from "./report-sources.ts";
const period = { from: "2026-01-01", to: "2026-01-01" };
const base = {
  period,
  as_of: period.to,
  digest: "a".repeat(64),
  profile: null,
  activity: aggregateActivityUnits(
    [],
    { ...period, inclusive_days: 1 },
    period.to,
  ),
  events: [],
  bp: [],
  body: [],
  labs: [],
  medications: [],
  trends: [],
};
function build(changes: Record<string, unknown>) {
  return buildReport(
    readSources({ ...base, ...changes }, period, period.to),
    "00000000-0000-4000-8000-000000000001",
  );
}
const event = {
  title: "<b> **Test** & Ü",
  date_from: "2025-12-29",
  date_to: null,
  relevance: 5,
};
Deno.test("HCR-053 literal events, compact activity and no spurious zero change", () => {
  const report = build({
    events: [event],
    body: [{ day: period.to, kg: null, cm: 89 }],
    labs: [{
      day: period.to,
      egfr: 43,
      creatinine: 1.6,
      ckd_stage: "G3b",
      hba1c: null,
      ldl: null,
      potassium: null,
    }],
  });
  if (
    !JSON.stringify(report.meta.document).includes(event.title) ||
    report.text.includes("Nierenfunktion reduziert") ||
    !report.text.includes("ml/min/1,73 m²") ||
    !report.text.includes("kein Vergleich möglich") ||
    report.meta.activity.unit_count !== 0
  ) throw Error("Projection drift");
});
Deno.test("HCR-010/053 invalid or incomplete inputs are not empty reports", () => {
  for (
    const bad of [
      { events: null },
      { events: [{ ...event, relevance: 3 }] },
      { events: [{ ...event, date_to: "2025-12-31" }] },
      { events: [{ ...event, title: "x\ny" }] },
      { medications: [{ name: "A" }] },
      { activity: null },
      { bp: [{ day: period.to, sys: 121, dia: null, ctx: "Abend" }] },
      { labs: [{}] },
      { digest: "" },
      { as_of: "2026-01-02" },
    ]
  ) {
    let rejected = false;
    try {
      build(bad);
    } catch {
      rejected = true;
    }
    if (!rejected) throw Error("Invalid input accepted");
  }
  if (
    !build({}).text.includes("Keine für den Bericht ausgewählten Ereignisse")
  ) throw Error("Missing empty state");
});
