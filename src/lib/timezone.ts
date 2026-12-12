import {
  endOfWeek,
  startOfWeek,
  subWeeks,
} from "date-fns";
import { toZonedTime, fromZonedTime } from "date-fns-tz";

const PKT = "Asia/Karachi";

/** Week starts Monday 00:00 PKT (configurable via env). */
export function getWeekBounds(reference = new Date()): {
  start: Date;
  end: Date;
} {
  const weekStartsOn = Number(process.env.LEAGUE_WEEK_STARTS_ON ?? "1") as
    | 0
    | 1
    | 2
    | 3
    | 4
    | 5
    | 6;

  const zonedNow = toZonedTime(reference, PKT);
  const zonedStart = startOfWeek(zonedNow, { weekStartsOn });
  const zonedEnd = endOfWeek(zonedNow, { weekStartsOn });

  return {
    start: fromZonedTime(zonedStart, PKT),
    end: fromZonedTime(zonedEnd, PKT),
  };
}

export function formatPkt(iso: string | Date | null): string {
  if (!iso) return "—";
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: PKT,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function isInCurrentWeekPkt(iso: string, reference = new Date()): boolean {
  const { start, end } = getWeekBounds(reference);
  const t = new Date(iso).getTime();
  return t >= start.getTime() && t <= end.getTime();
}

export { PKT, toZonedTime, subWeeks };