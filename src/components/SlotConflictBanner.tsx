import { AlertTriangle, CalendarOff, ArrowRight } from 'lucide-react';
import type { DaySummary, Slot } from '../types/booking';
import { formatDayMonth, formatFullDate, formatShortWeekday, formatSlotTime } from '../utils/formatters';

interface SlotConflictBannerProps {
  message: string;
  suggestedSlot?: Slot;
  bannerRef: React.RefObject<HTMLDivElement | null>;
  onPickSuggestedSlot: (slotId: string) => void;
}

export function SlotConflictBanner({
  message,
  suggestedSlot,
  bannerRef,
  onPickSuggestedSlot,
}: SlotConflictBannerProps) {
  return (
    <div
      ref={bannerRef}
      className="conflict-banner enter-panel"
      role="alert"
      tabIndex={-1}
    >
      <div className="conflict-banner__icon" aria-hidden="true">
        <AlertTriangle size={20} strokeWidth={2} />
      </div>
      <div className="conflict-banner__content">
        <p className="conflict-banner__title">That slot was just taken</p>
        <p className="conflict-banner__text">{message}</p>
        {suggestedSlot ? (
          <button
            type="button"
            className="btn btn--secondary btn--compact conflict-banner__action"
            onClick={() => onPickSuggestedSlot(suggestedSlot.id)}
          >
            <span>
              Use {formatSlotTime(suggestedSlot.time)},{' '}
              {formatShortWeekday(suggestedSlot.date)}{' '}
              {formatDayMonth(suggestedSlot.date)}
            </span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : (
          <p className="conflict-banner__text">
            No other slots remain open across the current schedule. Refresh to check again.
          </p>
        )}
      </div>
    </div>
  );
}

interface EmptyDayStateProps {
  day: DaySummary;
  nextAvailableDay?: DaySummary;
  onJumpToDate: (date: string) => void;
}

export function EmptyDayState({
  day,
  nextAvailableDay,
  onJumpToDate,
}: EmptyDayStateProps) {
  return (
    <div className="empty-state enter-panel">
      <div className="empty-state__icon" aria-hidden="true">
        <CalendarOff size={20} strokeWidth={1.75} />
      </div>
      <div className="empty-state__body">
        <p className="empty-state__title">
          No free slots on {formatFullDate(day.date)}
        </p>
        <p className="empty-state__text">
          All {day.totalCount} visits for this day are already booked. Your name,
          phone number, and service selection are still saved.
        </p>
        {nextAvailableDay ? (
          <button
            type="button"
            className="btn btn--secondary btn--compact"
            onClick={() => onJumpToDate(nextAvailableDay.date)}
          >
            <span>
              View {formatShortWeekday(nextAvailableDay.date)}{' '}
              {formatDayMonth(nextAvailableDay.date)} ({nextAvailableDay.freeCount}{' '}
              free)
            </span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
