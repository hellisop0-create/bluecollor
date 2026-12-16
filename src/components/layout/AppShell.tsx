
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandWordmark } from '../common/Logo';
import { MobileBottomNav } from '../navigation/MobileBottomNav';
import { FloatingChatButton } from '../navigation/FloatingChatButton';
import { DesktopChatDock } from '../chat/DesktopChatDock';
import { LoginRequiredModal } from '../modals/LoginRequiredModal';
import { useLocale } from '../../context/LocaleContext';

export function AppShell({
  children,
}: {
  children: React.ReactNode;
  hideFooter?: boolean;
}) {
  const { language, setLanguage, t } = useLocale();
  const [open, setOpen] = useState(false);
  const [locationError, setLocationError] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    const handleLocationError = (event: Event) => {
      setLocationError((event as CustomEvent<string>).detail);
    };

    window.addEventListener('kaarshud:location-error', handleLocationError);
    return () => window.removeEventListener('kaarshud:location-error', handleLocationError);
  }, []);
  const languages = [
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'Français' },
  ];

  const selectedLanguage =
    languages.find((item) => item.value === language) || languages[0];

  return (
    <div className="min-h-screen flex flex-col bc-app-bg text-[var(--bc-text-primary)]">
      <div className="w-full max-w-[1120px] mx-auto px-3.5 sm:px-6 pt-3 safe-top flex items-center justify-between">
        <Link
          to="/"
          aria-label={t('Kaarshud Home')}
          className="inline-flex items-center"
        >
          <BrandWordmark size="sm" />
        </Link>

        <div className="relative w-[145px]" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setOpen((previous) => !previous)}
            aria-haspopup="listbox"
            aria-expanded={open}
            className="bc-dropdown-trigger"
          >
            <span>{selectedLanguage.label}</span>

            <svg
              className={`bc-dropdown-chevron w-4 h-4 ${
                open ? 'rotate-180' : ''
              }`}
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="m5 7.5 5 5 5-5" />
            </svg>
          </button>

          {open && (
            <div
              className="bc-dropdown-menu"
              role="listbox"
              aria-label="Select language"
            >
              {languages.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  role="option"
                  aria-selected={language === item.value}
                  onClick={() => {
                    setLanguage(item.value as 'en' | 'fr');
                    setOpen(false);
                  }}
                  className="bc-dropdown-option"
                >
                  <span>{item.label}</span>

                  {language === item.value && (
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="m4 10 4 4 8-8" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <main className="flex-1 pb-24">{children}</main>

      <FloatingChatButton />
      <MobileBottomNav />
      <DesktopChatDock />
      {locationError && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="location-error-title"
          onClick={() => setLocationError('')}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[var(--bc-border)] bg-[var(--bc-bg-card)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-500/10 text-[var(--bc-error)]">
              <span className="text-xl font-bold" aria-hidden="true">!</span>
            </div>
            <h2 id="location-error-title" className="text-lg font-bold text-[var(--bc-text-primary)]">
              Location unavailable
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--bc-text-secondary)]">{locationError}</p>
            <button
              type="button"
              onClick={() => setLocationError('')}
              className="mt-5 w-full rounded-xl bg-[var(--bc-cta-bg)] px-4 py-3 text-sm font-semibold text-[var(--bc-cta-text)]"
            >
              OK
            </button>
          </div>
        </div>
      )}
      <LoginRequiredModal />
    </div>
  );
}
