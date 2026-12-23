import { useState } from 'react';
import {
  Check,
  Crown,
  Gem,
  Gift,
  Shield,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react';
import type {
  AppRoute,
  ClubBilling,
  ClubTier,
  Language,
  RewardClaim,
  User,
} from '../types';
import {
  CLUB_TIERS,
  CLUB_TIER_ORDER,
  VIP_REWARDS,
  getUserClubTier,
  getUserVipCarePoints,
} from '../data/membership';
import { fmtDate, fmtMoney } from '../data/seed';
import { MembershipCard } from '../components/MembershipCard';

interface ClubViewProps {
  user: User | null;
  lang: Language;
  rewardClaims: RewardClaim[];
  onSelectTier: (tier: ClubTier, billing: ClubBilling) => void;
  onClaimReward: (rewardId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function ClubView({
  user,
  lang,
  rewardClaims,
  onSelectTier,
  onClaimReward,
  onNavigate,
}: ClubViewProps) {
  const isAr = lang === 'ar';
  const currentTier = getUserClubTier(user);
  const currentPoints = getUserVipCarePoints(user);

  const [billing, setBilling] = useState<ClubBilling>(
    user?.clubBilling || 'monthly'
  );
  const [previewTier, setPreviewTier] = useState<ClubTier>(
    user ? currentTier : 'gold'
  );

  const myClaims = user
    ? rewardClaims.filter((c) => c.userId === user.id)
    : [];

  const handlePlanAction = (tier: ClubTier) => {
    if (!user) {
      onNavigate({ name: 'login' });
      return;
    }
    onSelectTier(tier, billing);
    setPreviewTier(tier);
  };

  const tierIcon = (tier: ClubTier) => {
    if (tier === 'gold') return <Crown className="h-5 w-5 text-[#C7721B] dark:text-[#F3D185]" />;
    if (tier === 'silver') return <Gem className="h-5 w-5 text-slate-600 dark:text-slate-300" />;
    return <Shield className="h-5 w-5 text-[#9A6A3A] dark:text-[#D7A773]" />;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 pb-24 sm:px-6 md:py-14 md:pb-20 lg:px-8">
      {/* Header + Interactive Card Showcase */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-bold tracking-[0.2em] text-[#C7721B] uppercase dark:text-[#E5B466]">
            {isAr ? 'برنامج العضوية والولاء' : 'NIGHTLIFE Club Membership'}
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-[#F4EFFA]">
            {isAr
              ? 'بطاقات كراون الذهبية ولاكجري الفضية وفريند النحاسية.'
              : 'Gold Crown, Silver Luxury & Brass Friend.'}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
            {isAr
              ? 'احصل على خصومات تلقائية على الحجوزات، وحارس مرافقة وحماية شخصية عند الطلب أو مجاناً، واجمع نقاط رعاية VIP واستبدلها بمزايا فورية.'
              : 'Unlock automatic booking discounts, licensed Escort Guard arrival protection, VIP Care host service, and redeemable VIP Care Points on every night out.'}
          </p>

          {/* Tier Preview Switcher */}
          <div className="mt-6 flex flex-wrap gap-2">
            {CLUB_TIER_ORDER.map((t) => {
              const cfg = CLUB_TIERS[t];
              const active = previewTier === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPreviewTier(t)}
                  className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-[#E5B466] dark:bg-[#E5B466] dark:text-[#0B0612]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-amber-200/15 dark:bg-[#120A1E] dark:text-[#CBBFDB]'
                  }`}
                >
                  <span>
                    {isAr ? `${cfg.metalAr} · ${cfg.nameAr}` : `${cfg.metal} · ${cfg.name}`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm">
            <div>
              <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                {isAr ? 'مستواك الحالي' : 'Active Tier'}
              </p>
              <p className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                {user
                  ? `${CLUB_TIERS[currentTier].metal} ${CLUB_TIERS[currentTier].name}`
                  : isAr
                    ? 'معاينة العضو'
                    : 'Sign in to join'}
              </p>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-amber-200/15" />
            <div>
              <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                {isAr ? 'نقاط رعاية VIP' : 'VIP Care Points'}
              </p>
              <p className="font-mono text-lg font-bold text-[#C7721B] tabular-nums dark:text-[#E5B466]">
                {currentPoints.toLocaleString()} pts
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="mx-auto max-w-md">
            <MembershipCard
              tier={previewTier}
              memberName={user?.name || (isAr ? 'عضو نايت لايف' : 'NIGHTLIFE Member')}
              memberId={user?.id || 'NL-CROWN-2026'}
              vipCarePoints={user ? currentPoints : previewTier === 'gold' ? 1250 : previewTier === 'silver' ? 420 : 120}
              lang={lang}
            />
            <p className="mt-3 text-center text-xs text-slate-500 dark:text-[#9386A8]">
              {isAr
                ? 'اضغط على البطاقة لقلبها وعرض المزايا ورمز الدخول السريع.'
                : 'Tap the card to flip and inspect your active benefits & entry barcode.'}
            </p>
          </div>
        </div>
      </section>

      {/* Subscription Tier Comparison */}
      <section className="mt-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-[#F4EFFA]">
              {isAr ? 'اختر اشتراك النادي' : 'Choose Your Club Tier'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#9386A8]">
              {isAr
                ? 'الخصم يطبق تلقائياً أثناء الدفع ويمكنك تغييره في أي وقت.'
                : 'Member discounts apply automatically at checkout. Switch or cancel anytime.'}
            </p>
          </div>

          <div className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1 dark:border-amber-200/15 dark:bg-[#120A1E]">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`h-9 rounded-lg px-4 text-xs font-semibold transition-colors ${
                billing === 'monthly'
                  ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                  : 'text-slate-600 dark:text-[#B6A7CA]'
              }`}
            >
              {isAr ? 'شهري' : 'Monthly'}
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`h-9 rounded-lg px-4 text-xs font-semibold transition-colors ${
                billing === 'annual'
                  ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                  : 'text-slate-600 dark:text-[#B6A7CA]'
              }`}
            >
              {isAr ? 'سنوي (وفر 17%)' : 'Annual · Save 17%'}
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {CLUB_TIER_ORDER.map((t) => {
            const cfg = CLUB_TIERS[t];
            const isCurrent = user ? currentTier === t : false;
            const isGold = t === 'gold';
            const price = billing === 'annual' ? cfg.annualPrice : cfg.monthlyPrice;
            const periodLabel =
              price === 0
                ? isAr
                  ? 'مجاني للأبد'
                  : 'Free forever'
                : billing === 'annual'
                  ? isAr
                    ? '/ سنوياً'
                    : '/ year'
                  : isAr
                    ? '/ شهرياً'
                    : '/ month';

            return (
              <article
                key={t}
                className={`flex flex-col rounded-2xl border p-6 transition-colors ${
                  isGold
                    ? 'border-[#C7721B] bg-white shadow-lg dark:border-[#E5B466]/60 dark:bg-[#170E26]'
                    : 'border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {tierIcon(t)}
                    <div>
                      <p className="text-[11px] font-bold tracking-[0.16em] text-slate-500 uppercase dark:text-[#9386A8]">
                        {isAr ? cfg.metalAr : cfg.metal}
                      </p>
                      <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-[#F4EFFA]">
                        {isAr ? cfg.nameAr : cfg.name}
                      </h3>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                    −{cfg.discountPercent}% off
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-[#B6A7CA]">
                  {isAr ? cfg.subtitleAr : cfg.subtitle}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-5 dark:border-amber-200/10">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-3xl font-extrabold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                      {price === 0 ? (isAr ? 'مجاني' : 'AED 0') : fmtMoney(price)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-[#9386A8]">
                      {periodLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#C7721B] dark:text-[#E5B466]">
                    {cfg.pointsMultiplier}× {isAr ? 'نقاط رعاية VIP' : 'VIP Care Points'}
                    {cfg.welcomeBonusPoints > 0
                      ? ` · +${cfg.welcomeBonusPoints} ${isAr ? 'نقطة هدية' : 'bonus pts'}`
                      : ''}
                  </p>
                </div>

                <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700 dark:text-[#D5C9E3]">
                  {(isAr ? cfg.perksAr : cfg.perks).map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => handlePlanAction(t)}
                  className={`mt-6 h-11 w-full rounded-xl text-sm font-semibold transition-colors ${
                    isCurrent
                      ? 'cursor-default border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : isGold
                        ? 'nl-btn-primary'
                        : 'border border-slate-300 text-slate-900 hover:bg-slate-50 dark:border-amber-200/25 dark:text-[#F4EFFA] dark:hover:bg-white/5'
                  }`}
                >
                  {isCurrent
                    ? isAr
                      ? 'الباقة الحالية'
                      : 'Active Plan'
                    : !user
                      ? isAr
                        ? 'سجل الدخول للاشتراك'
                        : `Sign In for ${cfg.name}`
                      : isAr
                        ? `التبديل إلى ${cfg.nameAr}`
                        : `Switch to ${cfg.metal} ${cfg.name}`}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Escort Guard & VIP Care Explanation */}
      <section className="mt-14 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/5 text-[#C7721B] dark:bg-amber-200/10 dark:text-[#E5B466]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                {isAr ? 'حارس المرافقة والأمن الخاص' : 'Licensed Escort Guard'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                {isAr ? 'حماية سرية من السيارة إلى الطاولة والعودة' : 'Discreet car-to-booth & departure escort'}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
            {isAr
              ? 'أضف حارس أمن مرخص إلى أي حجز في خطوة واحدة. يحصل أعضاء كراون الذهبية على المرافقة مجاناً، وأعضاء لاكجري الفضية بخصم 25%.'
              : 'Add a licensed venue security escort directly during checkout for private arrivals, celebrity guests, or late departures. Included free for Gold Crown members, AED 450 for Silver Luxury, and AED 600 for Brass Friend.'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                {isAr ? 'نقاط رعاية VIP وخدمة المضيف' : 'VIP Care Host & Points'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                {isAr ? 'اكسب النقاط مع كل سهرة واستبدلها بمزايا حقيقية' : 'Earn points every night · 10 pts = AED 10 at checkout'}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
            {isAr
              ? 'يتابع مضيف رعاية VIP وصولك وتجهيز الطاولة والعودة. يمكنك استبدال نقاط رعاية VIP مباشرة لخصم الفاتورة أو الحصول على قسائم مرافقة وفاليه.'
              : 'Every reservation earns VIP Care Points based on your tier multiplier (1× Friend, 1.5× Luxury, 2.5× Crown), plus bonus points when adding Escort Guard or VIP Care host service. Redeem directly at checkout or below.'}
          </p>
        </div>
      </section>

      {/* VIP Care Points Rewards Store */}
      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-slate-900 dark:text-[#F4EFFA]">
              <Gift className="h-5 w-5 text-[#C7721B] dark:text-[#E5B466]" />
              {isAr ? 'استبدال نقاط رعاية VIP' : 'Redeem VIP Care Points'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#9386A8]">
              {user
                ? isAr
                  ? `رصيدك المتاح: ${currentPoints.toLocaleString()} نقطة`
                  : `Available balance: ${currentPoints.toLocaleString()} VIP Care points`
                : isAr
                  ? 'سجل الدخول لاستبدال نقاطك'
                  : 'Sign in to redeem vouchers with your points'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'discover' })}
            className="h-10 rounded-xl border border-slate-300 px-4 text-xs font-semibold hover:bg-slate-50 dark:border-amber-200/20 dark:hover:bg-white/5"
          >
            {isAr ? 'احجز واكسب نقاطاً' : 'Book & Earn More'}
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VIP_REWARDS.map((rw) => {
            const canAfford = !!user && currentPoints >= rw.pointsCost;
            return (
              <article
                key={rw.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-amber-200/15 dark:bg-[#120A1E]"
              >
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-[#9386A8]">
                    {rw.category}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                    {isAr ? rw.titleAr : rw.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#B6A7CA]">
                    {isAr ? rw.descriptionAr : rw.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-amber-200/10">
                  <p className="font-mono text-sm font-bold text-[#C7721B] tabular-nums dark:text-[#E5B466]">
                    {rw.pointsCost} pts
                  </p>
                  <button
                    type="button"
                    disabled={!!user && !canAfford}
                    onClick={() =>
                      user ? onClaimReward(rw.id) : onNavigate({ name: 'login' })
                    }
                    className={`mt-2.5 h-9 w-full rounded-xl text-xs font-semibold transition-colors ${
                      !user || canAfford
                        ? 'nl-btn-primary'
                        : 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400 dark:border-amber-200/10 dark:bg-[#0B0514] dark:text-[#6E6282]'
                    }`}
                  >
                    {!user
                      ? isAr
                        ? 'تسجيل الدخول'
                        : 'Sign In'
                      : canAfford
                        ? isAr
                          ? 'استبدال الآن'
                          : 'Redeem Reward'
                        : isAr
                          ? 'نقاط غير كافية'
                          : `Need ${rw.pointsCost - currentPoints} more`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Claimed Vouchers */}
        {myClaims.length > 0 && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 dark:border-amber-200/15 dark:bg-[#120A1E]">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
              <Ticket className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {isAr ? 'قسائمك النشطة' : 'Your Claimed Vouchers'}
            </h3>
            <div className="mt-3 divide-y divide-slate-100 dark:divide-amber-200/10">
              {myClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-[#F4EFFA]">
                      {claim.rewardTitle}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                      {fmtDate(claim.createdAt)} · {claim.pointsCost} pts redeemed
                    </p>
                  </div>
                  <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-slate-900 dark:border-amber-200/20 dark:bg-[#0B0514] dark:text-[#E5B466]">
                    {claim.voucherCode}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
