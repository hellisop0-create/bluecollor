
import React, { useState } from 'react';
import { reload } from 'firebase/auth';
import { Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Briefcase,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import {
  registerWithEmail,
  signInWithGoogleAccount,
  ensureUserProfile,
  getUserProfile,
  logoutUser,
} from '../../services/auth/authService';
import { isValidEmail } from '../../utils/validation';
import { usePostAuthRedirect } from '../../hooks/usePostAuthRedirect';
import { useLocale } from '../../context/LocaleContext';

type SignupRole = 'customer' | 'professional';

export function RegisterPage() {
  const { t } = useLocale();
  const { setPendingSignupRole, refreshProfile, firebaseUser, userProfile, loadingProfile } = useAuth();

  const [selectedRole, setSelectedRole] = useState<SignupRole>('customer');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+33');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [checkingSignup, setCheckingSignup] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);

  const phoneCountryOptions = [
    { value: '+33', label: '🇫🇷 +33 France' },
    { value: '+44', label: '🇬🇧 +44 United Kingdom' },
    { value: '+1', label: '🇺🇸 +1 United States / Canada' },
    { value: '+92', label: '🇵🇰 +92 Pakistan' },
    { value: '+91', label: '🇮🇳 +91 India' },
    { value: '+971', label: '🇦🇪 +971 UAE' },
    { value: '+49', label: '🇩🇪 +49 Germany' },
    { value: '+34', label: '🇪🇸 +34 Spain' },
    { value: '+39', label: '🇮🇹 +39 Italy' },
    { value: '+61', label: '🇦🇺 +61 Australia' },
  ];

  phoneCountryOptions.push(
    { value: '+20', label: '+20 Egypt' }, { value: '+27', label: '+27 South Africa' },
    { value: '+30', label: '+30 Greece' }, { value: '+31', label: '+31 Netherlands' },
    { value: '+32', label: '+32 Belgium' }, { value: '+41', label: '+41 Switzerland' },
    { value: '+43', label: '+43 Austria' }, { value: '+45', label: '+45 Denmark' },
    { value: '+46', label: '+46 Sweden' }, { value: '+47', label: '+47 Norway' },
    { value: '+48', label: '+48 Poland' }, { value: '+52', label: '+52 Mexico' },
    { value: '+55', label: '+55 Brazil' }, { value: '+56', label: '+56 Chile' },
    { value: '+57', label: '+57 Colombia' }, { value: '+60', label: '+60 Malaysia' },
    { value: '+62', label: '+62 Indonesia' }, { value: '+63', label: '+63 Philippines' },
    { value: '+65', label: '+65 Singapore' }, { value: '+66', label: '+66 Thailand' },
    { value: '+81', label: '+81 Japan' }, { value: '+82', label: '+82 South Korea' },
    { value: '+86', label: '+86 China' }, { value: '+90', label: '+90 Turkey' },
    { value: '+94', label: '+94 Sri Lanka' }, { value: '+98', label: '+98 Iran' },
    { value: '+212', label: '+212 Morocco' }, { value: '+213', label: '+213 Algeria' },
    { value: '+216', label: '+216 Tunisia' }, { value: '+234', label: '+234 Nigeria' },
    { value: '+254', label: '+254 Kenya' }, { value: '+351', label: '+351 Portugal' },
    { value: '+352', label: '+352 Luxembourg' }, { value: '+353', label: '+353 Ireland' },
    { value: '+358', label: '+358 Finland' }, { value: '+380', label: '+380 Ukraine' },
    { value: '+420', label: '+420 Czech Republic' }, { value: '+421', label: '+421 Slovakia' },
    { value: '+7', label: '+7 Russia / Kazakhstan' }, { value: '+966', label: '+966 Saudi Arabia' },
    { value: '+971', label: '+971 UAE' }, { value: '+974', label: '+974 Qatar' },
    { value: '+998', label: '+998 Uzbekistan' }
  );

  const needsProfileCompletion = Boolean(firebaseUser?.emailVerified && !loadingProfile && !userProfile);
  usePostAuthRedirect(checkingSignup || verificationPending || needsProfileCompletion);
  const handleVerifiedEmailContinue = async () => {
    setError('');
    if (!firebaseUser) {
      setError('Please sign in again after verifying your email.');
      return;
    }

    setLoading(true);
    try {
      await reload(firebaseUser);
      if (!firebaseUser.emailVerified) {
        setError('Email is not verified yet. Open the verification link from your inbox, then try again.');
        return;
      }
      await firebaseUser.getIdToken(true);
      setPendingSignupRole(selectedRole);
      await refreshProfile();
      const savedProfile = await getUserProfile(firebaseUser.uid);
      if (!savedProfile) {
        setError('Email verified, but the account profile could not be saved. Please try again; if this keeps happening, the Firebase project owner needs to check Firestore access.');
        return;
      }
      if (savedProfile.role !== selectedRole) {
        const existingRole = savedProfile.role === 'professional' ? 'Worker' : 'Client';
        const requestedRole = selectedRole === 'professional' ? 'Worker' : 'Client';
        setError(`This email already has a ${existingRole} profile. Signup cannot change it to ${requestedRole}; use a new email or ask an admin to change the existing account.`);
        return;
      }
      setVerificationPending(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check email verification.');
    } finally {
      setLoading(false);
    }
  };
  // Google Signup
  const handleGoogleSignUp = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    setCheckingSignup(true);

    try {
      setPendingSignupRole(selectedRole);
      const user = await signInWithGoogleAccount();
      const profile = await ensureUserProfile(user, {
        role: selectedRole,
        country: 'France',
      });

      if (profile.role !== selectedRole) {
        await logoutUser();
        await refreshProfile();
        const existingRole = profile.role === 'professional' ? 'Worker' : 'Client';
        const requestedRole = selectedRole === 'professional' ? 'Worker' : 'Client';
        setError(`This Google account already has a ${existingRole} profile. Signup as ${requestedRole} requires a different account or an admin role change.`);
        return;
      }

      await refreshProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-up failed.');
    } finally {
      setCheckingSignup(false);
      setLoading(false);
    }
  };
  // Email Signup
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError('');
    setNotice('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    const normalizedPhone = phone.replace(/\D/g, '');
    const fullPhone = normalizedPhone ? `${countryCode}${normalizedPhone}` : '';
    if (fullPhone && !/^\+\d{7,15}$/.test(fullPhone)) {
      setError('Please enter a valid phone number with the selected country code.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      setPendingSignupRole(selectedRole);

      const user = await registerWithEmail({
        email,
        password,
        fullName,
        phone: fullPhone,
        country: 'France',
        role: selectedRole,
      });

      if (!user.emailVerified) {
        setVerificationPending(true);
        setNotice(
          'Account created! Please verify your email address using the link sent to your inbox.'
        );
        return;
      }

      await refreshProfile();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to create account.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[480px] mx-auto px-3.5 sm:px-6 pt-5 pb-10">
      <div className="bc-surface rounded-2xl p-6 sm:p-7 space-y-5">

        {/* Heading */}
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[var(--bc-text-primary)]">
            Create an Account
          </h1>

          <p className="text-xs text-[var(--bc-text-secondary)]">
            Join Kaarshud and get started today.
          </p>
        </div>

        {/* Account Type Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[var(--bc-text-secondary)]">
            {t('I want to join as a')}
          </label>

          <div className="grid grid-cols-2 gap-3">

            {/* Client */}
            <button
              type="button"
              disabled={loading}
              onClick={() => setSelectedRole('customer')}
              aria-pressed={selectedRole === 'customer'}
              className={`relative p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                selectedRole === 'customer'
                  ? 'border-[#2684FF] bg-[#2684FF]/10'
                  : 'border-[var(--bc-border)] hover:border-[#2684FF]/50'
              }`}
            >
              {selectedRole === 'customer' && (
                <CheckCircle2 className="absolute top-3 right-3 w-4 h-4 text-[#2684FF]" />
              )}

              <UserIcon
                className={`w-6 h-6 mb-3 ${
                  selectedRole === 'customer'
                    ? 'text-[#2684FF]'
                    : 'text-[var(--bc-text-secondary)]'
                }`}
              />

              <p className="font-bold text-sm text-[var(--bc-text-primary)]">
                {t('Client')}
              </p>

              <p className="text-[11px] leading-relaxed text-[var(--bc-text-secondary)] mt-1">
                {t('I want to hire professionals.')}
              </p>
            </button>

            {/* Worker */}
            <button
              type="button"
              disabled={loading}
              onClick={() => setSelectedRole('professional')}
              aria-pressed={selectedRole === 'professional'}
              className={`relative p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                selectedRole === 'professional'
                  ? 'border-[#2684FF] bg-[#2684FF]/10'
                  : 'border-[var(--bc-border)] hover:border-[#2684FF]/50'
              }`}
            >
              {selectedRole === 'professional' && (
                <CheckCircle2 className="absolute top-3 right-3 w-4 h-4 text-[#2684FF]" />
              )}

              <Briefcase
                className={`w-6 h-6 mb-3 ${
                  selectedRole === 'professional'
                    ? 'text-[#2684FF]'
                    : 'text-[var(--bc-text-secondary)]'
                }`}
              />

              <p className="font-bold text-sm text-[var(--bc-text-primary)]">
                {t('Worker')}
              </p>

              <p className="text-[11px] leading-relaxed text-[var(--bc-text-secondary)] mt-1">
                {t('I want to find jobs.')}
              </p>
            </button>

          </div>
        </div>

        {/* Google Signup */}
        <button
          type="button"
          onClick={handleGoogleSignUp}
          disabled={loading}
          className="bc-btn-secondary w-full flex items-center justify-center gap-3 px-4 py-3 min-h-[44px] rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-50"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.14H1.02v3.14C3.05 21.2 7.23 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.03 14.03A7.22 7.22 0 0 1 4.65 12c0-.71.13-1.4.38-2.03V6.83H1.02A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.02 5.17l4.01-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.23 0 3.05 2.8 1.02 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.97-5.22z"
            />
          </svg>

          <span>{t('Continue with Google')}</span>
        </button>

        {/* Divider */}
        <div className="relative flex items-center py-0.5">
          <div className="flex-1 border-t border-[var(--bc-border)]" />

          <span className="px-3 text-xs text-[var(--bc-text-secondary)]">
            {t('or with email')}
          </span>

          <div className="flex-1 border-t border-[var(--bc-border)]" />
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Full Name */}
          <div>
            <label className="block text-xs font-medium text-[var(--bc-text-secondary)] mb-1.5">
              {t('Full Name')}
            </label>

            <div className="relative">
              <UserIcon className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--bc-text-secondary)]" />

              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t('Your full name')}
                className="bc-input bc-input-icon"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-[var(--bc-text-secondary)] mb-1.5">
              {t('Email')}
            </label>

            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--bc-text-secondary)]" />

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="bc-input bc-input-icon"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-medium text-[var(--bc-text-secondary)] mb-1.5">
              {t('Phone Number')}
            </label>

            <div className="grid grid-cols-[minmax(132px,0.85fr)_1.15fr] gap-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                aria-label="Country calling code"
                className="bc-input w-full cursor-pointer"
              >
                {phoneCountryOptions.map((option) => (
                  <option key={`${option.value}-${option.label}`} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--bc-text-secondary)]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="6 12 34 56 78"
                  className="bc-input bc-input-icon"
                />
              </div>
            </div>
          </div>

          {/* Passwords */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">

            <div>
              <label className="block text-xs font-medium text-[var(--bc-text-secondary)] mb-1.5">
                {t('Password')}
              </label>

              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--bc-text-secondary)]" />

                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('Min 6 characters')}
                  className="bc-input bc-input-icon"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--bc-text-secondary)] mb-1.5">
                {t('Confirm Password')}
              </label>

              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--bc-text-secondary)]" />

                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t('Repeat password')}
                  className="bc-input bc-input-icon"
                />
              </div>
            </div>

          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#EF5350]/10 border border-[#EF5350]/30 text-xs text-[#EF5350]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t(error)}</span>
            </div>
          )}

          {/* Notice */}
          {notice && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#00B96B]/10 border border-[#00B96B]/30 text-xs text-[#00B96B]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t(notice)}</span>
            </div>
          )}

          {(verificationPending || needsProfileCompletion) && (
            <button
              type="button"
              onClick={handleVerifiedEmailContinue}
              disabled={loading}
              className="bc-btn-secondary w-full px-4 py-3 min-h-[44px] rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {loading ? t('Checking email...') : (verificationPending ? t("I've verified my email") : t('Finish account setup'))}
            </button>
          )}
          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="bc-btn-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl disabled:opacity-50 text-sm font-semibold cursor-pointer"
          >
            <span>
              {loading ? t('Creating account...') : t('Create Account')}
            </span>

            <ArrowRight className="w-4 h-4" />
          </button>

        </form>

        {/* Footer */}
        <div className="pt-3 border-t border-[var(--bc-border)] text-center">
          <p className="text-xs text-[var(--bc-text-secondary)]">
            {t('Already have an account?')}{' '}
            <Link
              to="/login"
              className="text-[#2684FF] hover:underline font-medium"
            >
              {t('Log In')}
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
