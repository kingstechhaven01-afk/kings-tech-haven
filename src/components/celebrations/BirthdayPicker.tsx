"use client";
import { MONTHS } from "@/lib/campaigns-shared";

export type BirthdayValue = { day: string; month: string; year: string };
export const emptyBirthday: BirthdayValue = { day: "", month: "", year: "" };
/** Turns the picker value into the API shape, or null when not filled in. */
export const birthdayPayload = (b: BirthdayValue) => (b.day && b.month ? { day: Number(b.day), month: Number(b.month), year: b.year ? Number(b.year) : null } : null);

/** Day + month (year optional) birthday picker, used at signup, in the profile and at checkout. */
export function BirthdayPicker({ value, onChange, idPrefix = "bday", disabled = false }: { value: BirthdayValue; onChange: (v: BirthdayValue) => void; idPrefix?: string; disabled?: boolean }) {
  const thisYear = new Date().getFullYear();
  const set = (k: keyof BirthdayValue) => (e: React.ChangeEvent<HTMLSelectElement>) => onChange({ ...value, [k]: e.target.value });
  return (
    <div className="grid grid-cols-[1fr_1.6fr_1.2fr] gap-2">
      <select id={`${idPrefix}-day`} aria-label="Birthday day" className="input" value={value.day} onChange={set("day")} disabled={disabled}>
        <option value="">Day</option>
        {Array.from({ length: 31 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
      </select>
      <select id={`${idPrefix}-month`} aria-label="Birthday month" className="input" value={value.month} onChange={set("month")} disabled={disabled}>
        <option value="">Month</option>
        {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
      </select>
      <select id={`${idPrefix}-year`} aria-label="Birth year (optional)" className="input" value={value.year} onChange={set("year")} disabled={disabled}>
        <option value="">Year (optional)</option>
        {Array.from({ length: 90 }, (_, i) => thisYear - 10 - i).map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
}
