import { AlertCircle, Loader2 } from 'lucide-react';
import type { LoadStatus, Service, Slot } from '../types/booking';
import {
  formatCurrency,
  formatDayMonth,
  formatShortWeekday,
  formatSlotTime,
} from '../utils/formatters';

interface BookingSummaryProps {
  loadStatus: LoadStatus;
  service: Service | null;
  slot: Slot | null;
  visitFee: number;
  currency: string;
  isSubmitting: boolean;
  actionFeedback: string | null;
  onConfirm: () => void;
}

export function BookingSummary({
  loadStatus,
  service,
  slot,
  visitFee,
  currency,
  isSubmitting,
  actionFeedback,
  onConfirm,
}: BookingSummaryProps) {
  const hasPricing = visitFee > 0;
  const totalEstimate = service ? service.price + visitFee : visitFee;
  const slotSummary = slot
    ? `${formatShortWeekday(slot.date)} ${formatDayMonth(slot.date)}, ${formatSlotTime(
        slot.time,
      )}`
    : 'Not selected yet';

  return (
    <aside className="summary-card" aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="summary-card__title">
        Booking summary
      </h2>

      <dl className="summary-rows">
        <div className="summary-row">
          <dt>Service</dt>
          <dd>{service ? service.name : 'Not selected yet'}</dd>
        </div>
        <div className="summary-row">
          <dt>Visit time</dt>
          <dd className="tabular">{slotSummary}</dd>
        </div>
        <div className="summary-row">
          <dt>Service rate</dt>
          <dd className="tabular">
            {service ? formatCurrency(service.price, currency) : 'TBD'}
          </dd>
        </div>
        <div className="summary-row">
          <dt>Home visit fee</dt>
          <dd className="tabular">
            {hasPricing ? formatCurrency(visitFee, currency) : 'TBD'}
          </dd>
        </div>
      </dl>

      <div className="summary-total">
        <span>Estimated total</span>
        <span className="summary-total__amount tabular">
          {!hasPricing
            ? 'TBD'
            : service
              ? formatCurrency(totalEstimate, currency)
              : `${formatCurrency(visitFee, currency)} + service`}
        </span>
      </div>

      {actionFeedback ? (
        <p className="summary-alert" role="status">
          <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
          <span>{actionFeedback}</span>
        </p>
      ) : null}

      <button
        type="submit"
        className="btn btn--primary btn--block summary-submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        onClick={(event) => {
          event.preventDefault();
          onConfirm();
        }}
      >
        {isSubmitting ? (
          <>
            <Loader2
              size={18}
              strokeWidth={2}
              className="is-spinning"
              aria-hidden="true"
            />
            <span>Confirming visit</span>
          </>
        ) : (
          <span>Confirm booking</span>
        )}
      </button>

      <p className="summary-note">
        {loadStatus === 'error'
          ? 'Retry loading slots above before confirming your visit.'
          : 'Pay after inspection. Parts, if needed, are quoted on site.'}
      </p>
    </aside>
  );
}
