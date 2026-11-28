export const LAST_CHECKED = "2026-11-27";

export function dhakaDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  return ["year", "month", "day"].map((key) => parts.find((part) => part.type === key)?.value).join("-");
}

export function listingStatus(status, date, endDate, today) {
  if (["cancelled", "postponed"].includes(status)) return status;
  if ((endDate || date) < today) return "done";
  if (["sold-out", "closed", "done"].includes(status)) return status;
  return date <= today ? "live" : "upcoming";
}

export function matchesDateFilter(date, endDate, filter, today) {
  if ((endDate || date) < today) return false;
  if (filter === "Any date") return true;
  if (filter === "December") return date <= "2026-12-31" && (endDate || date) >= "2026-12-01";
  const lastDay = new Date(`${today}T12:00:00Z`);
  lastDay.setUTCDate(lastDay.getUTCDate() + (7 - (lastDay.getUTCDay() || 7)));
  return date <= lastDay.toISOString().slice(0, 10) && (endDate || date) >= today;
}
