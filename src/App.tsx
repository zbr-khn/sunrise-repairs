import { useEffect, useRef, useState } from 'react';
import { BookingConfirmation } from './components/BookingConfirmation';
import { BookingSummary } from './components/BookingSummary';
import { CustomerDetailsForm } from './components/CustomerDetailsForm';
import { ServicePicker } from './components/ServicePicker';
import { ShopHeader } from './components/ShopHeader';
import { SiteFooter } from './components/SiteFooter';
import { SlotPicker } from './components/SlotPicker';
import { useBookingFlow } from './hooks/useBookingFlow';
import { formatCurrency } from './utils/formatters';

type ScrollTarget =
  | 'conflict'
  | 'error'
  | 'invalid-service'
  | 'invalid-slot'
  | 'invalid-name'
  | 'invalid-phone'
  | 'confirmed';

interface PendingScroll {
  target: ScrollTarget;
  nonce: number;
}

function getScrollBehavior(): ScrollBehavior {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'auto';
  }
  return 'smooth';
}

function scrollAndFocus(
  el: HTMLElement | null,
  options: { topPadding?: number; behavior?: ScrollBehavior } = {},
) {
  if (!el) return;
  const topPadding = options.topPadding ?? 20;
  const behavior = options.behavior ?? getScrollBehavior();
  const rect = el.getBoundingClientRect();
  const targetTop = Math.max(0, rect.top + window.scrollY - topPadding);

  // Focus without native scroll so mobile browsers never cancel the smooth scroll.
  el.focus({ preventScroll: true });
  window.scrollTo({ top: targetTop, behavior });
}

export function App() {
  const flow = useBookingFlow();

  const firstServiceRef = useRef<HTMLInputElement | null>(null);
  const firstSlotRef = useRef<HTMLInputElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);
  const conflictBannerRef = useRef<HTMLDivElement | null>(null);
  const errorPanelRef = useRef<HTMLDivElement | null>(null);
  const confirmHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const prevLoadStatusRef = useRef(flow.loadStatus);

  const [pendingScroll, setPendingScroll] = useState<PendingScroll | null>(null);

  const queueScroll = (target: ScrollTarget) => {
    setPendingScroll({ target, nonce: Date.now() });
  };

  // Scroll only after React commits the updated banner/error/confirmation DOM.
  useEffect(() => {
    if (!pendingScroll) return;

    const frame = window.requestAnimationFrame(() => {
      switch (pendingScroll.target) {
        case 'conflict':
          scrollAndFocus(conflictBannerRef.current, { topPadding: 20 });
          break;
        case 'error':
          scrollAndFocus(errorPanelRef.current, { topPadding: 20 });
          break;
        case 'invalid-service':
          scrollAndFocus(firstServiceRef.current, { topPadding: 88 });
          break;
        case 'invalid-slot':
          if (flow.loadStatus === 'error' && errorPanelRef.current) {
            scrollAndFocus(errorPanelRef.current, { topPadding: 20 });
          } else if (firstSlotRef.current) {
            scrollAndFocus(firstSlotRef.current, { topPadding: 88 });
          } else {
            scrollAndFocus(document.getElementById('slot-heading'), {
              topPadding: 20,
            });
          }
          break;
        case 'invalid-name':
          scrollAndFocus(nameInputRef.current, { topPadding: 88 });
          break;
        case 'invalid-phone':
          scrollAndFocus(phoneInputRef.current, { topPadding: 88 });
          break;
        case 'confirmed':
          window.scrollTo({ top: 0, behavior: 'auto' });
          confirmHeadingRef.current?.focus({ preventScroll: true });
          break;
      }
      setPendingScroll(null);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pendingScroll, flow.loadStatus]);

  // If a slot fetch fails while the user is scrolled past the slot section, bring the alert into view.
  useEffect(() => {
    const prev = prevLoadStatusRef.current;
    prevLoadStatusRef.current = flow.loadStatus;

    if (prev !== 'error' && flow.loadStatus === 'error') {
      const frame = window.requestAnimationFrame(() => {
        const panel = errorPanelRef.current;
        if (!panel) return;
        const rect = panel.getBoundingClientRect();
        const isOffScreen = rect.top < 0 || rect.bottom > window.innerHeight;
        if (isOffScreen) {
          scrollAndFocus(panel, { topPadding: 20 });
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [flow.loadStatus]);

  const handleConfirm = async () => {
    const result = await flow.submitBooking();

    if (result.outcome === 'invalid') {
      if (result.firstField === 'slot' && flow.loadStatus === 'error') {
        queueScroll('error');
        return;
      }
      const targetByField: Record<typeof result.firstField, ScrollTarget> = {
        service: 'invalid-service',
        slot: 'invalid-slot',
        name: 'invalid-name',
        phone: 'invalid-phone',
      };
      queueScroll(targetByField[result.firstField]);
      return;
    }

    if (result.outcome === 'conflict') {
      queueScroll('conflict');
      return;
    }

    if (result.outcome === 'confirmed') {
      queueScroll('confirmed');
    }
  };

  const currency = flow.bookingData?.currency ?? 'INR';
  const visitFee = flow.bookingData?.visitFee ?? 0;

  const activeErrorCount = Object.values(flow.errors).filter(Boolean).length;
  const actionFeedback = flow.slotConflict
    ? 'That slot was just taken. Pick another free time above.'
    : flow.loadStatus === 'error'
      ? 'Slots could not be loaded. Press Try again above.'
      : activeErrorCount > 0
        ? `${activeErrorCount} ${
            activeErrorCount === 1 ? 'detail needs' : 'details need'
          } attention above.`
        : null;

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
                  errorPanelRef={errorPanelRef}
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
                actionFeedback={actionFeedback}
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
