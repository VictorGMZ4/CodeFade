import type { OccupancyByDay } from "@/lib/day-occupancy";
import { formatDayLong, localToUtc } from "@/lib/time";
import type { CalendarProps, DayCounts } from "./calendar";

export type OccupancyProps = CalendarProps & { counts: DayCounts; occupancy: OccupancyByDay };

export function occupancyLabel(date: string, tz: string, count: number, percent: number | null, today: boolean) {
  const day = formatDayLong(localToUtc(date, 720, tz), tz);
  const status = percent === null ? "sin horario" : `${percent} % ocupado`;
  return `${day}: ${count} ${count === 1 ? "cita" : "citas"}, ${status}${today ? ", hoy" : ""}`;
}

export function OccupancyRing({ percent, small = false }: { percent: number | null; small?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" strokeWidth={small ? 3 : 4}
      className={small ? "size-5" : "size-7 sm:size-9"}>
      <circle cx="18" cy="18" r="15" pathLength="100" stroke="var(--line)"
        strokeDasharray={percent === null ? "3 2" : undefined} />
      {percent !== null && percent > 0 && (
        <circle cx="18" cy="18" r="15" pathLength="100" stroke="var(--accent-ink)"
          strokeDasharray={`${percent} 100`} transform="rotate(-90 18 18)" />
      )}
    </svg>
  );
}
