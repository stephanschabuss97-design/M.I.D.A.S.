import {
  authenticateEdgeUser,
  EdgeAuthError,
  type EdgeEnvReader,
  readEdgeEnv,
} from "../_shared/edge-auth.ts";
import { readServerSecretKey, readServerUrl } from "../_shared/edge-auth.ts";
import "jsr:@supabase/functions-js@2/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import {
  getIsoDayInTimeZone,
  readRangeReportRequest,
  REPORT_TIME_ZONE as REPORT_TZ,
  RequestContractError,
  resolvePublicRequestErrorMessage,
  resolveRequestErrorStatus,
} from "./request-contract.ts";
import {
  buildAndPersistRangeReport,
  RangeReportRepository,
  RangeReportRow,
  RangeReportWrite,
} from "./report-lifecycle.ts";
import { buildActivityReportPayload } from "./activity-report.ts";
import {
  labels,
  type Pressure as BpEntry,
  readSources,
  slots,
} from "./report-sources.ts";

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};

const corsHeaders: HeadersInit = {
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, prefer",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const responseJson = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const responseOk = () => new Response("ok", { headers: corsHeaders });

const toISODate = (d: Date) => d.toISOString().slice(0, 10);
const shiftIsoDate = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  d.setUTCDate(d.getUTCDate() + days);
  return toISODate(d);
};

const formatDateDE = (iso: string | null) => {
  if (!iso) return "-";
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("de-AT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: REPORT_TZ,
  });
};

const ESC_BP_BANDS = [
  { key: "grad3", label: "Grad III", color: "#991b1b", sys: 180, dia: 110 },
  { key: "grad2", label: "Grad II", color: "#b91c1c", sys: 160, dia: 100 },
  { key: "grad1", label: "Grad I", color: "#f59e0b", sys: 140, dia: 90 },
  {
    key: "high-normal",
    label: "Hoch-normal",
    color: "#facc15",
    sys: 130,
    dia: 85,
  },
  { key: "normal", label: "Normal", color: "#10b981", sys: 120, dia: 80 },
  { key: "optimal", label: "Optimal", color: "#10b981", sys: 120, dia: 80 },
];

const classifyEscBp = (sys: number | null, dia: number | null) => {
  if (!Number.isFinite(sys ?? NaN) || !Number.isFinite(dia ?? NaN)) return null;
  for (const band of ESC_BP_BANDS) {
    if (band.key === "optimal") continue;
    if ((sys ?? 0) >= band.sys || (dia ?? 0) >= band.dia) return band;
  }
  if ((sys ?? 0) < 120 && (dia ?? 0) < 80) {
    return ESC_BP_BANDS.find((b) => b.key === "optimal") || null;
  }
  return null;
};

const classifyMapValue = (mapVal: number | null) => {
  const v = Number(mapVal);
  if (!Number.isFinite(v)) return null;
  if (v < 60) return { color: "#dc2626", label: "MAP < 60 mmHg (kritisch)" };
  if (v < 65) {
    return { color: "#f97316", label: "MAP 60-64 mmHg (grenzwertig)" };
  }
  if (v <= 100) return { color: "#22c55e", label: "MAP 65-100 mmHg (normal)" };
  if (v <= 110) return { color: "#eab308", label: "MAP 101-110 mmHg (hoch)" };
  return { color: "#dc2626", label: "MAP > 110 mmHg (kritisch)" };
};

const classifyPulsePressure = (pp: number | null) => {
  const v = Number(pp);
  if (!Number.isFinite(v)) return null;
  if (v <= 29) {
    return { color: "#dc2626", label: "Pulsdruck <= 29 mmHg (sehr niedrig)" };
  }
  if (v <= 50) {
    return { color: "#22c55e", label: "Pulsdruck 30-50 mmHg (normal)" };
  }
  if (v <= 60) {
    return { color: "#eab308", label: "Pulsdruck 51-60 mmHg (grenzwertig)" };
  }
  if (v <= 70) {
    return { color: "#f97316", label: "Pulsdruck 61-70 mmHg (hoch)" };
  }
  return { color: "#dc2626", label: "Pulsdruck >= 71 mmHg (kritisch)" };
};

const classifyBmi = (v: number | null) => {
  if (v == null) return { color: "#9aa3af", label: "unbekannt" };
  if (v < 18.5) return { color: "#60a5fa", label: "untergew." };
  if (v < 25) return { color: "#10b981", label: "normal" };
  if (v < 30) return { color: "#f59e0b", label: "übergew." };
  return { color: "#ef4444", label: "adipös" };
};

