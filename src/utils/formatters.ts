import type { DaySummary, Slot } from '../types/booking';

const TIME_ZONE = 'Asia/Kolkata';

const currencyFormatterCache = new Map<string, Intl.NumberFormat>();

export function formatCurrency(amount: number, currency = 'INR'): string {
  let formatter = currencyFormatterCache.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    });
    currencyFormatterCache.set(currency, formatter);
  }
  return formatter.format(amount);
}

function parseIsoDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00+05:30`);
}

export function formatShortWeekday(dateStr: string): string {
  return parseIsoDate(dateStr).toLocaleDateString('en-IN', {
    weekday: 'short',
    timeZone: TIME_ZONE,
  });
}

export function formatDayMonth(dateStr: string): string {
  return parseIsoDate(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: TIME_ZONE,
  });
}

export function formatFullDate(dateStr: string): string {
  return parseIsoDate(dateStr).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TIME_ZONE,
  });
}

export function formatSlotTime(time24: string): string {
  const parts = time24.split(':');
  const hour = Number(parts[0]);
  const minute = Number(parts[1] ?? 0);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return time24;
  }
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const minText = String(minute).padStart(2, '0');
  return `${hour12}:${minText} ${period}`;
}

export function formatPhoneDisplay(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, '').slice(-10);
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return rawDigits;
}

export function groupSlotsByDay(slots: Slot[]): DaySummary[] {
  const byDate = new Map<string, Slot[]>();

  for (const slot of slots) {
    const existing = byDate.get(slot.date);
    if (existing) {
      existing.push(slot);
    } else {
      byDate.set(slot.date, [slot]);
    }
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, daySlots]) => {
      const sorted = [...daySlots].sort((a, b) => a.time.localeCompare(b.time));
      const freeCount = sorted.filter((slot) => slot.free).length;
      return {
        date,
        slots: sorted,
        freeCount,
        totalCount: sorted.length,
      };
    });
}

export function findNextAvailableDate(
  days: DaySummary[],
  fromDate: string,
): DaySummary | undefined {
  const startIndex = days.findIndex((day) => day.date === fromDate);
  if (startIndex >= 0) {
    const later = days.slice(startIndex + 1).find((day) => day.freeCount > 0);
    if (later) return later;
  }
  return days.find((day) => day.date !== fromDate && day.freeCount > 0);
}

export function findNextFreeSlot(
  slots: Slot[],
  excludeSlotId: string,
  preferredDate: string,
): Slot | undefined {
  const sameDay = slots.find(
    (slot) => slot.date === preferredDate && slot.free && slot.id !== excludeSlotId,
  );
  if (sameDay) return sameDay;
  return slots.find((slot) => slot.free && slot.id !== excludeSlotId);
}
