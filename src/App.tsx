import { useRef } from 'react';
import { BookingConfirmation } from './components/BookingConfirmation';
import { BookingSummary } from './components/BookingSummary';
import { CustomerDetailsForm } from './components/CustomerDetailsForm';
import { ServicePicker } from './components/ServicePicker';
import { ShopHeader } from './components/ShopHeader';
import { SiteFooter } from './components/SiteFooter';
import { SlotPicker } from './components/SlotPicker';
import { useBookingFlow } from './hooks/useBookingFlow';
import { formatCurrency } from './utils/formatters';

export function App() {
  const flow = useBookingFlow();

  const firstServiceRef = useRef<HTMLInputElement | null>(null);
  const firstSlotRef = useRef<HTMLInputElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const conflictBannerRef = useRef<HTMLDivElement | null>(null);
  const confirmHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const handleConfirm = async () => {
    const result = await flow.submitBooking();

    if (result.outcome === 'invalid') {
      const targetMap = {
        service: firstServiceRef.current,
        slot: firstSlotRef.current,
        name: nameInputRef.current,
        phone: phoneInputRef.current,
      };
      const target = targetMap[result.firstField];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.requestAnimationFrame(() => target.focus());
      } else {
        document.getElementById('slot-heading')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
      return;
    }

    if (result.outcome === 'conflict') {
      window.requestAnimationFrame(() => {
        conflictBannerRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
        conflictBannerRef.current?.focus();
      });
      return;
    }

    if (result.outcome === 'confirmed') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      window.requestAnimationFrame(() => {
        confirmHeadingRef.current?.focus();
      });
    }
  };

  const currency = flow.bookingData?.currency ?? 'INR';
  const visitFee = flow.bookingData?.visitFee ?? 0;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to booking
      </a>

      <ShopHeader />

      <main id="main-content" className="page-main">
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {flow.statusMessage}
        </div>

        {flow.confirmation ? (
          <BookingConfirmation
            booking={flow.confirmation}
            headingRef={confirmHeadingRef}
            onBookAnother={() => {
              flow.startAnotherBooking();
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        ) : (
          <>
            <div className="booking-intro">
              <h1 className="booking-title">Book an appliance repair visit</h1>
              <p className="booking-subtitle">
                {flow.bookingData
                  ? `${formatCurrency(
                      flow.bookingData.visitFee,
                      currency,
                    )} home visit fee plus the service rate shown below. Choose a free slot across Pune.`
                  : 'Choose your appliance, pick a free visit slot, and enter your name and mobile number.'}
              </p>
            </div>

            <form
              className="booking-layout"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                void handleConfirm();
              }}
            >
              <div className="booking-steps">
                <ServicePicker
                  services={flow.bookingData?.services ?? []}
                  currency={currency}
                  selectedServiceId={flow.selectedServiceId}
                  isLoadingInitial={!flow.hasLoadedOnce && flow.loadStatus === 'loading'}
                  error={flow.errors.service}
                  onSelect={flow.selectService}
                  firstInputRef={firstServiceRef}
                />

                <SlotPicker
                  loadStatus={flow.loadStatus}
                  loadError={flow.loadError}
                  hasLoadedOnce={flow.hasLoadedOnce}
                  days={flow.days}
                  activeDay={flow.activeDay}
                  selectedSlotId={flow.selectedSlotId}
                  nextAvailableDay={flow.nextAvailableDay}
                  slotConflict={flow.slotConflict}
                  suggestedSlotAfterConflict={flow.suggestedSlotAfterConflict}
                  error={flow.errors.slot}
                  onRetry={flow.retryLoad}
                  onSelectDate={flow.selectDate}
                  onSelectSlot={flow.selectSlot}
                  onJumpToSlot={flow.jumpToSlot}
                  conflictBannerRef={conflictBannerRef}
                  firstSlotRef={firstSlotRef}
                />

                <CustomerDetailsForm
                  name={flow.customerName}
                  phone={flow.customerPhone}
                  errors={flow.errors}
                  onNameChange={flow.updateName}
                  onPhoneChange={flow.updatePhone}
                  nameInputRef={nameInputRef}
                  phoneInputRef={phoneInputRef}
                />
              </div>

              <BookingSummary
                loadStatus={flow.loadStatus}
                service={flow.selectedService}
                slot={flow.selectedSlot}
                visitFee={visitFee}
                currency={currency}
                isSubmitting={flow.isSubmitting}
                onConfirm={() => void handleConfirm()}
              />
            </form>
          </>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
