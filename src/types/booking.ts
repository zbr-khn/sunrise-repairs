export interface Service {
  id: string;
  name: string;
  price: number;
}

export interface Slot {
  id: string;
  date: string;
  time: string;
  free: boolean;
}

export interface BookingData {
  shop: string;
  visitFee: number;
  currency: string;
  services: Service[];
  slots: Slot[];
}

export interface DaySummary {
  date: string;
  slots: Slot[];
  freeCount: number;
  totalCount: number;
}

export interface FormErrors {
  service?: string;
  slot?: string;
  name?: string;
  phone?: string;
}

export interface ConfirmedBooking {
  reference: string;
  service: Service;
  slot: Slot;
  visitFee: number;
  currency: string;
  totalEstimate: number;
  customerName: string;
  customerPhone: string;
  confirmedAtIso: string;
}

export interface SlotConflict {
  slot: Slot;
  message: string;
}

export type LoadStatus = 'loading' | 'ready' | 'error';

export type ConfirmResult =
  | {
      status: 'confirmed';
      booking: ConfirmedBooking;
      updatedSlots: Slot[];
    }
  | {
      status: 'conflict';
      takenSlot: Slot;
      updatedSlots: Slot[];
    };
