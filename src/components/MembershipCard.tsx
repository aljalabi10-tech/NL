import { useState } from 'react';
import { Crown, Gem, RotateCcw, Shield, ShieldCheck } from 'lucide-react';
import type { ClubTier, Language } from '../types';
import { CLUB_TIERS } from '../data/membership';

interface MembershipCardProps {
  tier: ClubTier;
  memberName: string;
  memberId?: string;
  vipCarePoints: number;
  lang?: Language;
  compact?: boolean;
  interactive?: boolean;
}

const CARD_STYLES: Record<
  ClubTier,
  {
    surface: string;
    border: string;
    accentText: string;
    subText: string;
    chipBg: string;
    emblemGlow: string;
  }
> = {
  gold: {
    surface:
      'bg-[linear-gradient(135deg,#1D1407_0%,#49300F_32%,#C8943A_66%,#261808_100%)]',
    border: 'border-[#F3D185]/45',
    accentText: 'text-[#F8DC97]',
    subText: 'text-[#EBD6A8]/80',
    chipBg: 'bg-[#F3D185]/18 border-[#F3D185]/35 text-[#FBE6B3]',
    emblemGlow: 'bg-[#F3D185]/20',
  },
  silver: {
    surface:
      'bg-[linear-gradient(135deg,#1E2430_0%,#4B5565_36%,#9EAAB9_68%,#1F2633_100%)]',
    border: 'border-slate-200/45',
    accentText: 'text-slate-100',
    subText: 'text-slate-200/80',
    chipBg: 'bg-white/15 border-white/30 text-white',
    emblemGlow: 'bg-white/20',
  },
  brass: {
    surface:
      'bg-[linear-gradient(135deg,#24170D_0%,#5B3A1E_38%,#A97642_72%,#2B1A0E_100%)]',
    border: 'border-[#D7A773]/40',
    accentText: 'text-[#EBC395]',
    subText: 'text-[#DEC1A0]/80',
    chipBg: 'bg-[#D7A773]/18 border-[#D7A773]/30 text-[#F0CFA8]',
    emblemGlow: 'bg-[#D7A773]/18',
  },
};

function TierIcon({ tier, className }: { tier: ClubTier; className?: string }) {
  if (tier === 'gold') return <Crown className={className} />;
  if (tier === 'silver') return <Gem className={className} />;
  return <Shield className={className} />;
}

