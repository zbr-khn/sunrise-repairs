import { useRef } from 'react';
import type { DaySummary } from '../types/booking';
import { formatDayMonth, formatShortWeekday } from '../utils/formatters';

interface DateStripProps {
  days: DaySummary[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}

export function DateStrip({ days, selectedDate, onSelectDate }: DateStripProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % days.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + days.length) % days.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = days.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    const targetDay = days[nextIndex];
    if (!targetDay) return;
    onSelectDate(targetDay.date);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      className="date-strip"
      role="tablist"
      aria-label="Visit day"
    >
      {days.map((day, index) => {
        const isSelected = day.date === selectedDate;
        const isFull = day.freeCount === 0;
        return (
          <button
            key={day.date}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            id={`day-tab-${day.date}`}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-controls="slot-panel"
            tabIndex={isSelected ? 0 : -1}
            className={`date-tab${isSelected ? ' is-selected' : ''}${
              isFull ? ' is-full' : ''
            }`}
            onClick={() => onSelectDate(day.date)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            <span className="date-tab__weekday">
              {formatShortWeekday(day.date)}
            </span>
            <span className="date-tab__date tabular">
              {formatDayMonth(day.date)}
            </span>
            <span className="date-tab__count tabular">
              {isFull ? 'Full' : `${day.freeCount} free`}
            </span>
          </button>
        );
      })}
    </div>
  );
}
