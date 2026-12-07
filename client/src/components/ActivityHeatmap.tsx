import { useState } from 'react';
import type { ActivityDay } from '../types';

function formatReadableDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(year, (month || 1) - 1, day || 1));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function getTileColorClass(count: number): string {
  if (count <= 0) return 'bg-[#EFECE6] border-[#141413]/10 hover:border-[#141413]/25';
  if (count === 1) return 'bg-[#B7D3C4] border-[#1B4332]/25 hover:border-[#1B4332]/60';
  if (count === 2) return 'bg-[#529978] border-[#1B4332]/40 hover:border-[#1B4332]';
  return 'bg-[#1B4332] border-[#1B4332] hover:border-[#141413]';
}

export function ActivityHeatmap({ days }: { days: ActivityDay[] }) {
  const [hovered, setHovered] = useState<ActivityDay | null>(null);

  const totalCompletions = days.reduce((acc, d) => acc + d.count, 0);
  const activeDaysCount = days.filter((d) => d.count > 0).length;

  return (
    <section
      aria-label="30-day learning activity heatmap"
      className="flex h-full flex-col justify-between rounded-2xl border border-[#141413]/10 bg-[#FFFFFF] p-5"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#141413] sm:text-base">
              30-Day Activity Matrix
            </h2>
            <p className="mt-0.5 text-xs text-[#57554F] tabular-nums">
              {totalCompletions} lessons across {activeDaysCount} active days
            </p>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-[#57554F]">
            <span>Less</span>
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[#141413]/10 bg-[#EFECE6]" />
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[#1B4332]/25 bg-[#B7D3C4]" />
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[#1B4332]/40 bg-[#529978]" />
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[#1B4332] bg-[#1B4332]" />
            <span>More</span>
          </div>
        </div>

        {/* 10 columns x 3 rows fits cleanly inside both mobile 375px and 4-column desktop bento card */}
        <div className="mt-4 grid grid-cols-10 gap-1.5 sm:gap-2">
          {days.map((day) => (
            <button
              key={day.date}
              type="button"
              onMouseEnter={() => setHovered(day)}
              onFocus={() => setHovered(day)}
              onClick={() => setHovered(day)}
              aria-label={`${formatReadableDate(day.date)}: ${day.count} ${
                day.count === 1 ? 'lesson' : 'lessons'
              } completed`}
              title={`${formatReadableDate(day.date)}: ${day.count} ${
                day.count === 1 ? 'lesson' : 'lessons'
              }`}
              className={`aspect-square w-full rounded-[5px] border transition-colors ${getTileColorClass(
                day.count
              )}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#141413]/10 pt-3 text-xs text-[#57554F] tabular-nums">
        {hovered ? (
          <span>
            <span className="font-semibold text-[#141413]">
              {formatReadableDate(hovered.date)}
            </span>
            {' — '}
            {hovered.count} {hovered.count === 1 ? 'lesson' : 'lessons'} completed
          </span>
        ) : (
          <span>Hover or tap any day to inspect activity</span>
        )}
      </div>
    </section>
  );
}
