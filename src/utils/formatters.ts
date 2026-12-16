import { CURRENCY_CONFIG, MARKET_CONFIG } from '../config/marketplace';
import { FirestoreTimestampLike } from '../types/marketplace';

function getAppLocale(): string {
  try {
    return localStorage.getItem('bluecollor-language') === 'fr' ? 'fr-FR' : 'en-IE';
  } catch {
    return 'en-IE';
  }
}

export function toJsDate(value?: FirestoreTimestampLike | Date | null): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof (value as FirestoreTimestampLike).toDate === 'function') {
    return (value as FirestoreTimestampLike).toDate();
  }
  return null;
}

export function formatRelativeTime(value?: FirestoreTimestampLike | Date | null): string {
  const isFrench = getAppLocale() === 'fr-FR';
  const date = toJsDate(value);
  if (!date) return isFrench ? 'À l’instant' : 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return isFrench ? 'À l’instant' : 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return isFrench ? `Il y a ${diffMin} min` : `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return isFrench ? `Il y a ${diffHr} h` : `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return isFrench ? `Il y a ${diffDays} j` : `${diffDays}d ago`;
  return date.toLocaleDateString(getAppLocale(), {
    month: 'short',
    day: 'numeric',
    timeZone: MARKET_CONFIG.timezone,
  });
}

export function formatDateTime(value?: FirestoreTimestampLike | Date | null): string {
  const date = toJsDate(value);
  if (!date) return '—';
  return date.toLocaleString(getAppLocale(), {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: MARKET_CONFIG.timezone,
  });
}

export function formatCurrency(
  amount: number,
  options?: { fromCents?: boolean }
): string {
  const majorAmount = options?.fromCents ? amount / 100 : amount;
  const hasDecimals = Math.abs(majorAmount % 1) > 0.001;
  return new Intl.NumberFormat(getAppLocale(), {
    style: 'currency',
    currency: CURRENCY_CONFIG.currency,
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(majorAmount);
}

export function formatEuroFromCents(cents: number): string {
  return formatCurrency(cents, { fromCents: true });
}

export function formatDistanceKm(distanceKm: number): string {
  return `${distanceKm.toFixed(1)} ${MARKET_CONFIG.distanceUnit}`;
}

export function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
