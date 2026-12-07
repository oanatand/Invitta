const WEEKDAYS = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
const MONTHS = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];

/** "2027-06-12" → "Sâmbătă, 12 iunie 2027" (null when there is no valid date). */
export function eventDayLabel(date?: string): string | null {
  const d = date ? new Date(`${date}T00:00:00`) : null;
  if (!d || isNaN(d.getTime())) return null;
  const wd = WEEKDAYS[d.getDay()];
  return `${wd[0].toUpperCase()}${wd.slice(1)}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export const RO_WEEKDAYS = WEEKDAYS;
export const RO_MONTHS = MONTHS;
