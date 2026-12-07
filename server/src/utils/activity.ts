import { ActivityEntry } from '../models/User.js';

export function toUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function addDaysUtc(date: Date, deltaDays: number): Date {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + deltaDays);
  return next;
}

/**
 * Computes consecutive days of activity ending today (or yesterday if today has no logged completions yet).
 */
export function computeStreakDays(
  activityLog: ActivityEntry[],
  referenceDate: Date = new Date()
): number {
  const activeDates = new Set(
    activityLog.filter((entry) => entry.count > 0).map((entry) => entry.date)
  );

  const todayKey = toUtcDateKey(referenceDate);
  const yesterdayKey = toUtcDateKey(addDaysUtc(referenceDate, -1));

  let cursor: Date;
  if (activeDates.has(todayKey)) {
    cursor = new Date(Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate()
    ));
  } else if (activeDates.has(yesterdayKey)) {
    const yesterday = addDaysUtc(referenceDate, -1);
    cursor = new Date(Date.UTC(
      yesterday.getUTCFullYear(),
      yesterday.getUTCMonth(),
      yesterday.getUTCDate()
    ));
  } else {
    return 0;
  }

  let streak = 0;
  while (activeDates.has(toUtcDateKey(cursor))) {
    streak += 1;
    cursor = addDaysUtc(cursor, -1);
  }
  return streak;
}

/**
 * Returns an ordered 30-day window ending today for the GitHub-style activity heatmap.
 */
export function buildHeatmapWindow(
  activityLog: ActivityEntry[],
  days = 30,
  referenceDate: Date = new Date()
): ActivityEntry[] {
  const map = new Map<string, number>();
  for (const entry of activityLog) {
    map.set(entry.date, (map.get(entry.date) ?? 0) + entry.count);
  }

  const endUtc = new Date(Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  ));

  const window: ActivityEntry[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = addDaysUtc(endUtc, -offset);
    const key = toUtcDateKey(day);
    window.push({
      date: key,
      count: map.get(key) ?? 0,
    });
  }
  return window;
}

/**
 * Applies a delta (+1 or -1) to today's activity entry and trims entries older than 90 days.
 */
export function updateActivityForToday(
  activityLog: ActivityEntry[],
  delta: number,
  now: Date = new Date()
): ActivityEntry[] {
  const todayKey = toUtcDateKey(now);
  const cutoffKey = toUtcDateKey(addDaysUtc(now, -90));
  const map = new Map<string, number>();

  for (const entry of activityLog) {
    if (entry.date >= cutoffKey && entry.count > 0) {
      map.set(entry.date, entry.count);
    }
  }

  const nextCount = Math.max(0, (map.get(todayKey) ?? 0) + delta);
  if (nextCount > 0) {
    map.set(todayKey, nextCount);
  } else {
    map.delete(todayKey);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));
}
