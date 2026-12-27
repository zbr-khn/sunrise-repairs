import { AlertCircle, Check, RefreshCw } from 'lucide-react';
import type { DaySummary, LoadStatus, SlotConflict } from '../types/booking';
import { formatFullDate, formatSlotTime } from '../utils/formatters';
import { DateStrip } from './DateStrip';
import { EmptyDayState, SlotConflictBanner } from './SlotConflictBanner';

interface SlotPickerProps {
  loadStatus: LoadStatus;
  loadError: string | null;
  hasLoadedOnce: boolean;
  days: DaySummary[];
  activeDay: DaySummary | null;
  selectedSlotId: string | null;
  nextAvailableDay?: DaySummary;
  slotConflict: SlotConflict | null;
  suggestedSlotAfterConflict?: {
    id: string;
    date: string;
    time: string;
    free: boolean;
  };
  error?: string;
  onRetry: () => void;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slotId: string) => void;
  onJumpToSlot: (slotId: string) => void;
  conflictBannerRef: React.RefObject<HTMLDivElement | null>;
  errorPanelRef: React.RefObject<HTMLDivElement | null>;
  firstSlotRef?: React.RefObject<HTMLInputElement | null>;
}

export function SlotPicker({
  loadStatus,
  loadError,
  hasLoadedOnce,
  days,
  activeDay,
  selectedSlotId,
  nextAvailableDay,
  slotConflict,
  suggestedSlotAfterConflict,
  error,
  onRetry,
  onSelectDate,
  onSelectSlot,
  onJumpToSlot,
  conflictBannerRef,
  errorPanelRef,
  firstSlotRef,
}: SlotPickerProps) {
  const showDateStrip = days.length > 0 && loadStatus !== 'error';
  const firstFreeIndex = activeDay?.slots.findIndex((slot) => slot.free) ?? -1;

  return (
    <section className="form-section" aria-labelledby="slot-heading">
      <div className="section-head section-head--row">
        <div>
          <h2 id="slot-heading" className="section-title">
            Pick a day and time
          </h2>
          <p className="section-hint">All visit times are in IST (Pune).</p>
        </div>

        {hasLoadedOnce ? (
          <button
            type="button"
            className="refresh-link"
            onClick={onRetry}
            disabled={loadStatus === 'loading'}
            aria-label="Refresh slot availability"
          >
            <RefreshCw
              size={15}
              strokeWidth={2}
              className={loadStatus === 'loading' ? 'is-spinning' : undefined}
              aria-hidden="true"
            />
            <span>{loadStatus === 'loading' ? 'Refreshing' : 'Refresh'}</span>
          </button>
        ) : null}
      </div>

      {slotConflict ? (
        <SlotConflictBanner
          message={slotConflict.message}
          suggestedSlot={suggestedSlotAfterConflict}
          bannerRef={conflictBannerRef}
          onPickSuggestedSlot={onJumpToSlot}
        />
      ) : null}

      {showDateStrip ? (
        <DateStrip
          days={days}
          selectedDate={activeDay?.date ?? null}
          onSelectDate={onSelectDate}
        />
      ) : null}

      <div
        id="slot-panel"
        role={showDateStrip ? 'tabpanel' : undefined}
        aria-labelledby={
          showDateStrip && activeDay ? `day-tab-${activeDay.date}` : undefined
        }
        className="slot-panel"
      >
        {loadStatus === 'loading' ? (
          <div
            className="slot-loading"
            aria-busy="true"
            aria-label="Loading available visit slots"
          >
            {!showDateStrip ? (
              <div className="skeleton-days" aria-hidden="true">
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className="skeleton-card skeleton-card--day" />
                ))}
              </div>
            ) : null}
            <div className="slot-grid" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((item) => (
                <div key={item} className="skeleton-card skeleton-card--slot" />
              ))}
            </div>
            <p className="slot-loading__caption">
              Checking open slots for the next four days.
            </p>
          </div>
        ) : loadStatus === 'error' ? (
          <div
            ref={errorPanelRef}
            className="error-panel enter-panel"
            role="alert"
            tabIndex={-1}
          >
            <div className="error-panel__icon" aria-hidden="true">
              <AlertCircle size={20} strokeWidth={2} />
            </div>
            <div className="error-panel__body">
              <p className="error-panel__title">Slots could not be loaded</p>
              <p className="error-panel__text">
                {loadError ?? 'We could not load visit slots right now.'} Anything you
                typed below is still saved.
              </p>
              <button
                type="button"
                className="btn btn--secondary btn--compact"
                onClick={onRetry}
              >
                <RefreshCw size={15} strokeWidth={2} aria-hidden="true" />
                <span>Try again</span>
              </button>
            </div>
          </div>
        ) : activeDay && activeDay.freeCount === 0 ? (
          <EmptyDayState
            day={activeDay}
            nextAvailableDay={nextAvailableDay}
            onJumpToDate={onSelectDate}
          />
        ) : activeDay ? (
          <fieldset
            className="enter-panel"
            aria-describedby={error ? 'slot-error' : undefined}
            aria-invalid={error ? true : undefined}
          >
            <legend className="slot-day-caption">
              {formatFullDate(activeDay.date)}
            </legend>
            <div className="slot-grid">
              {activeDay.slots.map((slot, index) => {
                const isSelected = selectedSlotId === slot.id && slot.free;
                const isDisabled = !slot.free;
                return (
                  <div
                    key={slot.id}
                    className="choice-wrap slot-stagger"
                    style={{ animationDelay: `${Math.min(index * 40, 160)}ms` }}
                  >
                    <input
                      ref={index === firstFreeIndex ? firstSlotRef : undefined}
                      className="choice-input sr-only"
                      type="radio"
                      id={`slot-${slot.id}`}
                      name="visit-slot"
                      value={slot.id}
                      checked={isSelected}
                      disabled={isDisabled}
                      onChange={() => onSelectSlot(slot.id)}
                    />
                    <label
                      htmlFor={`slot-${slot.id}`}
                      className={`slot-chip${isSelected ? ' is-selected' : ''}${
                        isDisabled ? ' is-booked' : ''
                      }`}
                    >
                      <span className="slot-chip__time tabular">
                        {formatSlotTime(slot.time)}
                      </span>
                      <span className="slot-chip__meta">
                        {isDisabled ? (
                          'Booked'
                        ) : isSelected ? (
                          <>
                            <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                            <span>Selected</span>
                          </>
                        ) : (
                          'Available'
                        )}
                      </span>
                    </label>
                  </div>
                );
              })}
            </div>
          </fieldset>
        ) : null}
      </div>

      {error ? (
        <p id="slot-error" className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
