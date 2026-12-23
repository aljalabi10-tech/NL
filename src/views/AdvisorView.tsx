import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Globe2,
  MapPin,
  MessageSquarePlus,
  Search,
  Star,
  ThumbsUp,
  Trophy,
} from 'lucide-react';
import type { AppRoute, Language, User, Venue } from '../types';
import type { AdvisorReview } from '../data/reviews';
import { GLOBAL_GUIDE_SPOTS } from '../data/geo';
import { getVenuePhoto } from '../data/media';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';
import { fmtDate } from '../data/seed';
import { ArabianDivider, LuxuryIconBadge } from '../components/LuxuryUI';
import { CardCarousel } from '../components/LuxuryCarousel';
import { Modal } from '../components/Overlays';

interface AdvisorViewProps {
  venues: Venue[];
  reviews: AdvisorReview[];
  user: User | null;
  currency: CurrencyCode;
  lang: Language;
  onAddReview: (review: Omit<AdvisorReview, 'id' | 'helpfulCount' | 'createdAt' | 'verifiedBooking'>) => void;
  onVoteHelpful: (reviewId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function AdvisorView({
  venues,
  reviews,
  user,
  currency,
  lang,
  onAddReview,
  onVoteHelpful,
  onNavigate,
}: AdvisorViewProps) {
  const isAr = lang === 'ar';
  const [region, setRegion] = useState<'all' | 'gcc' | 'world'>('all');
  const [query, setQuery] = useState('');
  const [writeOpen, setWriteOpen] = useState(false);

  // Review form state
  const liveVenues = useMemo(
    () => venues.filter((v) => v.status === 'live').sort((a, b) => b.rating - a.rating),
    [venues]
  );
  const [formVenueId, setFormVenueId] = useState(liveVenues[0]?.id || 'v_1');
  const [formRating, setFormRating] = useState(5);
  const [formAtmosphere, setFormAtmosphere] = useState(5);
  const [formMusic, setFormMusic] = useState(5);
  const [formService, setFormService] = useState(5);
  const [formValue, setFormValue] = useState(4);
  const [formVisitType, setFormVisitType] = useState<AdvisorReview['visitType']>('VIP Table');
  const [formTitle, setFormTitle] = useState('');
  const [formComment, setFormComment] = useState('');

  const filteredLocal = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (region === 'world') return [];
    return liveVenues.filter((v) =>
      !q || `${v.name} ${v.city} ${v.area} ${v.type}`.toLowerCase().includes(q)
    );
  }, [liveVenues, query, region]);

