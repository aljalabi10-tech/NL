import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { Language } from '../types';
import { calculateAge } from '../data/commerce';
import { BrandMark } from './BrandMark';

interface AgeGateModalProps {
  open: boolean;
  lang: Language;
  onConfirm: (dob: string) => void;
}

export function AgeGateModal({ open, lang, onConfirm }: AgeGateModalProps) {
  const isAr = lang === 'ar';
  const [dob, setDob] = useState('1998-05-15');
  const [error, setError] = useState('');
  const [blocked, setBlocked] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dob) {
      setError(
        isAr
          ? 'يرجى إدخال تاريخ ميلادك للمتابعة.'
          : 'Please enter your date of birth to continue.'
      );
      return;
    }
    const age = calculateAge(dob);
    if (age < 21) {
      setBlocked(true);
      setError(
        isAr
          ? 'عذراً، هذا التطبيق ومتاجر السيجار والتبغ والأماكن مخصصة فقط لمن هم بعمر 21 عاماً فأكثر.'
          : 'Sorry, NIGHTLIFE, venues, cigar, and tobacco shops are strictly restricted to guests aged 21 and older.'
      );
      return;
    }
    setBlocked(false);
    setError('');
    onConfirm(dob);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#06030C]/90 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl border border-amber-200/25 bg-white p-7 text-center shadow-2xl dark:bg-[#120A1E] sm:p-8">
        <div className="mx-auto flex w-fit flex-col items-center">
          <BrandMark size={48} />
          <p className="mt-2 font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-[#F4EFFA]">
            NIGHT<span className="text-[#C7721B] dark:text-[#E5B466]">LIFE</span>
          </p>
        </div>

        <div className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-bold tracking-[0.2em] text-[#C7721B] uppercase dark:text-[#E5B466]">
          <ShieldCheck className="h-4 w-4" />
          {isAr ? 'مخصص للبالغين 21+' : '21+ Age Verification'}
        </div>

        <h1
          id="age-gate-title"
          className="mt-2 font-display text-2xl font-extrabold text-slate-900 dark:text-[#F4EFFA]"
        >
          {isAr ? 'هل عمرك 21 عاماً أو أكثر؟' : 'Confirm you are 21 or older'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#B6A7CA]">
          {isAr
            ? 'أدخل تاريخ ميلادك قبل التصفح أو الحجز أو الشراء من متاجر السيجار والتبغ والأماكن الليلية.'
            : 'Please enter your date of birth before interacting with NIGHTLIFE venues, cigar shops, tobacco shops, or deliveries.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
          <div>
            <label
              htmlFor="age-gate-dob"
              className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#CBBFDB]"
            >
              {isAr ? 'تاريخ الميلاد' : 'Date of Birth'}
            </label>
            <input
              id="age-gate-dob"
              type="date"
              required
              max={new Date().toISOString().slice(0, 10)}
              value={dob}
              onChange={(e) => {
                setDob(e.target.value);
                setError('');
                setBlocked(false);
              }}
              className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 text-sm font-medium text-slate-900 dark:border-amber-200/20 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={blocked}
            className="nl-btn-primary h-12 w-full rounded-xl text-sm disabled:opacity-50"
          >
            {isAr ? 'أؤكد أن عمري 21+ — ادخل' : 'I am 21+ — Enter NIGHTLIFE'}
          </button>
        </form>

        <p className="mt-4 text-[11px] text-slate-500 dark:text-[#8E81A2]">
          {isAr
            ? 'يتم التحقق من الهوية عند دخول الأماكن وعند تسليم منتجات السيجار والتبغ.'
            : 'ID verification is required upon venue entry and delivery of cigar & tobacco items.'}
        </p>
      </div>
    </div>
  );
}