export function MembershipCard({
  tier,
  memberName,
  memberId = 'NL-0024-9810',
  vipCarePoints,
  lang = 'en',
  compact = false,
  interactive = true,
}: MembershipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const cfg = CLUB_TIERS[tier];
  const style = CARD_STYLES[tier];
  const displayName = lang === 'ar' ? cfg.nameAr : cfg.name;
  const displayMetal = lang === 'ar' ? cfg.metalAr : cfg.metal;

  // Deterministic simple decorative barcode pattern
  const barcode = memberId
    .split('')
    .map((ch, idx) => ((ch.charCodeAt(0) + idx * 7) % 3) + 1);

  const serial = memberId.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8).padEnd(8, '4');
  const formattedSerial = `NL · ${serial.slice(0, 4)} · ${serial.slice(4, 8)}`;

  const heightCls = compact ? 'min-h-[196px] p-5' : 'min-h-[232px] p-6 sm:p-7';

  return (
    <div className="w-full">
      <div
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? `Flip ${displayMetal} ${displayName} membership card` : undefined}
        onClick={interactive ? () => setFlipped((f) => !f) : undefined}
        onKeyDown={
          interactive
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }
            : undefined
        }
        className={`relative overflow-hidden rounded-[22px] border text-white shadow-xl transition-transform duration-300 ${style.surface} ${style.border} ${heightCls} ${
          interactive ? 'cursor-pointer hover:-translate-y-0.5' : ''
        }`}
      >
        {/* Subtle engraved architectural curves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 240"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          preserveAspectRatio="none"
        >
          <circle cx="360" cy="40" r="130" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="360" cy="40" r="92" fill="none" stroke="currentColor" strokeWidth="0.8" />
          <path d="M-20 190 Q120 120 260 195 T460 165" fill="none" stroke="currentColor" strokeWidth="0.8" />
          <line x1="0" y1="22" x2="420" y2="22" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
        </svg>

        {/* Diagonal metallic specular sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 h-48 w-48 rounded-full bg-white/10 blur-2xl"
        />

        {!flipped ? (
          <div className="relative flex h-full flex-col justify-between gap-6">
            {/* Top row */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`text-[11px] font-bold tracking-[0.22em] uppercase ${style.subText}`}>
                  NIGHTLIFE CLUB · {displayMetal}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${style.emblemGlow}`}>
                    <TierIcon tier={tier} className={`h-5 w-5 ${style.accentText}`} />
                  </div>
                  <h3 className={`font-display text-2xl font-extrabold tracking-tight ${style.accentText}`}>
                    {displayName}
                  </h3>
                </div>
              </div>

              <div className="text-right">
                <span className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums ${style.chipBg}`}>
                  −{cfg.discountPercent}%
                </span>
                {interactive && (
                  <p className={`mt-1.5 flex items-center justify-end gap-1 text-[10px] font-medium ${style.subText}`}>
                    <RotateCcw className="h-3 w-3" />
                    {lang === 'ar' ? 'اقلب' : 'Flip'}
                  </p>
                )}
              </div>
            </div>

            {/* Bottom row */}
            <div className="flex items-end justify-between gap-4 border-t border-white/15 pt-4">
              <div className="min-w-0">
                <p className={`text-[10px] font-semibold tracking-[0.18em] uppercase ${style.subText}`}>
                  {lang === 'ar' ? 'العضو' : 'Member'}
                </p>
                <p className="mt-0.5 truncate font-display text-base font-bold tracking-wide text-white">
                  {memberName || 'Guest Member'}
                </p>
                <p className={`mt-0.5 font-mono text-[11px] tracking-wider ${style.subText}`}>
                  {formattedSerial}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className={`text-[10px] font-semibold tracking-[0.16em] uppercase ${style.subText}`}>
                  {lang === 'ar' ? 'نقاط رعاية VIP' : 'VIP Care Points'}
                </p>
                <p className={`mt-0.5 font-mono text-2xl font-bold tabular-nums ${style.accentText}`}>
                  {vipCarePoints.toLocaleString()}
                </p>
                <p className={`text-[10px] font-medium ${style.subText}`}>
                  {cfg.pointsMultiplier}× {lang === 'ar' ? 'معدل الكسب' : 'earn rate'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative flex h-full flex-col justify-between gap-5">
            <div className="flex items-center justify-between">
              <p className={`text-[11px] font-bold tracking-[0.2em] uppercase ${style.accentText}`}>
                {displayMetal} {displayName} · {lang === 'ar' ? 'المزايا' : 'Active Benefits'}
              </p>
              <ShieldCheck className={`h-5 w-5 ${style.accentText}`} />
            </div>

            <ul className="space-y-1.5 text-xs leading-snug text-white/90">
              {(lang === 'ar' ? cfg.perksAr : cfg.perks).slice(0, 3).map((perk) => (
                <li key={perk} className="flex items-start gap-2">
                  <span className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-current ${style.accentText}`} />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-end justify-between gap-4 border-t border-white/15 pt-3">
              <div>
                <p className={`font-mono text-[11px] ${style.subText}`}>{formattedSerial}</p>
                <p className={`text-[10px] ${style.subText}`}>
                  {cfg.escortIncluded
                    ? lang === 'ar'
                      ? 'حارس مرافقة مجاني مشمول'
                      : 'Escort Guard included'
                    : lang === 'ar'
                      ? `مرافقة متاحة (${cfg.escortGuardFee} د.إ)`
                      : `Escort Guard rate: AED ${cfg.escortGuardFee}`}
                </p>
              </div>
              <div className="flex h-9 items-end gap-[3px] rounded-md bg-white/90 px-2 py-1.5">
                {barcode.map((w, i) => (
                  <span
                    key={i}
                    className="block h-full bg-[#120A1E]"
                    style={{ width: `${w * 2}px` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
