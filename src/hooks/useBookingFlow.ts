import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { confirmBookingSlot, fetchBookingData } from '../api/bookingApi';
import type {
  BookingData,
  ConfirmedBooking,
  FormErrors,
  LoadStatus,
  SlotConflict,
} from '../types/booking';
import {
  findNextAvailableDate,
  findNextFreeSlot,
  formatDayMonth,
  formatFullDate,
  formatShortWeekday,
  formatSlotTime,
  groupSlotsByDay,
} from '../utils/formatters';
import { validateBookingFields } from '../utils/validation';

const DRAFT_STORAGE_KEY = 'sunrise_repairs_booking_draft_v1';

interface StoredDraft {
  name?: string;
  phone?: string;
  serviceId?: string | null;
}

function readStoredDraft(): StoredDraft {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return {};
    const obj = parsed as Record<string, unknown>;
    return {
      name: typeof obj.name === 'string' ? obj.name.slice(0, 80) : undefined,
      phone: typeof obj.phone === 'string' ? obj.phone.slice(0, 20) : undefined,
      serviceId: typeof obj.serviceId === 'string' ? obj.serviceId : null,
    };
  } catch {
    return {};
  }
}

function writeStoredDraft(draft: StoredDraft): void {
  try {
    window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

function clearStoredDraft(): void {
  try {
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions.
  }
}

export function useBookingFlow() {
  const initialDraft = useMemo(() => readStoredDraft(), []);

  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [bookingData, setBookingData] = useState<BookingData | null>(null);

  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    initialDraft.serviceId ?? null,
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState<string>(initialDraft.name ?? '');
  const [customerPhone, setCustomerPhone] = useState<string>(initialDraft.phone ?? '');

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [slotConflict, setSlotConflict] = useState<SlotConflict | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmedBooking | null>(null);
  const [statusMessage, setStatusMessage] = useState('Loading available visit slots.');

  const activeAbortRef = useRef<AbortController | null>(null);
  const hasLoadedOnceRef = useRef(false);

  // Persist typed details in session storage so nothing typed is lost on retries or refreshes.
  useEffect(() => {
    if (confirmation) return;
    writeStoredDraft({
      name: customerName,
      phone: customerPhone,
      serviceId: selectedServiceId,
    });
  }, [customerName, customerPhone, selectedServiceId, confirmation]);

  const loadSchedule = useCallback(async (isRetry = false) => {
    activeAbortRef.current?.abort();
    const controller = new AbortController();
    activeAbortRef.current = controller;

    setLoadStatus('loading');
    setLoadError(null);
    setStatusMessage(
      isRetry ? 'Retrying to load visit slots.' : 'Loading available visit slots.',
    );

    try {
      const data = await fetchBookingData(controller.signal);
      if (controller.signal.aborted) return;

      hasLoadedOnceRef.current = true;
      setBookingData(data);
      setLoadStatus('ready');

      const grouped = groupSlotsByDay(data.slots);
      setSelectedDate((current) => {
        if (current && grouped.some((day) => day.date === current)) {
          return current;
        }
        return grouped[0]?.date ?? null;
      });

      setSelectedSlotId((current) => {
        if (!current) return null;
        const stillFree = data.slots.some((slot) => slot.id === current && slot.free);
        return stillFree ? current : null;
      });

      const freeTotal = data.slots.filter((slot) => slot.free).length;
      setStatusMessage(
        `${freeTotal} free visit ${freeTotal === 1 ? 'slot' : 'slots'} loaded across ${grouped.length} days.`,
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Could not load visit slots right now. Please try again.';
      setLoadStatus('error');
      setLoadError(message);
      setStatusMessage(message);
    }
  }, []);

  useEffect(() => {
    void loadSchedule(false);
    return () => {
      activeAbortRef.current?.abort();
    };
  }, [loadSchedule]);

  const days = useMemo(
    () => (bookingData ? groupSlotsByDay(bookingData.slots) : []),
    [bookingData],
  );

  const selectedService = useMemo(
    () => bookingData?.services.find((s) => s.id === selectedServiceId) ?? null,
    [bookingData, selectedServiceId],
  );

  const activeDay = useMemo(
    () => days.find((day) => day.date === selectedDate) ?? days[0] ?? null,
    [days, selectedDate],
  );

  const selectedSlot = useMemo(
    () => bookingData?.slots.find((slot) => slot.id === selectedSlotId) ?? null,
    [bookingData, selectedSlotId],
  );

  const nextAvailableDay = useMemo(
    () => (activeDay ? findNextAvailableDate(days, activeDay.date) : undefined),
    [days, activeDay],
  );

  const suggestedSlotAfterConflict = useMemo(() => {
    if (!slotConflict || !bookingData) return undefined;
    return findNextFreeSlot(
      bookingData.slots,
      slotConflict.slot.id,
      slotConflict.slot.date,
    );
  }, [slotConflict, bookingData]);

  const selectService = useCallback((serviceId: string) => {
    setSelectedServiceId(serviceId);
    setErrors((prev) => (prev.service ? { ...prev, service: undefined } : prev));
  }, []);

  const selectDate = useCallback((date: string) => {
    setSelectedDate(date);
    setSelectedSlotId((current) => {
      if (!current || !bookingData) return null;
      const stillOnDateAndFree = bookingData.slots.some(
        (slot) => slot.id === current && slot.date === date && slot.free,
      );
      return stillOnDateAndFree ? current : null;
    });
    const day = days.find((item) => item.date === date);
    if (day) {
      const label = `${formatShortWeekday(date)} ${formatDayMonth(date)}`;
      setStatusMessage(
        day.freeCount === 0
          ? `${label}: no free slots remaining.`
          : `${label}: ${day.freeCount} free ${day.freeCount === 1 ? 'slot' : 'slots'}.`,
      );
    }
  }, [bookingData, days]);

  const selectSlot = useCallback((slotId: string) => {
    setSelectedSlotId(slotId);
    setSlotConflict(null);
    setErrors((prev) => (prev.slot ? { ...prev, slot: undefined } : prev));
  }, []);

  const updateName = useCallback((value: string) => {
    setCustomerName(value);
    setErrors((prev) => (prev.name ? { ...prev, name: undefined } : prev));
  }, []);

  const updatePhone = useCallback((value: string) => {
    setCustomerPhone(value);
    setErrors((prev) => (prev.phone ? { ...prev, phone: undefined } : prev));
  }, []);

  const jumpToSlot = useCallback((slotId: string) => {
    const target = bookingData?.slots.find((item) => item.id === slotId && item.free);
    if (!target) return;
    setSelectedDate(target.date);
    setSelectedSlotId(target.id);
    setSlotConflict(null);
    setErrors((prev) => (prev.slot ? { ...prev, slot: undefined } : prev));
    setStatusMessage(
      `Selected ${formatSlotTime(target.time)} on ${formatFullDate(target.date)}.`,
    );
  }, [bookingData]);

  const submitBooking = useCallback(async (): Promise<
    | { outcome: 'invalid'; firstField: keyof FormErrors }
    | { outcome: 'conflict' }
    | { outcome: 'confirmed' }
    | { outcome: 'blocked' }
  > => {
    if (isSubmitting) return { outcome: 'blocked' };

    const nextErrors = validateBookingFields({
      serviceId: bookingData?.services.some((s) => s.id === selectedServiceId)
        ? selectedServiceId
        : null,
      slotId:
        bookingData?.slots.some((slot) => slot.id === selectedSlotId && slot.free)
          ? selectedSlotId
          : null,
      name: customerName,
      phone: customerPhone,
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const order: (keyof FormErrors)[] = ['service', 'slot', 'name', 'phone'];
      const firstField = order.find((key) => Boolean(nextErrors[key])) ?? 'name';
      const count = Object.keys(nextErrors).length;
      setStatusMessage(
        `${count} ${count === 1 ? 'detail needs' : 'details need'} attention before confirming.`,
      );
      return { outcome: 'invalid', firstField };
    }

    if (!bookingData || !selectedService || !selectedSlot) {
      setStatusMessage('Load visit slots before confirming your booking.');
      return { outcome: 'blocked' };
    }

    setIsSubmitting(true);
    setSlotConflict(null);
    setStatusMessage('Checking slot availability and confirming your visit.');

    try {
      const result = await confirmBookingSlot({
        service: selectedService,
        slot: selectedSlot,
        visitFee: bookingData.visitFee,
        currency: bookingData.currency,
        customerName,
        customerPhone,
      });

      setBookingData((prev) =>
        prev ? { ...prev, slots: result.updatedSlots } : prev,
      );

      if (result.status === 'conflict') {
        setSelectedSlotId(null);
        const dayText = `${formatShortWeekday(result.takenSlot.date)} ${formatDayMonth(
          result.takenSlot.date,
        )}`;
        const timeText = formatSlotTime(result.takenSlot.time);
        const message = `${timeText} on ${dayText} was just booked by someone else. Your name, phone number, and service are still saved.`;
        setSlotConflict({ slot: result.takenSlot, message });
        setStatusMessage(message);
        return { outcome: 'conflict' };
      }

      clearStoredDraft();
      setConfirmation(result.booking);
      setErrors({});
      setSlotConflict(null);
      setStatusMessage(`Booking confirmed. Reference ${result.booking.reference}.`);
      return { outcome: 'confirmed' };
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isSubmitting,
    bookingData,
    selectedServiceId,
    selectedSlotId,
    selectedService,
    selectedSlot,
    customerName,
    customerPhone,
  ]);

  const startAnotherBooking = useCallback(() => {
    setConfirmation(null);
    setSelectedSlotId(null);
    setSlotConflict(null);
    setErrors({});
    setCustomerName('');
    setCustomerPhone('');
    setSelectedServiceId(null);
    clearStoredDraft();
    setStatusMessage('Ready for a new booking.');
  }, []);

  return {
    loadStatus,
    loadError,
    hasLoadedOnce: hasLoadedOnceRef.current,
    bookingData,
    days,
    activeDay,
    selectedServiceId,
    selectedService,
    selectedDate,
    selectedSlotId,
    selectedSlot,
    nextAvailableDay,
    customerName,
    customerPhone,
    errors,
    isSubmitting,
    slotConflict,
    suggestedSlotAfterConflict,
    confirmation,
    statusMessage,
    retryLoad: () => void loadSchedule(true),
    selectService,
    selectDate,
    selectSlot,
    updateName,
    updatePhone,
    jumpToSlot,
    submitBooking,
    startAnotherBooking,
  };
}
