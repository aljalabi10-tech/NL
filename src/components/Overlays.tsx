import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Flame, Info, X, XCircle } from 'lucide-react';
import type { Booking, SparklerConfig, ToastMessage, Venue } from '../types';
import { fmtDateTime, fmtMoney } from '../data/seed';
import { SparklerOverlay } from './SparklerOverlay';

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div
      className="pointer-events-none fixed right-4 bottom-20 z-50 flex max-w-sm flex-col gap-2.5 md:right-6 md:bottom-6"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-lg transition-all dark:border-amber-200/20 dark:bg-[#170D26] dark:text-[#F4EFFA]"
        >
          <span className="mt-0.5 shrink-0">
            {t.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            ) : t.type === 'error' ? (
              <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
            ) : (
              <Info className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            {t.title && <p className="text-sm font-semibold">{t.title}</p>}
            <p className="text-xs leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
              {t.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-amber-200/20 dark:bg-[#140B21] dark:text-[#F4EFFA]`}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-amber-200/15 dark:text-[#B6A7CA] dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Deterministic QR-style pass SVG generated from booking ID */
export function QrPassModal({
  booking,
  venue,
  onClose,
}: {
  booking: Booking | null;
  venue: Venue | null;
  onClose: () => void;
}) {
  const [sparklerOpen, setSparklerOpen] = useState(false);

  const matrix = useMemo(() => {
    const seedStr = booking?.id || 'nl';
    let hash = 0;
    for (let i = 0; i < seedStr.length; i += 1) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
    }
    const size = 13;
    const grid: boolean[] = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const isCorner =
          (r < 4 && c < 4) ||
          (r < 4 && c >= size - 4) ||
          (r >= size - 4 && c < 4);
        if (isCorner) {
          const lr = r < 4 ? r : r - (size - 4);
          const lc = c < 4 ? c : c - (size - 4);
          const border = lr === 0 || lr === 3 || lc === 0 || lc === 3;
          const center = lr === 1.5 || (lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2);
          grid.push(border || center);
        } else {
          hash = (hash * 1664525 + 1013904223) >>> 0;
          grid.push((hash & 3) !== 0 && (hash & 1) === 0 ? true : (r + c + (hash & 7)) % 2 === 0);
        }
      }
    }
    return { size, grid };
  }, [booking?.id]);

  if (!booking || !venue) return null;

  const perGuest = Math.ceil(booking.total / Math.max(booking.partySize, 1));
  const sparklerCfg: SparklerConfig | null =
    booking.sparklerConfig?.enabled
      ? booking.sparklerConfig
      : booking.celebrationAddon
        ? {
            enabled: true,
            message: `TABLE ${booking.tableLabel} · VIP`,
            style: 'gold_fountain',
            intensity: 'showstopper',
            bottleCount: 2,
          }
        : null;

  return (
    <>
      <Modal open title="Digital Entry Pass" onClose={onClose} maxWidth="max-w-sm">
        <div className="text-center">
          <p className="text-xs font-medium text-slate-500 dark:text-[#9386A8]">
            {venue.city} · {venue.area}
          </p>
          <h4 className="mt-1 font-display text-2xl font-bold">{venue.name}</h4>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#CBBFDB]">
            Table {booking.tableLabel} · {fmtDateTime(booking.date)}
          </p>

          <div className="mx-auto my-6 inline-block rounded-2xl border border-slate-200 bg-white p-4">
            <div
              className="grid gap-1"
              style={{
                gridTemplateColumns: `repeat(${matrix.size}, minmax(0, 1fr))`,
                width: 184,
                height: 184,
              }}
            >
              {matrix.grid.map((filled, idx) => (
                <span
                  key={idx}
                  className={filled ? 'rounded-[2px] bg-[#120A1E]' : 'bg-white'}
                />
              ))}
            </div>
          </div>

          <p className="font-mono text-sm font-semibold tracking-wider text-amber-700 tabular-nums dark:text-[#E5B466]">
            {booking.id.toUpperCase()}
          </p>

          <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 py-3 text-center dark:divide-amber-200/15 dark:border-amber-200/15 dark:bg-[#0D0616]">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-[#9386A8]">Guests</p>
              <p className="mt-0.5 text-sm font-bold tabular-nums">{booking.partySize}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-[#9386A8]">Total</p>
              <p className="mt-0.5 text-sm font-bold tabular-nums">{fmtMoney(booking.total)}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-[#9386A8]">Per Guest</p>
              <p className="mt-0.5 text-sm font-bold tabular-nums">{fmtMoney(perGuest)}</p>
            </div>
          </div>

          {sparklerCfg && (
            <button
              type="button"
              onClick={() => setSparklerOpen(true)}
              className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-[#180E27] text-xs font-bold text-[#F6D797] transition-colors hover:bg-[#24143B]"
            >
              <Flame className="h-4 w-4 text-[#E5B466]" />
              Launch Digital Sparkler Show
            </button>
          )}

          <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-[#9386A8]">
            Present this pass at the host stand upon arrival. Valid ID required (21+).
          </p>
          <button
            type="button"
            onClick={onClose}
            className="nl-btn-primary mt-5 h-11 w-full rounded-xl text-sm"
          >
            Done
          </button>
        </div>
      </Modal>
      {sparklerCfg && (
        <SparklerOverlay
          open={sparklerOpen}
          config={sparklerCfg}
          venueName={venue.name}
          tableLabel={booking.tableLabel}
          onClose={() => setSparklerOpen(false)}
        />
      )}
    </>
  );
}
