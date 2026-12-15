import React from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';

interface ApplicationReviewModalProps {
  open: boolean;
  onContinue: () => void;
}

export function ApplicationReviewModal({ open, onContinue }: ApplicationReviewModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#060A11]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-review-title"
    >
      <div className="max-w-md w-full bc-surface-elevated rounded-2xl p-8 text-center bc-blue-glow space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#2684FF]/25 to-[#4DA3FF]/10 border border-[#4DA3FF]/30 text-[#8CC8FF] flex items-center justify-center">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 id="app-review-title" className="text-2xl font-bold text-[var(--bc-text-primary)]">
            Application Under Review
          </h2>
          <p className="text-sm text-[var(--bc-text-secondary)] leading-relaxed">
            Thank you for applying to join Blue Collor. Our verification team is inspecting your
            credentials and qualification documents. You can track your review status from your
            dashboard while we complete verification.
          </p>
        </div>
        <button
          type="button"
          onClick={onContinue}
          className="bc-btn-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl text-sm font-semibold cursor-pointer"
        >
          <span>Go to Professional Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
