import type { BookingData, ConfirmResult, Service, Slot } from '../types/booking';
import { formatPhoneDisplay } from '../utils/formatters';

const FETCH_DELAY_MS = 1000;
const CONFIRM_DELAY_MS = 650;
const FETCH_FAILURE_RATE = 0.25;
const REFERENCE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * In-memory mock server state for this browser session.
 * Keeps taken slots consistent across retries and confirmations.
 */
const serverTakenSlotIds = new Set<string>();
let cachedData: BookingData | null = null;
let hasTriggeredInitialConflict = false;

function cryptoRandomFraction(): number {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0] / 0x100000000;
}

export function createBookingReference(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let raw = '';
  for (let i = 0; i < bytes.length; i += 1) {
    raw += REFERENCE_ALPHABET[bytes[i] % REFERENCE_ALPHABET.length];
  }
  return `SR-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

function waitWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }

    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function isValidService(value: unknown): value is Service {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price)
  );
}

function isValidSlot(value: unknown): value is Slot {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.date === 'string' &&
    typeof item.time === 'string' &&
    typeof item.free === 'boolean'
  );
}

function parseBookingData(raw: unknown): BookingData {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('Booking data format is invalid.');
  }
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.shop !== 'string' ||
    typeof obj.visitFee !== 'number' ||
    !Number.isFinite(obj.visitFee) ||
    typeof obj.currency !== 'string' ||
    !Array.isArray(obj.services) ||
    !Array.isArray(obj.slots) ||
    !obj.services.every(isValidService) ||
    !obj.slots.every(isValidSlot)
  ) {
    throw new Error('Booking data is missing required fields.');
  }

  return {
    shop: obj.shop,
    visitFee: obj.visitFee,
    currency: obj.currency,
    services: obj.services,
    slots: obj.slots,
  };
}

function applyServerReservations(slots: Slot[]): Slot[] {
  return slots.map((slot) => ({
    ...slot,
    free: slot.free && !serverTakenSlotIds.has(slot.id),
  }));
}

/**
 * Loads services and slots from /data/booking-data.json.
 * Waits 1 second and fails roughly 1 time in 4 so slow and failed states are real.
 */
export async function fetchBookingData(signal?: AbortSignal): Promise<BookingData> {
  await waitWithAbort(FETCH_DELAY_MS, signal);

  if (cryptoRandomFraction() < FETCH_FAILURE_RATE) {
    throw new Error(
      'Could not load visit slots right now. Check your connection and try again.',
    );
  }

  const dataUrl = `${import.meta.env.BASE_URL}data/booking-data.json`;
  const response = await fetch(dataUrl, {
    signal,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Could not reach the slot schedule. Please try again.');
  }

  const json: unknown = await response.json();
  const parsed = parseBookingData(json);
  cachedData = parsed;

  return {
    ...parsed,
    slots: applyServerReservations(parsed.slots),
  };
}

/**
 * Simulates checking slot availability on the server immediately before confirming.
 * The first confirmation attempt in a session simulates another customer taking the
 * slot moments earlier so the conflict recovery path is always demonstrable without
 * adding fake debug toggles to the customer screen.
 */
export async function confirmBookingSlot(params: {
  service: Service;
  slot: Slot;
  visitFee: number;
  currency: string;
  customerName: string;
  customerPhone: string;
}): Promise<ConfirmResult> {
  await waitWithAbort(CONFIRM_DELAY_MS);

  const baseSlots = cachedData?.slots ?? [];
  const currentSlot = baseSlots.find((item) => item.id === params.slot.id);
  const alreadyTaken =
    !currentSlot || !currentSlot.free || serverTakenSlotIds.has(params.slot.id);

  if (alreadyTaken || !hasTriggeredInitialConflict) {
    hasTriggeredInitialConflict = true;
    serverTakenSlotIds.add(params.slot.id);
    const updatedSlots = applyServerReservations(baseSlots);
    const takenSlot = updatedSlots.find((item) => item.id === params.slot.id) ?? {
      ...params.slot,
      free: false,
    };

    return {
      status: 'conflict',
      takenSlot,
      updatedSlots,
    };
  }

  serverTakenSlotIds.add(params.slot.id);
  const updatedSlots = applyServerReservations(baseSlots);

  return {
    status: 'confirmed',
    updatedSlots,
    booking: {
      reference: createBookingReference(),
      service: params.service,
      slot: { ...params.slot, free: false },
      visitFee: params.visitFee,
      currency: params.currency,
      totalEstimate: params.service.price + params.visitFee,
      customerName: params.customerName.trim(),
      customerPhone: formatPhoneDisplay(params.customerPhone),
      confirmedAtIso: new Date().toISOString(),
    },
  };
}
