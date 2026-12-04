import { hours, restaurant } from "./restaurant";

export type OpenStatus =
  | { state: "open"; detail: string }
  | { state: "later"; detail: string }
  | { state: "closed"; detail: string };

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${m.toString().padStart(2, "0")} ${suffix}`;
}

/** Current day-of-week and minutes-since-midnight in the restaurant's time zone. */
export function lagosNow(date: Date = new Date()): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: restaurant.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return {
    day: days.indexOf(get("weekday")),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

/**
 * Weekday dinner has no published closing time, so after 5 PM on a weekday
 * we only say "Dinner service tonight" rather than claiming a closing hour.
 */
export function getOpenStatus(date: Date = new Date()): OpenStatus {
  const { day, minutes } = lagosNow(date);
  const today = hours.find((rule) => rule.days.includes(day));
  if (!today) return { state: "closed", detail: "Closed today" };

  const opens = toMinutes(today.opens);
  const closes = today.closes ? toMinutes(today.closes) : null;

  if (minutes < opens) {
    return { state: "later", detail: `Opens today at ${formatTime(today.opens)}` };
  }
  if (closes === null) {
    return { state: "open", detail: "Dinner service tonight" };
  }
  if (minutes < closes) {
    return { state: "open", detail: `Open now · until ${formatTime(today.closes!)}` };
  }
  return { state: "closed", detail: "Closed for tonight · see you tomorrow" };
}
