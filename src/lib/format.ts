const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });
const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });
const wholeRupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export const formatDateTime = (value: string) => dateTime.format(new Date(value));
export const formatDate = (value: string) => date.format(new Date(value));
export const formatShortDate = (value: string) => shortDate.format(new Date(value));
/** For tight spaces where the exact amounts are shown nearby. */
export const formatWholeMoney = (value: number) => wholeRupees.format(value);
export const formatMoney = (value: number) => rupees.format(value);

/** Days and part-days since then, so that 7.5 counts as over 7. */
export const daysSince = (value: string) => (Date.now() - new Date(value).getTime()) / 86_400_000;
export function formatDays(days: number) {
  const whole = Math.floor(days);
  return whole < 1 ? "Today" : `${whole} ${whole === 1 ? "day" : "days"}`;
}
