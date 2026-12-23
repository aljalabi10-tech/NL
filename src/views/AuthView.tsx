import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import type { User, UserRole } from '../types';
import { calculateAge } from '../data/commerce';
import { COUNTRIES, maskPhone } from '../data/seed';
import { BrandMark } from '../components/BrandMark';

interface AuthViewProps {
  users: User[];
  defaultDob?: string;
  onSignInUser: (user: User) => void;
  onCreateUser: (
    phone: string,
    role: 'guest' | 'owner' | 'provider',
    name: string,
    dob: string
  ) => User;
  onToast: (message: string, type?: 'success' | 'error' | 'info', title?: string) => void;
}

type AuthStep = 'phone' | 'otp' | 'role';

export function AuthView({
  users,
  defaultDob = '1998-05-15',
  onSignInUser,
  onCreateUser,
  onToast,
}: AuthViewProps) {
  const [step, setStep] = useState<AuthStep>('phone');
  const [countryCode, setCountryCode] = useState('+971');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [dob, setDob] = useState(defaultDob);
  const [fullPhone, setFullPhone] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const startOtpFlow = (phone: string) => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setFullPhone(phone);
    setGeneratedCode(code);
    setOtp(['', '', '', '', '', '']);
    setError('');
    setResendTimer(30);
    setStep('otp');
    onToast(`SMS OTP sent to ${maskPhone(phone)}`, 'info', 'Phone verification');
    setTimeout(() => inputRefs.current[0]?.focus(), 80);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phoneDigits.replace(/\D/g, '');
    if (digits.length < 7) {
      setError('Enter a valid phone number (at least 7 digits).');
      return;
    }
    if (!dob || calculateAge(dob) < 21) {
      setError('You must be at least 21 years old to register or sign in.');
      return;
    }
    const dialPrefix = countryCode.split('-')[0];
    startOtpFlow(`${dialPrefix}${digits}`);
  };

  const handleOtpChange = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    setError('');
    if (digit && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, i) => {
      next[i] = ch;
    });
    setOtp(next);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = otp.join('');
    if (entered !== generatedCode) {
      setError('Incorrect 6-digit SMS code. Check the demo code below.');
      return;
    }
    const existing = users.find((u) => u.phone === fullPhone);
    if (existing) {
      if (existing.status === 'suspended') {
        setError('This account is currently suspended. Contact support.');
        return;
      }
      onSignInUser(existing);
    } else {
      setStep('role');
      setError('');
    }
  };

  const handleSelectRole = (role: 'guest' | 'owner' | 'provider') => {
    if (!dob || calculateAge(dob) < 21) {
      setError('Date of birth must confirm you are 21+ years old.');
      return;
    }
    const fallbackName =
      role === 'owner'
        ? 'New Venue Owner'
        : role === 'provider'
          ? 'New Service Provider'
          : 'New Customer';
    const created = onCreateUser(
      fullPhone,
      role,
      displayName.trim() || fallbackName,
      dob
    );
    onSignInUser(created);
  };

  const handleDemoLogin = (role: UserRole) => {
    const phoneMap: Record<UserRole, string> = {
      guest: '+971502222222',
      owner: '+971501111111',
      provider: '+971505551101',
      admin: '+971500000000',
    };
    const match = users.find((u) => u.phone === phoneMap[role]);
    if (!match) {
      onToast('Demo account unavailable', 'error');
      return;
    }
    onSignInUser(match);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10 pb-24 md:py-16 md:pb-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm dark:border-amber-200/18 dark:bg-[#120A1E] sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandMark size={44} />
          <p className="mt-2 font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-[#F4EFFA]">
            NIGHT<span className="text-[#C7721B] dark:text-[#E5B466]">LIFE</span>
          </p>
        </div>

        {step === 'phone' && (
          <form onSubmit={handleSendOtp} className="mt-6">
            <h1 className="text-center font-display text-2xl font-bold text-slate-900 dark:text-[#F4EFFA]">
              SMS OTP Sign In (21+)
            </h1>
            <p className="mt-1.5 text-center text-sm text-slate-600 dark:text-[#9386A8]">
              Phone number &amp; date of birth only. Verified exclusively via one-time SMS OTP — no passwords or email required.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200">
                {error}
              </div>
            )}

            <div className="mt-5 space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  Mobile Number (SMS OTP)
                </label>
                <div className="grid grid-cols-[112px_1fr] gap-2.5">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.flag} {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    required
                    value={phoneDigits}
                    onChange={(e) => setPhoneDigits(e.target.value)}
                    placeholder="50 123 4567"
                    autoComplete="tel"
                    className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-dob"
                  className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
                >
                  Date of Birth (Must be 21+)
                </label>
                <input
                  id="auth-dob"
                  type="date"
                  required
                  max={new Date().toISOString().slice(0, 10)}
                  value={dob}
                  onChange={(e) => {
                    setDob(e.target.value);
                    setError('');
                  }}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="nl-btn-primary mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm"
            >
              Send SMS OTP Code
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="my-6 flex items-center gap-3 text-xs text-slate-500 dark:text-[#9386A8]">
              <span className="h-px flex-1 bg-slate-200 dark:bg-amber-200/12" />
              <span>Instant demo accounts</span>
              <span className="h-px flex-1 bg-slate-200 dark:bg-amber-200/12" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { role: 'guest' as UserRole, label: 'Customer', sub: 'Crown Card' },
                { role: 'owner' as UserRole, label: 'Owner', sub: 'Venues' },
                { role: 'provider' as UserRole, label: 'Provider', sub: 'Escort' },
                { role: 'admin' as UserRole, label: 'Admin', sub: 'Admin Bag' },
              ].map((demo) => (
                <button
                  key={demo.role}
                  type="button"
                  onClick={() => handleDemoLogin(demo.role)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-3 text-center transition-colors hover:border-[#C7721B] hover:bg-amber-50/50 dark:border-amber-200/15 dark:bg-[#0B0514] dark:hover:border-[#E5B466] dark:hover:bg-white/5"
                >
                  <span className="block text-xs font-bold text-slate-900 dark:text-[#F4EFFA]">
                    {demo.label}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-slate-500 dark:text-[#9386A8]">
                    {demo.sub}
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-[#9386A8]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Strictly 21+ · SMS OTP verification only
            </p>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="mt-5">
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-[#9386A8] dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Change phone number
            </button>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F4EFFA]">
              Enter SMS OTP Code
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-[#9386A8]">
              6-digit one-time code sent via SMS to{' '}
              <strong className="font-mono text-slate-900 dark:text-[#E5B466]">
                {maskPhone(fullPhone)}
              </strong>
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200">
                {error}
              </div>
            )}

            <div className="my-6 flex justify-center gap-2" onPaste={handleOtpPaste}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  type="tel"
                  maxLength={1}
                  inputMode="numeric"
                  aria-label={`Code digit ${i + 1}`}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !otp[i] && i > 0) {
                      inputRefs.current[i - 1]?.focus();
                    }
                  }}
                  className="h-13 w-11 rounded-xl border border-slate-300 bg-slate-50 text-center font-display text-xl font-bold text-slate-900 dark:border-amber-200/20 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={otp.some((d) => !d)}
              className="nl-btn-primary h-12 w-full rounded-xl text-sm"
            >
              Verify SMS Code
            </button>

            <div className="mt-4 text-center">
              <button
                type="button"
                disabled={resendTimer > 0}
                onClick={() => startOtpFlow(fullPhone)}
                className="text-xs font-semibold text-[#C7721B] disabled:text-slate-400 dark:text-[#E5B466]"
              >
                {resendTimer > 0
                  ? `Resend SMS in ${resendTimer}s`
                  : "Didn't receive SMS? Resend OTP"}
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-dashed border-amber-500/45 bg-amber-50/70 px-4 py-3 text-center text-xs text-amber-900 dark:border-[#E5B466]/40 dark:bg-[#E5B466]/10 dark:text-[#F4DFB8]">
              Demo SMS OTP code:{' '}
              <button
                type="button"
                onClick={() => setOtp(generatedCode.split(''))}
                className="ml-1 font-mono text-sm font-bold tracking-widest underline"
              >
                {generatedCode}
              </button>
              <span className="mt-0.5 block text-[11px] opacity-80">
                Tap the code to auto-fill
              </span>
            </div>
          </form>
        )}

        {step === 'role' && (
          <div className="mt-6">
            <h2 className="text-center font-display text-2xl font-bold text-slate-900 dark:text-[#F4EFFA]">
              Complete Registration
            </h2>
            <p className="mt-1.5 text-center text-sm text-slate-600 dark:text-[#9386A8]">
              Verified 21+ via SMS OTP. Choose your account type.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200">
                {error}
              </div>
            )}

            <div className="mt-5">
              <label
                htmlFor="signup-name"
                className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Layla Mansoor"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
              />
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => handleSelectRole('guest')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-[#C7721B] dark:border-amber-200/15 dark:bg-[#0B0514] dark:hover:border-[#E5B466]"
              >
                <p className="font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                  Customer
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                  Book tables, shop Cigar/Tobacco/Local Stores &amp; unlock Club Card rewards.
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleSelectRole('owner')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-[#C7721B] dark:border-amber-200/15 dark:bg-[#0B0514] dark:hover:border-[#E5B466]"
              >
                <p className="font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                  Venue Owner
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                  Manage live floor plans, menus, DJ schedules, and bookings.
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleSelectRole('provider')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition-colors hover:border-[#C7721B] dark:border-amber-200/15 dark:bg-[#0B0514] dark:hover:border-[#E5B466]"
              >
                <p className="font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                  Service Provider
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                  Offer Escort Guard security, VIP Chauffeur, Delivery, or Sommelier services.
                </p>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
