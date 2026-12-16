import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, X } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useLocale } from '../../context/LocaleContext';

export function LoginRequiredModal() {
  const { t } = useLocale();
  const { loginModalOpen, closeLoginRequiredModal } = useMarketplace();
  const navigate = useNavigate();

  if (!loginModalOpen) return null;

  const handleGoToLogin = () => {
    closeLoginRequiredModal(false);
    navigate('/login');
  };

  const handleGoToSignup = () => {
    closeLoginRequiredModal(false);
    navigate('/register');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#08090B]/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-required-title"
      onClick={() => closeLoginRequiredModal(true)}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-[#222327] border border-[#36373B] p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#292A2E] border border-[#36373B] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#2684FF]" />
            </div>
            <h2
              id="login-required-title"
              className="text-lg font-bold text-[#FFFFFF]"
            >
              {t('Login Required')}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => closeLoginRequiredModal(true)}
            aria-label={t('Cancel')}
            className="p-2 rounded-xl text-[#A7A7AD] hover:text-[#FFFFFF] hover:bg-[#292A2E] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#A7A7AD] leading-relaxed">
          {t('Please log in or create an account first to start conversations and contact professionals.')}
        </p>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleGoToLogin}
            className="w-full min-h-[44px] rounded-xl bg-[#2684FF] hover:bg-[#3D92FF] text-[#FFFFFF] text-sm font-semibold transition-colors cursor-pointer"
          >
            {t('Log In')}
          </button>
          <button
            type="button"
            onClick={handleGoToSignup}
            className="w-full min-h-[44px] rounded-xl bg-[#292A2E] hover:bg-[#32343A] border border-[#36373B] text-[#FFFFFF] text-sm font-semibold transition-colors cursor-pointer"
          >
            {t('Sign Up')}
          </button>
          <button
            type="button"
            onClick={() => closeLoginRequiredModal(true)}
            className="w-full min-h-[40px] rounded-xl text-[#A7A7AD] hover:text-[#FFFFFF] text-xs font-medium transition-colors cursor-pointer"
          >
            {t('Cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}
