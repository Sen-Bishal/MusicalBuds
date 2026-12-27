export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const p2 = (n: number) => String(n).padStart(2, '0');

export const midnight = (t: number) => new Date(t).setHours(0, 0, 0, 0);
export const monthKey = (t: number) => `${new Date(t).getFullYear()}-${p2(new Date(t).getMonth() + 1)}`;
export const shiftMonth = (key: string, by: number) => {
  const [y, m] = key.split('-').map(Number);
  return monthKey(new Date(y, m - 1 + by, 1).getTime());
};
export const monthName = (key: string) => M[Number(key.split('-')[1]) - 1];
export const weekday = (t: number) => D[new Date(t).getDay()];
export const weekdayName = (n: number) => D[n];
export const dayNumber = (t: number) => String(new Date(t).getDate());
export const clock = (t: number) => {
  const d = new Date(t);
  const h = d.getHours() % 12 || 12;
  return `${h}${d.getMinutes() ? ':' + p2(d.getMinutes()) : ''}\u00A0${d.getHours() < 12 ? 'am' : 'pm'}`;
};
export const clockOf = (hm: string) => {
  const [h, m] = hm.split(':').map(Number);
  return clock(new Date(2000, 0, 1, h, m).getTime());
};
export const date = (t: number) => `${new Date(t).getDate()} ${M[new Date(t).getMonth()].slice(0, 3)}`;
export const dayDate = (t: number) => `${D[new Date(t).getDay()].slice(0, 3)} ${date(t)}`;
export const near = (t: number, now = Date.now()) => {
  const n = Math.round((midnight(t) - midnight(now)) / DAY);
  return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 1 && n < 7 ? weekday(t) : dayDate(t);
};
/** The same, for the middle of a sentence. */
export const nearIn = (t: number, now = Date.now()) => near(t, now).replace(/^(Today|Tomorrow|Yesterday)$/, (x) => x.toLowerCase());
/** From 7 in the evening until 6 in the morning. */
export const isDark = (now = Date.now()) => { const h = new Date(now).getHours(); return h >= 19 || h < 6; };
export const age = (dob: string) => {
  const b = new Date(dob);
  const n = new Date();
  return n.getFullYear() - b.getFullYear() - (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate()) ? 1 : 0);
};
/** ₹1,20,000: Indian digit grouping. */
export const rupees = (n: number) => {
  const s = String(Math.abs(Math.round(n)));
  const head = s.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ',');
  return `${n < 0 ? '−' : ''}₹${head ? head + ',' : ''}${s.slice(-3)}`;
};
export const plural = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;
