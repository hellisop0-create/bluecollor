import React from 'react';
import { X, MapPin, Briefcase } from 'lucide-react';
import { JobRequest } from '../../types/marketplace';
import { ResilientImage } from '../common/ResilientImage';
import { formatRelativeTime } from '../../utils/formatters';

interface CustomerProfileModalProps {
  customer: {
    id: string;
    name: string;
    photo?: string;
    location: string;
  } | null;
  openJobs: JobRequest[];
  onClose: () => void;
}

export function CustomerProfileModal({
  customer,
  openJobs,
  onClose,
}: CustomerProfileModalProps) {
  if (!customer) return null;

  const initials = (customer.name || 'C')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const customerOpenJobs = openJobs.filter((j) => j.customerId === customer.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-profile-modal-title"
    >
      <div className="w-full sm:max-w-md bg-[var(--bc-bg-secondary)] border border-[var(--bc-border)] rounded-t-2xl sm:rounded-2xl p-5 space-y-4 max-h-[85dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-[var(--bc-border)] bg-[var(--bc-bg-card)] shrink-0 flex items-center justify-center text-sm font-semibold text-[#2684FF]">
              {customer.photo ? (
                <ResilientImage
                  src={customer.photo}
                  alt={customer.name}
                  fallbackLabel={initials}
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="min-w-0">
              <h2
                id="customer-profile-modal-title"
                className="text-base font-semibold text-[var(--bc-text-primary)] truncate"
              >
                {customer.name}
              </h2>
              <p className="inline-flex items-center gap-1 text-xs text-[var(--bc-text-secondary)] mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#2684FF]" />
                <span>{customer.location}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="min-w-[40px] min-h-[40px] rounded-xl text-[var(--bc-text-secondary)] hover:text-[var(--bc-text-primary)] hover:bg-[var(--bc-bg-elevated)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="pt-3 border-t border-[var(--bc-border)] space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--bc-text-secondary)]">
            <Briefcase className="w-3.5 h-3.5 text-[#2684FF]" />
            <span>Open Job Requests ({customerOpenJobs.length})</span>
          </div>

          {customerOpenJobs.length === 0 ? (
            <p className="text-xs text-[var(--bc-text-secondary)]">
              No active open job listings.
            </p>
          ) : (
            <div className="space-y-2">
              {customerOpenJobs.map((j) => (
                <div
                  key={j.id}
                  className="bg-[var(--bc-bg-card)] border border-[var(--bc-border)] rounded-xl p-3 space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--bc-text-primary)]">
                      {j.title}
                    </p>
                    <span className="text-[11px] text-[var(--bc-text-secondary)] shrink-0">
                      {formatRelativeTime(j.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--bc-text-secondary)]">
                    {j.categoryName} · {j.approximateLocation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
