import { validateActivitySnapshot } from "./activity-consumer.ts";
import type { NormalizedRange } from "./request-contract.ts";

export type Pressure = { day: string; ctx: string; sys: number; dia: number };
type Body = { day: string; kg: number | null; cm: number | null };
type Lab = {
  day: string;
  egfr: number;
  creatinine: number;
  ckd_stage: string | null;
  potassium: number | null;
  hba1c: number | null;
  ldl: number | null;
};
type MedicalEvent = {
  date_from: string;
  date_to: string | null;
  relevance: number;
  title: string;
};
type Profile = {
  full_name: string | null;
  birth_date: string | null;
  height_cm: number | null;
  is_smoker: boolean | null;
};
export const slots = {
  morning: "Morgens",
  noon: "Mittags",
  evening: "Abends",
  night: "Nachts",
};
export const labels = {
  bp: "Blutdruck",
  body: "Körperwerte",
  lab: "Labor",
  combined: "Kombinierter Hinweis",
};
type Medication = {
  name: string;
  strength: string | null;
  with_meal: boolean;
  slots: { slot_type: keyof typeof slots; qty: number }[];
};
type Trend = {
  type: keyof typeof labels;
  severity: string;
  window_from: string;
  window_to: string;
};
type Sources = {
  period: NormalizedRange;
  as_of: string;
  digest: string;
  profile: Profile | null;
  bp: Pressure[];
  body: Body[];
  labs: Lab[];
  events: MedicalEvent[];
  activity: unknown;
  medications: Medication[];
  trends: Trend[];
};
const validDay = (s: string) =>
  typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
const optionalNumber = (n: unknown) => n === null || Number.isFinite(n);
const optionalText = (t: unknown) => t === null || typeof t === "string";
const ordered = <T>(rows: T[], key: (x: T) => string) =>
  rows.every((r, i) => !i || key(rows[i - 1]) <= key(r));

export function readSources(
  input: unknown,
  range: NormalizedRange,
  today: string,
) {
  const x = input as Sources;
  const { from, to } = range;
  const within = (d: string) => validDay(d) && d >= from && d <= to;
  const p = x.profile;
  const lower = new Date(Date.parse(to) - 179 * 86400000).toISOString().slice(
    0,
    10,
  );
  if (
    x.period.from !== from || x.period.to !== to || x.as_of !== today ||
    typeof x.digest !== "string" || !/^[a-f0-9]{64}$/.test(x.digest) ||
    ![x.bp, x.body, x.labs, x.medications, x.events, x.trends].every(
      Array.isArray,
    ) ||
    !(p === null || (optionalText(p.full_name) && optionalNumber(p.height_cm) &&
      (p.birth_date === null || validDay(p.birth_date)) &&
      (p.is_smoker === null || typeof p.is_smoker === "boolean"))) ||
    !x.bp.every((b) =>
      validDay(b.day) && b.day <= to && (b.day >= lower || b.day >= from) &&
      ["Morgen", "Abend", "M", "A"].includes(b.ctx) && Number.isFinite(b.sys) &&
      Number.isFinite(b.dia)
    ) ||
    !x.body.every((b) =>
      within(b.day) && optionalNumber(b.kg) && optionalNumber(b.cm) &&
      (b.kg !== null || b.cm !== null)
    ) ||
    !x.labs.every((l) =>
      within(l.day) && Number.isFinite(l.egfr) &&
      Number.isFinite(l.creatinine) &&
      optionalText(l.ckd_stage) &&
      [l.potassium, l.ldl, l.hba1c].every(optionalNumber)
    ) ||
    !ordered(x.labs, (l) => l.day) || !ordered(x.body, (b) => b.day) ||
    !x.events.every((e) =>
      [4, 5].includes(e.relevance) && validDay(e.date_from) &&
      e.date_from <= to &&
      (e.date_to === null ||
        (validDay(e.date_to) && e.date_to >= from && e.date_to >= e.date_from &&
          e.date_to <= today)) &&
      typeof e.title === "string" && e.title.trim() &&
      e.title.trim() === e.title && [...e.title].length <= 120 &&
      !/[\u0000-\u001f\u007f-\u009f\u2028\u2029\ud800-\udfff]/u.test(e.title)
    ) ||
    !ordered(x.events, (e) => e.date_from) ||
    !x.medications.every((m) =>
      typeof m.name === "string" && m.name.trim() && optionalText(m.strength) &&
      typeof m.with_meal === "boolean" && Array.isArray(m.slots) &&
      m.slots.every((s) =>
        Object.hasOwn(slots, s.slot_type) && Number.isInteger(s.qty) &&
        s.qty > 0 && s.qty <= 24
      )
    ) ||
    !x.trends.every((t) =>
      Object.hasOwn(labels, t.type) &&
      ["warning", "critical"].includes(t.severity) &&
      validDay(t.window_from) && validDay(t.window_to) &&
      t.window_from <= t.window_to &&
      t.window_from <= to && t.window_to >= from
    )
  ) throw Error("Invalid report sources");
  const activity = validateActivitySnapshot(x.activity, today);
  if (activity.range.from !== from || activity.range.to !== to) {
    throw Error("Unexpected activity period");
  }
  return { ...x, activity };
}
