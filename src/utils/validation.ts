import type { FormErrors } from '../types/booking';

export const MAX_NAME_LENGTH = 80;
export const MAX_PHONE_INPUT_LENGTH = 20;

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function validateBookingFields(input: {
  serviceId: string | null;
  slotId: string | null;
  name: string;
  phone: string;
}): FormErrors {
  const errors: FormErrors = {};

  if (!input.serviceId) {
    errors.service = 'Pick the appliance you want checked.';
  }

  if (!input.slotId) {
    errors.slot = 'Pick an available visit time.';
  }

  const trimmedName = input.name.trim();
  if (trimmedName.length === 0) {
    errors.name = 'Enter your full name.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Enter at least 2 characters for your name.';
  } else if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.name = `Keep your name under ${MAX_NAME_LENGTH} characters.`;
  }

  const trimmedPhone = input.phone.trim();
  const normalized = normalizeIndianMobile(trimmedPhone);
  const startsValid =
    normalized.length === 10 &&
    normalized[0] >= '6' &&
    normalized[0] <= '9';

  if (trimmedPhone.length === 0) {
    errors.phone = 'Enter a 10-digit mobile number.';
  } else if (normalized.length !== 10 || !startsValid) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6 to 9).';
  }

  return errors;
}