const classifyWhtr = (v: number | null) => {
  if (v == null) return { color: "#9aa3af", label: "unbekannt" };
  if (v < 0.5) return { color: "#10b981", label: "ok" };
  if (v <= 0.6) return { color: "#f59e0b", label: "erhöht" };
  return { color: "#ef4444", label: "hoch" };
};

const calcAgeYears = (birthDateIso: string, refDateIso: string) => {
  const birth = new Date(`${birthDateIso}T00:00:00Z`);
  const ref = new Date(`${refDateIso}T00:00:00Z`);
  if (Number.isNaN(birth.getTime()) || Number.isNaN(ref.getTime())) return null;
  let age = ref.getUTCFullYear() - birth.getUTCFullYear();
  const m = ref.getUTCMonth() - birth.getUTCMonth();
  if (m < 0 || (m === 0 && ref.getUTCDate() < birth.getUTCDate())) age -= 1;
  return age;
};

const toNumber = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

const round = (value: number | null, digits = 1) => {
  if (value === null) return null;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

const average = (values: number[]) =>
  values.length ? values.reduce((s, v) => s + v, 0) / values.length : null;

const formatNumberDE = (value: number | null, digits = 1) => {
  if (value === null || !Number.isFinite(value)) return "?";
  if (!digits) return String(Math.round(value));
  return value.toFixed(digits).replace(".", ",");
};

const formatDelta = (value: number | null, unit = "", digits = 1) => {
  if (value === null) return "n. beurteilbar";
  const r = round(value, digits);
  if (r === null) return "n. beurteilbar";
  const sign = r > 0 ? "+" : "";
  return `${sign}${formatNumberDE(r, digits)}${unit}`;
};
const describeMorningEvening = (entries: BpEntry[]) => {
  const c = entries.reduce(
    (a, e) => {
      const ctx = (e.ctx || "").toLowerCase();
      if (ctx.startsWith("m")) a.m++;
      else if (ctx.startsWith("a")) a.a++;
      else a.o++;
      return a;
    },
    { m: 0, a: 0, o: 0 },
  );

  const parts: string[] = [];
  if (c.m) parts.push(`${c.m} morgens`);
  if (c.a) parts.push(`${c.a} abends`);
  if (c.o) parts.push(`${c.o} ohne Kontext`);
  return parts.join(", ");
};

const analyzeBpSeries = (entries: BpEntry[]) => {
  const validEntries = entries.filter(
    (e) => toNumber(e.sys) !== null && toNumber(e.dia) !== null,
  );
  const sys = validEntries
    .map((e) => toNumber(e.sys))
    .filter((v): v is number => v !== null);

  const dia = validEntries
    .map((e) => toNumber(e.dia))
    .filter((v): v is number => v !== null);

  const avgSys = average(sys);
  const avgDia = average(dia);

  const minSys = sys.length ? Math.min(...sys) : null;
  const maxSys = sys.length ? Math.max(...sys) : null;
  const minDia = dia.length ? Math.min(...dia) : null;
  const maxDia = dia.length ? Math.max(...dia) : null;

  const validCount = validEntries.length;
  const hypertensive = validEntries.filter(
    (e) => (toNumber(e.sys) ?? 0) >= 135 || (toNumber(e.dia) ?? 0) >= 85,
  ).length;

  const pp = validEntries
    .map((e) => {
      const s = toNumber(e.sys);
      const d = toNumber(e.dia);
      return s !== null && d !== null ? s - d : null;
    })
    .filter((v): v is number => v !== null);

  const avgPP = average(pp);

  const warn = !validCount || avgSys === null || avgDia === null
    ? null
    : avgSys >= 135 ||
        avgDia >= 85 ||
        hypertensive >= Math.max(1, Math.ceil(validCount * 0.25))
    ? "Blutdruck auffällig"
    : null;

  return {
    avgSys: round(avgSys, 1),
    avgDia: round(avgDia, 1),
    minSys,
    maxSys,
    minDia,
    maxDia,
    hypertensiveEntries: hypertensive,
    avgPulsePressure: round(avgPP, 1),
    warning: warn,
  };
};

type BodyEntry = ReturnType<typeof readSources>["body"][number];
const analyzeBodySeries = (entries: BodyEntry[]) => {
  if (!entries.length) {
    return {
      firstWeight: null,
      lastWeight: null,
      weightDelta: null,
      waistDelta: null,
      avgWeight: null,
      minWeight: null,
      maxWeight: null,
    };
  }

  const weights = entries
    .map((e) => toNumber(e.kg))
    .filter((v): v is number => v !== null);

  const waists = entries
    .map((e) => toNumber(e.cm))
    .filter((v): v is number => v !== null);

  const firstW = weights.length ? weights[0] : null;
  const lastW = weights.length ? weights[weights.length - 1] : null;
  const dW = weights.length > 1 && firstW !== null && lastW !== null
    ? lastW - firstW
    : null;

  const firstC = waists.length ? waists[0] : null;
  const lastC = waists.length ? waists[waists.length - 1] : null;
  const dC = waists.length > 1 && firstC !== null && lastC !== null
    ? lastC - firstC
    : null;

  const minW = weights.length ? Math.min(...weights) : null;
  const maxW = weights.length ? Math.max(...weights) : null;
  const avgW = average(weights);

  return {
    firstWeight: round(firstW, 1),
    lastWeight: round(lastW, 1),
    weightDelta: round(dW, 1),
    waistDelta: round(dC, 1),
    avgWeight: round(avgW, 1),
    minWeight: minW,
    maxWeight: maxW,
  };
};
export function buildReport(
  input: ReturnType<typeof readSources>,
  request: string,
) {
  const {
    period: range,
    profile,
    body: bodySeries,
    labs: labSeries,
    activity,
    events,
    trends,
    as_of,
    digest,
  } = input;
  const since = (d: string) => input.bp.filter((row) => row.day >= d);
  const bpSeries = since(range.from);
  const bp = analyzeBpSeries(bpSeries);
  const body = analyzeBodySeries(bodySeries);
  const bp30From = shiftIsoDate(range.to, -29);
  const bp180From = shiftIsoDate(range.to, -179);

  const buildBpMeta = (
    stats: ReturnType<typeof analyzeBpSeries>,
    from: string,
    to: string,
  ) => {
    const mapVal = stats.avgSys !== null && stats.avgDia !== null
      ? round((stats.avgSys + 2 * stats.avgDia) / 3, 0)
      : null;
    const esc = classifyEscBp(stats.avgSys, stats.avgDia);
    const mapClass = mapVal === null ? null : classifyMapValue(mapVal);
    const pulseClass = stats.avgPulsePressure === null
      ? null
      : classifyPulsePressure(stats.avgPulsePressure);
    return {
      from,
      to,
      avg_sys: stats.avgSys,
      avg_dia: stats.avgDia,
      min_sys: stats.minSys,
      max_sys: stats.maxSys,
      min_dia: stats.minDia,
      max_dia: stats.maxDia,
      map_avg: mapVal,
      pulse_avg: stats.avgPulsePressure,
      esc_class: esc,
      map_class: mapClass,
      pulse_class: pulseClass,
    };
  };

  const bodyRangeMeta = (() => {
    const weightEntries = bodySeries.filter((entry) =>
      toNumber(entry.kg) !== null
    );
    const waistEntries = bodySeries.filter((entry) =>
      toNumber(entry.cm) !== null
    );

    const firstWeightEntry = weightEntries[0] || null;
    const lastWeightEntry = weightEntries.length
      ? weightEntries[weightEntries.length - 1]
      : null;
    const firstWeight = firstWeightEntry ? toNumber(firstWeightEntry.kg) : null;
    const lastWeight = lastWeightEntry ? toNumber(lastWeightEntry.kg) : null;
    const weightDelta =
      weightEntries.length > 1 && firstWeight !== null && lastWeight !== null
        ? lastWeight - firstWeight
        : null;

    const firstWaistEntry = waistEntries[0] || null;
    const lastWaistEntry = waistEntries.length
      ? waistEntries[waistEntries.length - 1]
      : null;
    const firstWaist = firstWaistEntry ? toNumber(firstWaistEntry.cm) : null;
    const lastWaist = lastWaistEntry ? toNumber(lastWaistEntry.cm) : null;
    const waistDelta =
      waistEntries.length > 1 && firstWaist !== null && lastWaist !== null
        ? lastWaist - firstWaist
        : null;

    const heightCm = profile?.height_cm ?? null;
    const lastBmi = lastWeight !== null && heightCm
      ? lastWeight / Math.pow(heightCm / 100, 2)
      : null;
    const firstBmi = firstWeight !== null && heightCm
      ? firstWeight / Math.pow(heightCm / 100, 2)
      : null;
    const bmiDelta =
      weightDelta !== null && lastBmi !== null && firstBmi !== null
        ? lastBmi - firstBmi
        : null;

    const lastWhtr = lastWaist !== null && heightCm
      ? lastWaist / heightCm
      : null;
    const firstWhtr = firstWaist !== null && heightCm
      ? firstWaist / heightCm
      : null;
    const whtrDelta =
      waistDelta !== null && lastWhtr !== null && firstWhtr !== null
        ? lastWhtr - firstWhtr
        : null;

    return {
      first_weight: firstWeight,
      last_weight: lastWeight,
      weight_delta: weightDelta,
      first_weight_day: firstWeightEntry?.day || null,
      last_weight_day: lastWeightEntry?.day || null,
      first_waist: firstWaist,
      last_waist: lastWaist,
      waist_delta: waistDelta,
      first_waist_day: firstWaistEntry?.day || null,
      last_waist_day: lastWaistEntry?.day || null,
      bmi_last: lastBmi,
      bmi_delta: bmiDelta,
      bmi_class: classifyBmi(lastBmi),
      whtr_last: lastWhtr,
      whtr_delta: whtrDelta,
      whtr_class: classifyWhtr(lastWhtr),
    };
  })();

  const windowFor = (from: string, label: string) => {
    const rows = since(from);
    const stats = analyzeBpSeries(rows);
    return {
      ...buildBpMeta(stats, from, range.to),
      label,
      count: rows.length,
      days: new Set(rows.map((r) => r.day)).size,
      contexts: describeMorningEvening(rows),
    };
  };
  const days = (Date.parse(range.to) - Date.parse(range.from)) / 86400000 + 1;
  const selected = windowFor(
    range.from,
    "Bericht · " + days + (days === 1 ? " Tag" : " Tage"),
  );
  const short = windowFor(bp30From, "30 Tage"),
    long = windowFor(bp180From, "180 Tage");
  const windows = [
    selected,
    ...[short, long].filter((w) => w.from !== range.from),
  ];
  const patient = profile
    ? [
      profile.full_name || "Name nicht hinterlegt",
      ...(profile.birth_date
        ? [
          "geb. " + formatDateDE(profile.birth_date),
          ...(profile.birth_date <= range.to
            ? [
              calcAgeYears(profile.birth_date, range.to) +
              " Jahre bei Berichtsende",
            ]
            : []),
        ]
        : []),
      ...(profile.height_cm ? [profile.height_cm + " cm"] : []),
      ...(profile.is_smoker === null
        ? []
        : [profile.is_smoker ? "Raucher" : "Nichtraucher"]),
    ]
    : ["Keine Profildaten vorhanden."];
  const medications = input.medications.map((m) => [
    [m.name, m.strength].filter(Boolean).join(" · "),
    [
      ...(m.slots.length
        ? m.slots.map((s) => slots[s.slot_type] + " " + s.qty)
        : ["Einnahmeplan nicht hinterlegt"]),
      ...(m.with_meal ? ["mit Mahlzeit"] : []),
    ].join(" · "),
  ]);
  const trendRows = trends.map(
    (t) => [
      labels[t.type],
      t.severity === "critical" ? "kritisch" : "Warnung",
      formatDateDE(t.window_from) + " – " + formatDateDE(t.window_to),
    ],
  );
  const eventRows = events.map(
    (e) => [
      e.date_to
        ? formatDateDE(e.date_from) + " – " + formatDateDE(e.date_to)
        : "Seit " + formatDateDE(e.date_from) + " · bei Erstellung andauernd",
      e.title,
    ],
  );
  const latest = labSeries.at(-1), previous = labSeries.at(-2);
  const fields = [
    ["egfr", "eGFR", "ml/min/1,73 m²"],
    ["creatinine", "Kreatinin", "mg/dl"],
    ["potassium", "Kalium", "mmol/l"],
    ["ldl", "LDL", "mg/dl"],
    ["hba1c", "HbA1c", "%"],
  ] as const;
  const checks = labSeries.slice(-2);
  const labRows = fields.filter(([key]) => checks.some((l) => l[key] !== null))
    .map((
      [key, title, unit],
    ) => [
      title,
      unit,
      ...checks.map((l) =>
        l[key] === null ? "–" : String(l[key]).replace(".", ",")
      ),
    ]);
  const b = bodyRangeMeta;
  const bodyRows: string[][] = [];
  function measure(
    label: string,
    unit: string,
    first: number | null,
    last: number | null,
    start: string | null,
    end: string | null,
    delta: number | null,
    other: string,
    value: number | null,
    difference: number | null,
    precision: number,
    otherUnit: string,
  ) {
    if (last === null || !end) return;
    const span = delta === null
      ? formatDateDE(end) + " · nur eine Messung, kein Vergleich möglich"
      : formatDateDE(start) + " – " + formatDateDE(end);
    bodyRows.push([
      label,
      (delta === null ? "" : formatNumberDE(first) + " → ") +
      formatNumberDE(last) + unit +
      (delta === null ? "" : " (" + formatDelta(delta, unit) + ")"),
      span,
      value === null
        ? ""
        : other + " " + formatNumberDE(value, precision) + otherUnit +
          (difference === null
            ? ""
            : " (" + formatDelta(difference, otherUnit, precision) + ")"),
    ]);
  }
  measure(
    "Gewicht",
    " kg",
    b.first_weight,
    b.last_weight,
    b.first_weight_day,
    b.last_weight_day,
    b.weight_delta,
    "BMI",
    b.bmi_last,
    b.bmi_delta,
    1,
    " kg/m²",
  );
  measure(
    "Bauchumfang",
    " cm",
    b.first_waist,
    b.last_waist,
    b.first_waist_day,
    b.last_waist_day,
    b.waist_delta,
    "Taille zu Größe (WHtR)",
    b.whtr_last,
    b.whtr_delta,
    2,
    "",
  );
  const document = {
    version: 1,
    digest,
    request,
    as_of,
    patient,
    medications,
    windows,
    events: eventRows,
    trends: trendRows,
    bodyRows,
    labRows,
    labDays: checks.map((l) => l.day),
  };
  const flags = bp.warning ? [bp.warning] : [];
  // Older readers interpret ** as emphasis. Only the compatibility text
  // separates adjacent stars. Structured fields retain the literal source.
  const line = (s: string) =>
    s.replace(/[\r\n]+/g, " ").replace(/\*(?=\*)/g, "*\u2060");
  const block = (title: string, rows: string[]) =>
    ["**" + title + "**", ...rows.map((r) => "- " + line(r))].join("\n");
  const text = [
    block("Patient", [patient.join(" · ")]),
    block("Datengrundlage", [
      "Blutdruck: " + bpSeries.length + " Messungen",
      "Körper: " + bodySeries.length + " Einträge",
      "Labor: " + labSeries.length + " Kontrollen",
      "Aktivität: " + activity.units.length + " Einträge",
    ]),
    block(
      "Labor und Nierenfunktion",
      latest
        ? [
          ...checks.map((l, i) =>
            formatDateDE(l.day) + " · " +
            labRows.map((r) => r[0] + " " + r[i + 2] + " " + r[1]).join(", ")
          ),
          ...(latest.ckd_stage
            ? [
              "CKD-Stadium laut Eintrag vom " + formatDateDE(latest.day) +
              " · " + latest.ckd_stage,
            ]
            : []),
        ]
        : ["Keine Labordaten im Zeitraum."],
    ),
    block(
      "Erkrankungen und Verletzungen · Eigenangaben",
      eventRows.length
        ? eventRows.map((e) => e.join(" · "))
        : ["Keine für den Bericht ausgewählten Ereignisse dokumentiert."],
    ),
    block(
      "Blutdruck",
      windows.map((w) =>
        w.label + " ab " + formatDateDE(w.from) + " · " +
        (w.count
          ? w.count + " Messungen an " + w.days + " Tagen (" + w.contexts +
            ") · Ø " + round(w.avg_sys, 0) + "/" + round(w.avg_dia, 0) +
            " mmHg · systolisch " + w.min_sys + "–" + w.max_sys +
            ", diastolisch " + w.min_dia + "–" + w.max_dia +
            " mmHg · Ø MAP " + w.map_avg + " mmHg · Ø Pulsdruck " +
            round(w.pulse_avg, 0) + " mmHg"
          : "Keine Messungen.")
      ),
    ),
    block(
      "Medikationsplan am " + formatDateDE(as_of),
      medications.length
        ? medications.map((m) => m.join(" · "))
        : ["Keine aktiven Medikamente hinterlegt."],
    ),
    block(
      "Körperwerte",
      bodyRows.length
        ? bodyRows.map((r) => r.filter(Boolean).join(" · "))
        : ["Keine Körperdaten im Zeitraum."],
    ),
    block("Aktivität", ["Keine Einträge im Zeitraum."]),
    block(
      "Trendpilot",
      trendRows.length
        ? trendRows.map((r) => r.join(" · "))
        : ["Keine Warnungen oder kritischen Hinweise im Zeitraum."],
    ),
  ].join("\n\n");
  return buildActivityReportPayload({
    subtype: "range_report",
    period: range,
    report_type: "range_report",
    text,
    summary: "",
    meta: {
      range,
      flags,
      document,
      bp: {
        ...selected,
        hypertensive_entries: bp.hypertensiveEntries,
        avg_pulse_pressure: bp.avgPulsePressure,
      },
      bp_30: short,
      bp_180: long,
      body: {
        avg_weight: body.avgWeight,
        first_weight: body.firstWeight,
        last_weight: body.lastWeight,
        min_weight: body.minWeight,
        max_weight: body.maxWeight,
        weight_delta: body.weightDelta,
        waist_delta: body.waistDelta,
      },
      body_range: b,
      lab: {
        latest: latest ?? null,
        previous: previous ?? null,
        ckd_stage: latest?.ckd_stage ?? null,
      },
    },
    bp_series: bpSeries,
    body_series: bodySeries,
    lab_series: labSeries,
    activity_series: activity.units,
  }, activity);
}

export const createHandler =
  (readEnv: EdgeEnvReader = readEdgeEnv) => async (req: Request) => {
    if (req.method === "OPTIONS") return responseOk();
    if (req.method !== "POST") {
      return responseJson({ error: "Method not allowed, use POST" }, 405);
    }
    try {
      const { owner_id: userId, client } = await authenticateEdgeUser(
        req,
        readEnv,
      );
      const internal = createClient(
        readServerUrl(readEnv),
        readServerSecretKey("monthly_report_backend", readEnv),
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        },
      );
      const { range, reportAnchorTs, requestId, previous } =
        await readRangeReportRequest(req);
      // Establish the expected singleton BEFORE the source snapshot. Only the
      // previous lifecycle fields require the existing internal client.
      const prior = await internal.from("health_events").select(
        "id,day,ts,created:payload->>created_at,generated:payload->>generated_at",
      )
        .eq("user_id", userId).eq("type", "system_comment").eq(
          "payload->>subtype",
          "range_report",
        ).limit(2);
      if (prior.error || !Array.isArray(prior.data) || prior.data.length > 1) {
        throw Error("Report lookup failed");
      }
      const old = prior.data[0];
      const generation = old?.generated ?? null;
      const conflict = () =>
        new RequestContractError(
          "Bericht oder Daten inzwischen geändert.",
          409,
        );
      if (
        previous !== undefined &&
        ((previous?.id ?? null) !== (old?.id ?? null) ||
          (previous?.generated ?? null) !== generation)
      ) throw conflict();
      const source = await client.rpc("read_report_sources", {
        p_from: range.from,
        p_to: range.to,
      });
      if (source.error) throw Error("Snapshot failed");
      const now = new Date();
      const input = readSources(source.data, range, getIsoDayInTimeZone(now));
      const save = async (
        _owner: string,
        write: RangeReportWrite,
      ): Promise<RangeReportRow> => {
        const result = await client.rpc("replace_range_report", {
          p_previous: old?.id ?? null,
          p_generation: generation,
          p_payload: write.payload,
        });
        if (result.error?.code === "PT409") throw conflict();
        if (
          result.error || !result.data?.id ||
          Date.parse(result.data.ts) !== Date.parse(reportAnchorTs)
        ) throw Error("Report write unverified");
        return { ...result.data, payload: write.payload };
      };
      const repository: RangeReportRepository = {
        find: () =>
          Promise.resolve(
            old
              ? [{
                id: old.id,
                day: old.day,
                ts: old.ts,
                payload: { created_at: old.created, generated_at: generation },
              }]
              : [],
          ),
        insert: save,
        update: (owner, _id, write) => save(owner, write),
      };
      const report = await buildAndPersistRangeReport({
        repository,
        userId,
        reportAnchorTs,
        expectedDay: range.to,
        generatedAt: now.toISOString(),
        buildPayload: () => buildReport(input, requestId),
      });
      return responseJson({ report, range, report_anchor_ts: reportAnchorTs });
    } catch (err) {
      if (err instanceof EdgeAuthError) {
        return responseJson({ error: err.publicMessage }, err.status);
      }
      return responseJson(
        { error: resolvePublicRequestErrorMessage(err) },
        resolveRequestErrorStatus(err),
      );
    }
  };
if (import.meta.main) Deno.serve(createHandler());
