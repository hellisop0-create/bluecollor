import React from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  Hammer,
} from 'lucide-react';
import { formatStatusLabel } from '../../utils/formatters';
import { useLocale } from '../../context/LocaleContext';

export function StatusText({ status }: { status: string }) {
  const { t } = useLocale();
  const normalized = status.toLowerCase();

  let colorClass = 'text-[var(--bc-text-secondary)]';
  let Icon = Clock;

  if (
    ['approved', 'completed', 'accepted', 'active', 'confirmed', 'settled'].includes(normalized)
  ) {
    colorClass = 'text-[#00B96B]';
    Icon = CheckCircle2;
  } else if (['pending', 'open', 'quoted', 'pending_completion'].includes(normalized)) {
    colorClass = 'text-[#F5B942]';
    Icon = Clock;
  } else if (['in_progress', 'booked'].includes(normalized)) {
    colorClass = 'text-[#4DA3FF]';
    Icon = Hammer;
  } else if (['rejected', 'suspended', 'cancelled', 'declined', 'flagged'].includes(normalized)) {
    colorClass = 'text-[#EF5350]';
    Icon = XCircle;
  } else if (normalized === 'provider_not_configured' || normalized === 'unpaid') {
    colorClass = 'text-[var(--bc-text-secondary)]';
    Icon = AlertTriangle;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${colorClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{t(formatStatusLabel(status))}</span>
    </span>
  );
}

export function LevelText({ level }: { level: number }) {
  const { t } = useLocale();
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4DA3FF] whitespace-nowrap shrink-0">
      <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span className="tabular-nums">{t('Level')} {level}</span>
    </span>
  );
}
