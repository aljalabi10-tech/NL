import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2, Search, X } from 'lucide-react';
import {
  CURRENCIES,
  CURRENCY_CODES,
  CURRENCY_REGIONS,
  type CurrencyCode,
  type CurrencyRegion,
} from '../data/currency';

interface CurrencySwitcherProps {
  currency: CurrencyCode;
  onChangeCurrency: (next: CurrencyCode) => void;
  compact?: boolean;
}

export function CurrencySwitcher({
  currency,
  onChangeCurrency,
  compact = false,
}: CurrencySwitcherProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | CurrencyRegion>('All');
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => searchRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const filteredCodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRENCY_CODES.filter((code) => {
      const cfg = CURRENCIES[code];
      if (regionFilter !== 'All' && cfg.region !== regionFilter) return false;
      if (!q) return true;
      return `${code} ${cfg.label} ${cfg.symbol} ${cfg.region}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, regionFilter]);

  const activeCfg = CURRENCIES[currency] || CURRENCIES.AED;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Select currency (current ${activeCfg.code})`}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white font-mono text-xs font-bold text-slate-800 transition-colors hover:border-[#C7721B] hover:bg-slate-50 dark:border-amber-200/15 dark:bg-[#140B21] dark:text-[#F5DC9F] dark:hover:border-[#E5B466]/60 dark:hover:bg-[#1E1130] ${
          compact ? 'h-10 px-2.5' : 'h-10 px-3'
        }`}
      >
        <Globe2 className="h-3.5 w-3.5 text-[#C7721B] dark:text-[#E5B466]" />
        <span>{activeCfg.code}</span>
        {!compact && (
          <span className="hidden text-[11px] font-normal text-slate-500 sm:inline dark:text-[#C8B9A6]">
            {activeCfg.symbol}
          </span>
        )}
        <ChevronDown className="h-3 w-3 opacity-70" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Worldwide Currency Selector"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#C79338]/30 bg-white shadow-2xl dark:bg-[#10081B]"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-amber-200/12">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C79338]/15 text-[#B8791E] dark:text-[#E5B466]">
                  <Globe2 className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F7F1E6]">
                    Worldwide Currencies ({CURRENCY_CODES.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-[#9E8FB5]">
                    All venue tables, advisor guides, and shop prices convert instantly.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close currency picker"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-amber-200/15 dark:hover:bg-white/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 border-b border-slate-100 px-5 py-3.5 dark:border-amber-200/10">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search currency code or name (USD, Euro, Yen, Riyal...)"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 outline-none focus:border-[#C7721B] dark:border-amber-200/15 dark:bg-[#090411] dark:text-[#F7F1E6]"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {(['All', ...CURRENCY_REGIONS] as const).map((reg) => {
                  const active = regionFilter === reg;
                  return (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setRegionFilter(reg)}
                      className={`h-8 shrink-0 whitespace-nowrap rounded-lg border px-3 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-[#E5B466] dark:bg-[#E5B466] dark:text-[#0B0612]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-amber-200/15 dark:bg-[#140B21] dark:text-[#C8B9A6]'
                      }`}
                    >
                      {reg}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-2 overflow-y-auto p-5 sm:grid-cols-2">
              {filteredCodes.length === 0 ? (
                <p className="col-span-full py-10 text-center text-sm text-slate-500 dark:text-[#9E8FB5]">
                  No currency matched “{query}”.
                </p>
              ) : (
                filteredCodes.map((code) => {
                  const cfg = CURRENCIES[code];
                  const selected = code === currency;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        onChangeCurrency(code);
                        setOpen(false);
                      }}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        selected
                          ? 'border-[#C7721B] bg-amber-50/70 dark:border-[#E5B466] dark:bg-[#211334]'
                          : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white dark:border-amber-200/12 dark:bg-[#140B21] dark:hover:border-[#E5B466]/45'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-slate-900 dark:text-[#F5DC9F]">
                            {cfg.code}
                          </span>
                          <span className="font-mono text-xs text-[#B8791E] dark:text-[#E5B466]">
                            {cfg.symbol}
                          </span>
                        </div>
                        <p className="truncate text-xs text-slate-600 dark:text-[#B9AACB]">
                          {cfg.label} · {cfg.region}
                        </p>
                      </div>
                      {selected && (
                        <Check className="h-4 w-4 shrink-0 text-[#C7721B] dark:text-[#E5B466]" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
