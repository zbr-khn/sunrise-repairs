import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { ConfirmedBooking } from '../types/booking';
import { formatCurrency, formatFullDate, formatSlotTime } from '../utils/formatters';

interface BookingConfirmationProps {
  booking: ConfirmedBooking;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onBookAnother: () => void;
}

export function BookingConfirmation({
  booking,
  headingRef,
  onBookAnother,
}: BookingConfirmationProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(booking.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      className="confirm-card enter-panel"
      aria-labelledby="confirm-heading"
    >
      <div className="confirm-card__badge" aria-hidden="true">
        <Check size={22} strokeWidth={2.5} />
      </div>

      <h1 id="confirm-heading" ref={headingRef} tabIndex={-1} className="confirm-card__title">
        Home visit booked
      </h1>
      <p className="confirm-card__subtitle">
        Your slot is reserved for this session. Save the reference number below.
      </p>

      <div className="reference-box">
        <div>
          <span className="reference-box__label">Booking reference</span>
          <p className="reference-box__code tabular">{booking.reference}</p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--compact"
          onClick={() => void handleCopy()}
        >
          {copied ? (
            <>
              <Check size={15} strokeWidth={2.5} aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={15} strokeWidth={2} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <dl className="confirm-details">
        <div className="confirm-details__row">
          <dt>Service</dt>
          <dd>{booking.service.name}</dd>
        </div>
        <div className="confirm-details__row">
          <dt>Day</dt>
          <dd>{formatFullDate(booking.slot.date)}</dd>
        </div>
        <div className="confirm-details__row">
          <dt>Time</dt>
          <dd className="tabular">{formatSlotTime(booking.slot.time)} IST</dd>
        </div>
        <div className="confirm-details__row">
          <dt>Customer</dt>
          <dd>{booking.customerName}</dd>
        </div>
        <div className="confirm-details__row">
          <dt>Mobile</dt>
          <dd className="tabular">{booking.customerPhone}</dd>
        </div>
        <div className="confirm-details__row">
          <dt>Service rate</dt>
          <dd className="tabular">
            {formatCurrency(booking.service.price, booking.currency)}
          </dd>
        </div>
        <div className="confirm-details__row">
          <dt>Home visit fee</dt>
          <dd className="tabular">
            {formatCurrency(booking.visitFee, booking.currency)}
          </dd>
        </div>
        <div className="confirm-details__row confirm-details__row--total">
          <dt>Estimated total</dt>
          <dd className="tabular">
            {formatCurrency(booking.totalEstimate, booking.currency)}
          </dd>
        </div>
      </dl>

      <p className="confirm-card__disclaimer">
        Practice project notice: Sunrise Repairs is fictional. No technician is
        dispatched and no details are sent to a server.
      </p>

      <div className="confirm-card__actions">
        <button
          type="button"
          className="btn btn--primary btn--block"
          onClick={onBookAnother}
        >
          Book another visit
        </button>
      </div>
    </section>
  );
}
