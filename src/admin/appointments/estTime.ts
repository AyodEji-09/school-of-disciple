export const EST_TIME_ZONE = "America/New_York";

const getPartsInEst = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: EST_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") map[part.type] = part.value;
  }

  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour === "24" ? "0" : map.hour),
    minute: Number(map.minute),
    second: Number(map.second),
    yearStr: map.year,
    monthStr: map.month,
    dayStr: map.day,
    hourStr: map.hour === "24" ? "00" : map.hour,
    minuteStr: map.minute,
  };
};

export const getEstTodayStr = (): string => {
  const p = getPartsInEst(new Date());
  return `${p.yearStr}-${p.monthStr}-${p.dayStr}`;
};

export const getEstTomorrowStr = (): string => {
  const p = getPartsInEst(new Date());
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day + 1, 12, 0, 0));
  const next = getPartsInEst(d);
  return `${next.yearStr}-${next.monthStr}-${next.dayStr}`;
};

export const formatEstDateKey = (iso?: string | null): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const p = getPartsInEst(d);
  return `${p.yearStr}-${p.monthStr}-${p.dayStr}`;
};

export const splitIsoToEstDateAndTime = (
  iso?: string | null,
): { date: string; time: string } => {
  if (!iso) {
    return { date: getEstTomorrowStr(), time: "10:00" };
  }
  const d = new Date(iso);
  if (isNaN(d.getTime())) {
    return { date: getEstTomorrowStr(), time: "10:00" };
  }
  const p = getPartsInEst(d);
  return {
    date: `${p.yearStr}-${p.monthStr}-${p.dayStr}`,
    time: `${p.hourStr}:${p.minuteStr}`,
  };
};

/**
 * Converts a wall-clock YYYY-MM-DD + HH:mm in America/New_York (EST/EDT)
 * into an exact UTC ISO string regardless of the browser's local timezone.
 */
export const combineEstDateAndTimeToIso = (
  dateStr: string,
  timeStr: string,
): string => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = (timeStr || "09:00").split(":").map(Number);
  const targetAsUtc = Date.UTC(y, m - 1, d, hh, mm, 0, 0);

  let guess = targetAsUtc;
  for (let i = 0; i < 2; i++) {
    const p = getPartsInEst(new Date(guess));
    const renderedAsUtc = Date.UTC(
      p.year,
      p.month - 1,
      p.day,
      p.hour,
      p.minute,
      0,
      0,
    );
    guess += targetAsUtc - renderedAsUtc;
  }

  return new Date(guess).toISOString();
};

export const formatEstTime = (
  iso?: string | null,
  includeZone = false,
): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: EST_TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    ...(includeZone ? { timeZoneName: "short" } : {}),
  }).format(d);
};

export const formatEstDateTime = (
  iso?: string | null,
  options?: { weekday?: boolean; year?: boolean },
): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: EST_TIME_ZONE,
    ...(options?.weekday ? { weekday: "short" } : {}),
    month: "short",
    day: "numeric",
    ...(options?.year ? { year: "numeric" } : {}),
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  }).format(d);
};
