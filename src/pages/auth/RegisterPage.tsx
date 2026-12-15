
import React, { useState } from 'react';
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
} from '../../services/auth/authService';
import { isValidEmail } from '../../utils/validation';
import { usePostAuthRedirect } from '../../hooks/usePostAuthRedirect';

type SignupRole = 'customer' | 'professional';

// Automatically detect country using public IP
async function detectUserCountry(): Promise<string> {
  try {
    const response = await fetch('https://ipapi.co/json/');

    if (!response.ok) {
      throw new Error('Country detection failed');
    }

    const data: { country_name?: string } = await response.json();

    return data.country_name?.trim() || 'Unknown';
  } catch (error) {
    console.error('Country detection error:', error);
    return 'Unknown';
  }
}

export function RegisterPage() {
  const { setPendingSignupRole, refreshProfile } = useAuth();

  const [selectedRole, setSelectedRole] = useState<SignupRole>('customer');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  usePostAuthRedirect(false);

  // Google Signup
  const handleGoogleSignUp = async () => {
    setError('');
    setNotice('');
    setLoading(true);

    try {
      const detectedCountry = await detectUserCountry();

      setPendingSignupRole(selectedRole);

      const user = await signInWithGoogleAccount();

      await ensureUserProfile(user, {
        role: selectedRole,
        country: detectedCountry,
      });

      await refreshProfile();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Google sign-up failed.'
      );
    } finally {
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
      const detectedCountry = await detectUserCountry();

      setPendingSignupRole(selectedRole);

      const user = await registerWithEmail({
        email,
        password,
        fullName,
        phone,
        country: detectedCountry,
        role: selectedRole,
      });

      if (!user.emailVerified) {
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
            Join BlueCollor and get started today.
          </p>
        </div>

        {/* Account Type Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[var(--bc-text-secondary)]">
            I want to join as a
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
                Client
              </p>

              <p className="text-[11px] leading-relaxed text-[var(--bc-text-secondary)] mt-1">
                I want to hire professionals.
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
                Worker
              </p>

              <p className="text-[11px] leading-relaxed text-[var(--bc-text-secondary)] mt-1">
                I want to find jobs.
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

          <span>Continue with Google</span>
        </button>

        {/* Divider */}
        <div className="relative flex items-center py-0.5">
          <div className="flex-1 border-t border-[var(--bc-border)]" />

          <span className="px-3 text-xs text-[var(--bc-text-secondary)]">
            or with email
          </span>

          <div className="flex-1 border-t border-[var(--bc-border)]" />
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Full Name */}
          <div>
            <label className="block text-xs font-medium text-[var(--bc-text-secondary)] mb-1.5">
              Full Name
            </label>

            <div className="relative">
              <UserIcon className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--bc-text-secondary)]" />

              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="bc-input bc-input-icon"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-[var(--bc-text-secondary)] mb-1.5">
              Email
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
              Phone Number
            </label>

            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--bc-text-secondary)]" />

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className="bc-input bc-input-icon"
              />
            </div>
          </div>

          {/* Passwords */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">

            <div>
              <label className="block text-xs font-medium text-[var(--bc-text-secondary)] mb-1.5">
                Password
              </label>

              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--bc-text-secondary)]" />

                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="bc-input bc-input-icon"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--bc-text-secondary)] mb-1.5">
                Confirm Password
              </label>

              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-[var(--bc-text-secondary)]" />

                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="bc-input bc-input-icon"
                />
              </div>
            </div>

          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#EF5350]/10 border border-[#EF5350]/30 text-xs text-[#EF5350]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Notice */}
          {notice && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#00B96B]/10 border border-[#00B96B]/30 text-xs text-[#00B96B]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="bc-btn-primary w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl disabled:opacity-50 text-sm font-semibold cursor-pointer"
          >
            <span>
              {loading ? 'Creating account...' : 'Create Account'}
            </span>

            <ArrowRight className="w-4 h-4" />
          </button>

        </form>

        {/* Footer */}
        <div className="pt-3 border-t border-[var(--bc-border)] text-center">
          <p className="text-xs text-[var(--bc-text-secondary)]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-[#2684FF] hover:underline font-medium"
            >
              Log In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