  const filteredWorld = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (region === 'gcc') return [];
    return GLOBAL_GUIDE_SPOTS.filter((g) =>
      !q || `${g.name} ${g.city} ${g.country} ${g.type}`.toLowerCase().includes(q)
    );
  }, [query, region]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formComment.trim()) return;
    const tierLabel: AdvisorReview['authorTier'] =
      user?.clubTier === 'gold'
        ? 'Gold Crown'
        : user?.clubTier === 'silver'
          ? 'Silver Luxury'
          : 'Brass Friend';
    onAddReview({
      venueId: formVenueId,
      authorName: user?.name || 'Verified Guest',
      authorTier: tierLabel,
      rating: formRating,
      atmosphere: formAtmosphere,
      music: formMusic,
      service: formService,
      value: formValue,
      visitType: formVisitType,
      title: formTitle.trim(),
      comment: formComment.trim(),
    });
    setFormTitle('');
    setFormComment('');
    setWriteOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 md:py-12 md:pb-20 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="flex items-start gap-4">
          <LuxuryIconBadge icon={Trophy} size="lg" />
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#B8791E] uppercase dark:text-[#E5B466]">
              {isAr ? 'دليل وتقييمات السهر العالمي' : 'Travelers’ Choice 2026 · Nightlife Advisor'}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-[#F7F1E6]">
              {isAr ? 'أفضل وجهات السهر حسب تقييم الضيوف' : 'Trusted Reviews & World Rankings'}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-[#C8B9A6]">
              Compare verified ratings across atmosphere, sound, hospitality, and value — spanning Dubai, Abu Dhabi, Doha, Riyadh, and global nightlife capitals.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setWriteOpen(true)}
          className="nl-btn-primary inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-xl px-5 text-sm sm:self-auto"
        >
          <MessageSquarePlus className="h-4 w-4" />
          Write a Review
        </button>
      </div>

      <ArabianDivider className="my-7" />

      {/* Worldwide Top-Rated Carousel */}
      <section className="mb-8">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-[#F7F1E6]">
          Travelers’ Choice 2026 · Worldwide Spotlight
        </h2>
        <CardCarousel
          ariaLabel="Top rated venues worldwide"
          itemCount={liveVenues.slice(0, 8).length}
          className="mt-2"
        >
          {liveVenues.slice(0, 8).map((v, idx) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onNavigate({ name: 'venue', venueId: v.id })}
              className="group flex w-[78vw] max-w-[290px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-[#C79338]/25 bg-white text-left transition-transform hover:-translate-y-0.5 sm:w-[270px] dark:bg-[#120A1E]"
            >
              <div className="relative h-36 w-full overflow-hidden">
                <img
                  src={getVenuePhoto(v)}
                  alt={v.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <span className="absolute top-3 left-3 font-mono text-xs font-bold text-[#F5DC9F]">
                  #{idx + 1}
                </span>
                <div className="absolute right-3 bottom-2.5 left-3">
                  <p className="truncate font-display text-base font-bold text-white">
                    {v.name}
                  </p>
                  <p className="truncate text-[11px] text-[#E5DAC8]">
                    {v.city} · {v.area}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-[#E5B466]">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {v.rating.toFixed(1)} ({v.reviews})
                </span>
                <span className="font-mono font-semibold text-slate-700 dark:text-[#F5DC9F]">
                  {formatMoneyWithCurrency(v.minSpend, currency)}
                </span>
              </div>
            </button>
          ))}
        </CardCarousel>
      </section>

      {/* Search & Scope Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cities, lounges, clubs, cigar salons..."
            className="h-11 w-full rounded-xl border border-[#C79338]/25 bg-white pr-4 pl-10 text-sm dark:bg-[#110A1C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all' as const, label: 'All Rankings' },
            { id: 'gcc' as const, label: 'GCC Bookable' },
            { id: 'world' as const, label: 'Global Guide' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRegion(opt.id)}
              className={`h-10 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                region === opt.id
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-[#E5B466] dark:bg-[#E5B466] dark:text-[#0B0612]'
                  : 'border-[#C79338]/25 bg-white text-slate-700 dark:bg-[#110A1C] dark:text-[#D6C7B2]'
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onNavigate({ name: 'discover', layout: 'map' })}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-600/40 bg-emerald-500/10 px-4 text-xs font-semibold text-emerald-700 dark:border-emerald-400/35 dark:text-emerald-300"
          >
            <Globe2 className="h-4 w-4" />
            Open World Map
          </button>
        </div>
      </div>

      {/* GCC Ranked Venues */}
      {filteredLocal.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F7F1E6]">
            Top-Rated Bookable Venues
          </h2>
          <div className="mt-4 space-y-4">
            {filteredLocal.map((venue, idx) => {
              const venueReviews = reviews.filter((r) => r.venueId === venue.id);
              const avgScore = venueReviews.length
                ? (venueReviews.reduce((s, r) => s + r.rating, 0) / venueReviews.length).toFixed(1)
                : venue.rating.toFixed(1);
              return (
                <article
                  key={venue.id}
                  className="grid overflow-hidden rounded-2xl border border-[#C79338]/20 bg-white sm:grid-cols-12 dark:bg-[#110A1C]"
                >
                  <div className="relative h-48 sm:col-span-4 sm:h-auto">
                    <img
                      src={getVenuePhoto(venue)}
                      alt={venue.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-lg border border-[#E5B466]/60 bg-black/70 px-2.5 py-1 font-mono text-xs font-bold text-[#F5DC9F] backdrop-blur-sm">
                      <Award className="h-3.5 w-3.5" />
                      #{idx + 1} Ranked
                    </span>
                  </div>

                  <div className="flex flex-col justify-between p-5 sm:col-span-8">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#9D8DA8]">
                            <MapPin className="h-3.5 w-3.5 text-[#B8791E] dark:text-[#E5B466]" />
                            {venue.area}, {venue.city} · {venue.type}
                          </p>
                          <h3 className="mt-0.5 font-display text-2xl font-bold text-slate-900 dark:text-[#F7F1E6]">
                            {venue.name}
                          </h3>
                        </div>
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1 font-mono text-lg font-bold text-[#B8791E] tabular-nums dark:text-[#F5DC9F]">
                            <Star className="h-4 w-4 fill-current" />
                            {avgScore}
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-[#9D8DA8]">
                            {venue.reviews + venueReviews.length} reviews
                          </p>
                        </div>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#D6C7B2]">
                        {venue.description}
                      </p>

                      {/* 4-Dimension Rating Bars */}
                      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-4">
                        {[
                          { label: 'Atmosphere', val: 4.9 },
                          { label: 'Sound / DJs', val: Math.min(5, venue.rating + 0.1) },
                          { label: 'Hospitality', val: venue.rating },
                          { label: 'Value', val: Math.max(4.1, venue.rating - 0.3) },
                        ].map((dim) => (
                          <div key={dim.label}>
                            <div className="flex justify-between font-medium">
                              <span className="text-slate-500 dark:text-[#9D8DA8]">{dim.label}</span>
                              <span className="font-mono tabular-nums">{dim.val.toFixed(1)}</span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#C88424] to-[#EBC378]"
                                style={{ width: `${(dim.val / 5) * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-amber-200/12">
                      <span className="text-xs text-slate-500 dark:text-[#9D8DA8]">
                        Min spend{' '}
                        <strong className="font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-[#F7F1E6]">
                          {formatMoneyWithCurrency(venue.minSpend, currency)}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate({ name: 'venue', venueId: venue.id })}
                        className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs"
                      >
                        Reserve &amp; Read Reviews
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Worldwide Guide Cards */}
      {filteredWorld.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F7F1E6]">
              Global Nightlife Capitals
            </h2>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'discover', layout: 'map' })}
              className="text-xs font-semibold text-[#B8791E] hover:underline dark:text-[#E5B466]"
            >
              View pins on World Map →
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWorld.map((spot) => (
              <article
                key={spot.id}
                className="flex flex-col justify-between rounded-2xl border border-[#C79338]/20 bg-white p-5 dark:bg-[#110A1C]"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {spot.rankLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-[#B8791E] dark:text-[#F5DC9F]">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {spot.rating.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-[#F7F1E6]">
                    {spot.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#9D8DA8]">
                    {spot.city}, {spot.country} · {spot.type} · {spot.priceLevel}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-[#D6C7B2]">
                    {spot.description}
                  </p>
                </div>
                <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-amber-200/10 dark:text-[#9D8DA8]">
                  {spot.reviews.toLocaleString()} traveler reviews
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Verified Guest Reviews Stream */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F7F1E6]">
          Latest Verified Guest Reviews ({reviews.length})
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {reviews.map((rev) => {
            const venue = venues.find((v) => v.id === rev.venueId);
            return (
              <article
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-[#C79338]/20 bg-white p-5 dark:bg-[#110A1C]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#B8791E] dark:text-[#E5B466]">
                        {venue?.name || 'Venue'} · {rev.visitType}
                      </p>
                      <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-[#F7F1E6]">
                        {rev.title}
                      </h3>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-sm font-bold text-amber-600 dark:text-[#F5DC9F]">
                      <Star className="h-4 w-4 fill-current" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#D6C7B2]">
                    {rev.comment}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-amber-200/10 dark:text-[#9D8DA8]">
                  <span>
                    <strong className="text-slate-900 dark:text-[#F7F1E6]">{rev.authorName}</strong> ·{' '}
                    {rev.authorTier} · {fmtDate(rev.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onVoteHelpful(rev.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold hover:bg-slate-50 dark:border-amber-200/20 dark:hover:bg-white/5"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Helpful ({rev.helpfulCount})
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Write a Review Modal */}
      <Modal
        open={writeOpen}
        onClose={() => setWriteOpen(false)}
        title="Share Your Nightlife Review"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Venue</label>
              <select
                value={formVenueId}
                onChange={(e) => setFormVenueId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              >
                {liveVenues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Visit Type</label>
              <select
                value={formVisitType}
                onChange={(e) => setFormVisitType(e.target.value as AdvisorReview['visitType'])}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              >
                <option value="VIP Table">VIP Table</option>
                <option value="Couple">Couple</option>
                <option value="Friends">Friends</option>
                <option value="Solo">Solo</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: 'Overall', val: formRating, set: setFormRating },
              { label: 'Vibe', val: formAtmosphere, set: setFormAtmosphere },
              { label: 'Music', val: formMusic, set: setFormMusic },
              { label: 'Service', val: formService, set: setFormService },
              { label: 'Value', val: formValue, set: setFormValue },
            ].map((field) => (
              <div key={field.label}>
                <label className="mb-1 block text-xs font-semibold">{field.label}</label>
                <select
                  value={field.val}
                  onChange={(e) => field.set(Number(e.target.value))}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-xs dark:border-amber-200/15 dark:bg-[#0B0514]"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} ★
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Headline</label>
            <input
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="Summarize your night..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Your Review</label>
            <textarea
              required
              rows={3}
              value={formComment}
              onChange={(e) => setFormComment(e.target.value)}
              placeholder="Share atmosphere, music, dress code, and table tips..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <button type="submit" className="nl-btn-primary h-11 w-full rounded-xl text-sm">
            Publish Review
          </button>
        </form>
      </Modal>
    </div>
  );
}
