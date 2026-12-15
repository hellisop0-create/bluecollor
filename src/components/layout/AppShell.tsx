import React from 'react';
import { Link } from 'react-router-dom';
import { BrandWordmark } from '../common/Logo';
import { MobileBottomNav } from '../navigation/MobileBottomNav';
import { FloatingChatButton } from '../navigation/FloatingChatButton';
import { DesktopChatDock } from '../chat/DesktopChatDock';
import { LoginRequiredModal } from '../modals/LoginRequiredModal';

export function AppShell({
  children,
}: {
  children: React.ReactNode;
  hideFooter?: boolean;
}) {
  return (
    <div className="min-h-screen flex flex-col bc-app-bg text-[var(--bc-text-primary)]">
      {/* Minimal top-left logo only — no traditional header, nav links, or top-right actions */}
      <div className="w-full max-w-[1120px] mx-auto px-3.5 sm:px-6 pt-3 safe-top">
        <Link to="/" aria-label="Blue Collor Home" className="inline-flex items-center">
          <BrandWordmark size="sm" />
        </Link>
      </div>

      <main className="flex-1 pb-24">{children}</main>

      <FloatingChatButton />
      <MobileBottomNav />
      <DesktopChatDock />
      <LoginRequiredModal />
    </div>
  );
}
