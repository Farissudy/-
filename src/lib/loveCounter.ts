/*
Noir Romance / Glassmorphism
- Love counter breakdown from a start date
*/

export function getLoveCounterParts(start: Date, now: Date) {
  // Normalize to local time
  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  // Adjust days/months
  if (days < 0) {
    // Borrow days from previous month
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  // Time part (hh:mm:ss) since midnight
  const startMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msSinceMid = now.getTime() - startMid.getTime();
  const hours = Math.floor(msSinceMid / (1000 * 60 * 60));
  const minutes = Math.floor((msSinceMid % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((msSinceMid % (1000 * 60)) / 1000);

  return { years: Math.max(0, years), months: Math.max(0, months), days: Math.max(0, days), hours, minutes, seconds };
}

export function parseDate_ddmmyyyy(input: string) {
  // Accept: 24/10/2024
  const m = input.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]);
  const yyyy = Number(m[3]);
  const d = new Date(yyyy, mm - 1, dd);
  if (d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
  return d;
}
