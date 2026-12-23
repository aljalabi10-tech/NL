import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Heart,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { AppRoute, Language, Venue, VenueType } from '../types';
import { CITIES, fmtMoney } from '../data/seed';
import { getCopy } from '../i18n/translations';
import { MEDIA_ASSETS, getVenuePhoto } from '../data/media';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';
import { ArabianDivider } from '../components/LuxuryUI';
import { CardCarousel, HeroSpotlightCarousel, type HeroSlide } from '../components/LuxuryCarousel';
import { VenueArt } from '../components/VenueArt';

interface LandingViewProps {
  venues: Venue[];
  lang: Language;
  currency?: CurrencyCode;
  favorites: string[];
  onToggleFavorite: (venueId: string) => void;
  onOpenConcierge: () => void;
  onNavigate: (route: AppRoute) => void;
}

const CATEGORIES: {
  title: string;
  desc: string;
  priceHint: string;
  filterType: VenueType | 'All';
  span: string;
  variant: Venue['themeVariant'];
}[] = [
  {
    title: 'Nightclubs',
    desc: 'Headline DJs, tuned acoustics, and floor plans that let you reserve your exact spot.',
    priceHint: 'From AED 200 cover',
    filterType: 'Nightclub',
    span: 'md:col-span-2',
    variant: 'indigo',
  },
  {
    title: 'Lounges & Bars',
    desc: 'Rooftop terraces, vinyl speakeasies, and craft cocktail rooms for unhurried evenings.',
    priceHint: 'From AED 150 minimum',
    filterType: 'Lounge',
    span: 'md:col-span-1',
    variant: 'plum',
  },
  {
    title: 'Sports & UFC',
    desc: 'Fight nights, football broadcasts, and F1 race days with reserved screen-side booths.',
    priceHint: 'From AED 100 minimum',
    filterType: 'Sports',
    span: 'md:col-span-1',
    variant: 'emerald',
  },
  {
    title: 'VIP Tables & Celebrations',
    desc: 'Birthdays, private gatherings, dedicated hosts, and transparent bottle service packages.',
    priceHint: 'From AED 1,500 minimum',
    filterType: 'All',
    span: 'md:col-span-2',
    variant: 'amber',
  },
];

export function LandingView({
  venues,
  lang,
  currency = 'AED',
  favorites,
  onToggleFavorite,
  onOpenConcierge,
  onNavigate,
}: LandingViewProps) {
  const copy = getCopy(lang);
  const [city, setCity] = useState<string>('All Cities');
  const [type, setType] = useState<VenueType | 'All'>('All');
  const [party, setParty] = useState('4');
  const [date, setDate] = useState('2026-12-26T21:30');

  const liveVenues = venues.filter((v) => v.status === 'live');
  const spotlightSlides: HeroSlide[] = [
    {
      id: 'sl_dxb',
      imageUrl: MEDIA_ASSETS.heroNightlife,
      kicker: 'Arabian Flagship',
      title: 'Velvet Lounge · DIFC Skyline',
      subtitle: 'Candle-lit rooftop terraces, resident Afro-house selectors, and instant VIP booth confirmations.',
      location: 'Dubai · United Arab Emirates',
      ctaLabel: 'Reserve in Dubai',
      onCta: () => onNavigate({ name: 'venue', venueId: 'v_1' }),
    },
    {
      id: 'sl_par',
      imageUrl: MEDIA_ASSETS.rooftopSkyline,
      kicker: 'Europe Icon',
      title: 'Arc Lumière Rooftop',
      subtitle: 'Golden-hour Parisian skyline panoramas, live jazz trios, and vintage champagne service.',
      location: 'Paris · Champs-Élysées',
      ctaLabel: 'Explore Paris',
      onCta: () => onNavigate({ name: 'venue', venueId: 'v_10' }),
    },
    {
      id: 'sl_ibz',
      imageUrl: MEDIA_ASSETS.velvetLounge,
      kicker: 'Mediterranean',
      title: 'Solstice Marina Ibiza',
      subtitle: 'Open-air coastal superclub overlooking yachts with sunrise sets from global headliners.',
      location: 'Ibiza · Marina Botafoch',
      ctaLabel: 'Book Cabana',
      onCta: () => onNavigate({ name: 'venue', venueId: 'v_11' }),
    },
    {
      id: 'sl_tyo',
      imageUrl: MEDIA_ASSETS.cigarHumidor,
      kicker: 'Asia-Pacific',
      title: 'Roppongi Obsidian Salon',
      subtitle: 'Rare Japanese single malts, cedar humidors, and high-fidelity analog vinyl above Tokyo.',
      location: 'Tokyo · Minato',
      ctaLabel: 'Discover Tokyo',
      onCta: () => onNavigate({ name: 'venue', venueId: 'v_14' }),
    },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate({
      name: 'discover',
      city: city === 'All Cities' ? undefined : city,
      type,
    });
  };

  return (
    <div className="pb-16 md:pb-0">
      {/* Split Cinematic Arabian Hero */}
      <section className="relative overflow-hidden border-b border-[#C79338]/25 bg-[#090411]">
        <img
          src={MEDIA_ASSETS.heroNightlife}
          alt="Luxury Arabian rooftop nightlife lounge overlooking skyline"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07040C]/95 via-[#07040C]/78 to-[#07040C]/55"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8 lg:py-24">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.22em] text-[#F2CB86] uppercase">
                {copy.heroKicker}
              </p>
              <h1
                className="mt-4 max-w-2xl font-display text-5xl font-bold leading-[1.03] text-white sm:text-6xl lg:text-[4.25rem]"
                style={{ textWrap: 'balance' }}
              >
                {copy.heroTitle}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E5DAC8] sm:text-lg">
                {copy.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'discover' })}
                  className="nl-btn-primary inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm"
                >
                  {copy.heroExplore}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenConcierge}
                  className="inline-flex h-12 items-center rounded-xl border border-[#C7721B]/50 bg-[#C7721B]/10 px-5 text-sm font-semibold text-[#C7721B] transition-colors hover:bg-[#C7721B]/20 dark:border-[#E5B466]/45 dark:bg-[#E5B466]/10 dark:text-[#E5B466]"
                >
                  {copy.heroMatch}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'discover', layout: 'map' })}
                  className="inline-flex h-12 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-amber-200/20 dark:bg-[#140B21] dark:text-[#F4EFFA] dark:hover:bg-[#1E1130]"
                >
                  {copy.layoutMap}
                </button>
              </div>
            </div>

            {/* Right Interactive Search Card */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSearch}
                className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-amber-200/18 dark:bg-[#120A1E]"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-4 dark:border-amber-200/12">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                      {copy.findTable}
                    </h2>
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {copy.instantConfirm}
                    </span>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="hero-city"
                        className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
                      >
                        {copy.cityLabel}
                      </label>
                      <select
                        id="hero-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                      >
                        {CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="hero-type"
                          className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
                        >
                          Venue Type
                        </label>
                        <select
                          id="hero-type"
                          value={type}
                          onChange={(e) => setType(e.target.value as VenueType | 'All')}
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                        >
                          <option value="All">All Vibes</option>
                          <option value="Nightclub">Nightclub</option>
                          <option value="Lounge">Lounge</option>
                          <option value="Bar">Bar</option>
                          <option value="Sports">Sports / UFC</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="hero-party"
                          className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
                        >
                          Party Size
                        </label>
                        <select
                          id="hero-party"
                          value={party}
                          onChange={(e) => setParty(e.target.value)}
                          className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                        >
                          <option value="2">2 guests</option>
                          <option value="4">4 guests</option>
                          <option value="6">6 guests</option>
                          <option value="8">8+ guests</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="hero-date"
                        className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
                      >
                        Date & Time
                      </label>
                      <input
                        id="hero-date"
                        type="datetime-local"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    type="submit"
                    className="nl-btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm"
                  >
                    Search Available Tables
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-[#9386A8]">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    21+ verified · Transparent pricing · Free cancellation options
                  </p>
                </div>
              </form>
            </div>
          </div>

          {/* Full-width 4-column Proof Strip below hero split */}
          <ArabianDivider className="mt-10" />
          <div className="mt-7 grid grid-cols-2 gap-6 md:grid-cols-4">
            {[
              { value: '150+', label: 'Curated venues across GCC & global hubs' },
              { value: '24K+', label: 'Confirmed table bookings in 2026' },
              { value: '4.9 / 5', label: 'Average verified guest rating' },
              { value: '35–50 min', label: '21+ cigar, tobacco & local delivery' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl font-bold text-[#F5DC9F] tabular-nums sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#D6C7B2]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Worldwide Spotlight Carousel */}
          <div className="mt-10">
            <HeroSpotlightCarousel slides={spotlightSlides} />
          </div>
        </div>
      </section>

      {/* Asymmetric Category Bento Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#C7721B] dark:text-[#E5B466]">
            Every Kind of Night
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-[#F4EFFA] sm:text-4xl">
            Pick your vibe before you step out
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-[#CBBFDB]">
            From a casual bar stool to a corner VIP booth, every option is shown side by
            side with its real minimum spend.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.title}
              type="button"
              onClick={() => onNavigate({ name: 'discover', type: cat.filterType })}
              className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-transform duration-200 hover:-translate-y-0.5 dark:border-amber-200/15 dark:bg-[#120A1E] ${cat.span}`}
            >
              <div className="grid h-full sm:grid-cols-12">
                <div className="flex flex-col justify-between p-6 sm:col-span-7">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-[#9386A8]">
                      {cat.priceHint}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-[#F4EFFA]">
                      {cat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
                      {cat.desc}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#C7721B] dark:text-[#E5B466]">
                    Browse venues
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
                <div className="hidden sm:col-span-5 sm:block">
                  <VenueArt
                    variant={cat.variant}
                    imageUrl={
                      cat.filterType === 'Nightclub'
                        ? MEDIA_ASSETS.rooftopSkyline
                        : cat.filterType === 'Lounge'
                          ? MEDIA_ASSETS.velvetLounge
                          : cat.filterType === 'Sports'
                            ? MEDIA_ASSETS.localMezze
                            : MEDIA_ASSETS.heroNightlife
                    }
                    alt={cat.title}
                    className="h-full w-full"
                    aspect="card"
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Venues Preview */}
      <section className="border-y border-slate-200 bg-white py-16 dark:border-amber-200/12 dark:bg-[#0C0615] lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#C7721B] dark:text-[#E5B466]">
                Curated Highlights
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-[#F4EFFA]">
                Popular venues this weekend
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'discover' })}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-amber-200/20 dark:text-[#F4EFFA] dark:hover:bg-white/5 sm:self-auto"
            >
              View all {venues.filter((v) => v.status === 'live').length} venues
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6">
            <CardCarousel ariaLabel="Popular venues worldwide" itemCount={liveVenues.length}>
              {liveVenues.map((venue) => {
                const saved = favorites.includes(venue.id);
                const openTables = venue.tables.filter((t) => t.status === 'available').length;
                return (
                  <article
                    key={venue.id}
                    className="group flex w-[84vw] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-[#F7F5FA] transition-transform duration-200 hover:-translate-y-0.5 sm:w-[300px] dark:border-amber-200/15 dark:bg-[#140B21]"
                  >
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => onNavigate({ name: 'venue', venueId: venue.id })}
                        className="block w-full text-left"
                      >
                        <VenueArt
                          variant={venue.themeVariant}
                          imageUrl={getVenuePhoto(venue)}
                          alt={venue.name}
                          subtitle={`${venue.city} · ${venue.area}`}
                          title={venue.name}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(venue.id)}
                        aria-label={saved ? `Remove ${venue.name} from saved` : `Save ${venue.name}`}
                        className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/65"
                      >
                        <Heart
                          className={`h-4 w-4 ${saved ? 'fill-[#E5B466] text-[#E5B466]' : ''}`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#9386A8]">
                          <span>{venue.type}</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-800 tabular-nums dark:text-[#F4EFFA]">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            {venue.rating.toFixed(1)}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600 dark:text-[#CBBFDB]">
                          {venue.description}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-amber-200/12">
                        <div>
                          <p className="text-[11px] text-slate-500 dark:text-[#9386A8]">
                            Min spend · {openTables} open
                          </p>
                          <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                            {formatMoneyWithCurrency(venue.minSpend, currency)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate({ name: 'venue', venueId: venue.id })}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-[#E5B466] dark:text-[#0B0612] dark:hover:bg-[#F0A34F]"
                        >
                          Book
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </CardCarousel>
          </div>
        </div>
      </section>

      {/* Featured Resident DJs */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#C7721B] dark:text-[#E5B466]">
              Featured This Season
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-[#F4EFFA]">
              The sounds of NIGHTLIFE
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'djs' })}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 self-start text-sm font-semibold text-[#C7721B] hover:underline dark:text-[#E5B466] sm:self-auto"
          >
            Full weekly lineup
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {[
            {
              name: 'DJ Octavation',
              genre: 'Afro House · Deep Tech · Melodic House',
              schedule: 'Fridays · 10 PM – 2 AM',
              location: 'Velvet Lounge, DIFC',
              rating: '4.9',
              variant: 'plum' as const,
              venueId: 'v_1',
            },
            {
              name: 'DJ Evens',
              genre: 'Hip-Hop · R&B · Amapiano',
              schedule: 'Saturdays · 11 PM – 3 AM',
              location: 'Octave Club, Business Bay',
              rating: '4.8',
              variant: 'emerald' as const,
              venueId: 'v_2',
            },
          ].map((dj) => (
            <div
              key={dj.name}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-amber-200/18"
            >
              <VenueArt variant={dj.variant} className="min-h-[260px]" aspect="card" />
              <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
                <p className="text-xs font-semibold text-white/80">Resident Selector</p>
                <h3 className="mt-1 font-display text-3xl font-extrabold text-white">
                  {dj.name}
                </h3>
                <p className="mt-1 text-sm text-white/80">{dj.genre}</p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-4 text-xs text-white/85">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {dj.schedule}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {dj.location}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'venue', venueId: dj.venueId })}
                    className="rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#120A1E] transition-colors hover:bg-[#F5E8CE]"
                  >
                    Reserve Table
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Transparent Pricing Tiers */}
      <section
        id="pricing"
        className="border-y border-slate-200 bg-white py-16 dark:border-amber-200/12 dark:bg-[#0C0615] lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#C7721B] dark:text-[#E5B466]">
              Transparent Pricing
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-[#F4EFFA]">
              Every budget, same warm welcome
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-[#CBBFDB]">
              Compare minimum spend tiers up front — zero surprises at the door.
            </p>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {[
              {
                name: 'The Explorer',
                audience: 'Casual evenings and bar seats',
                price: 'AED 150',
                cadence: 'per person',
                featured: false,
                perks: [
                  'Bar or lounge seat selection',
                  'Pay-as-you-go, no deposit',
                  'Instant digital pass confirmation',
                  'Free cancellation up to 24h prior',
                ],
                cta: 'Browse Bar Seats',
                filter: 'Bar' as VenueType,
              },
              {
                name: 'The Insider',
                audience: 'Groups wanting floor-plan tables',
                price: 'AED 1,500',
                cadence: 'table minimum',
                featured: true,
                perks: [
                  'Pick exact table via interactive map',
                  'Automatic per-guest split calculator',
                  'Priority entry line',
                  'Free cancellation up to 48h prior',
                  'Apple Pay, Google Pay, or Pay Later',
                ],
                cta: 'Book a Table',
                filter: 'Lounge' as VenueType,
              },
              {
                name: 'The VIP',
                audience: 'Celebrations and private hosts',
                price: 'AED 5,000',
                cadence: 'table minimum',
                featured: false,
                perks: [
                  'Prime skyline or stage-front booth',
                  'Dedicated host and bottle ritual',
                  'Optional birthday & cake add-on',
                  'Skip-the-line priority arrival',
                ],
                cta: 'Explore VIP Booths',
                filter: 'Nightclub' as VenueType,
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  tier.featured
                    ? 'border-[#C7721B] bg-[#FBF7F0] dark:border-[#E5B466]/60 dark:bg-[#190F27]'
                    : 'border-slate-200 bg-[#F7F5FA] dark:border-amber-200/15 dark:bg-[#120A1E]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                      {tier.name}
                    </h3>
                    {tier.featured && (
                      <span className="text-xs font-bold text-[#C7721B] dark:text-[#E5B466]">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-[#9386A8]">
                    {tier.audience}
                  </p>
                  <div className="mt-5 flex items-baseline gap-2 border-b border-slate-200 pb-5 dark:border-amber-200/12">
                    <span className="font-display text-3xl font-extrabold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                      {tier.price}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-[#9386A8]">
                      {tier.cadence}
                    </span>
                  </div>
                  <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-[#CBBFDB]">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'discover', type: tier.filter })}
                  className={`mt-7 h-11 w-full rounded-xl text-sm font-semibold transition-colors ${
                    tier.featured
                      ? 'nl-btn-primary'
                      : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-amber-200/20 dark:bg-transparent dark:text-[#F4EFFA] dark:hover:bg-white/5'
                  }`}
                >
                  {tier.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#C7721B] dark:text-[#E5B466]">
            Simple by Design
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-[#F4EFFA]">
            From browsing to seated in four steps
          </h2>
        </div>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01. Sign in',
              desc: 'Use your mobile number and a one-time code. No passwords to remember.',
            },
            {
              step: '02. Discover',
              desc: 'Filter venues by city, vibe, rating, or budget across Grid, List, and Compact layouts.',
            },
            {
              step: '03. Pick your table',
              desc: 'Tap an open seat on the floor plan and see your exact per-guest split before paying.',
            },
            {
              step: '04. Scan at entry',
              desc: 'Your digital QR pass saves instantly to your dashboard for smooth check-in.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="border-t border-slate-200 pt-5 dark:border-amber-200/18"
            >
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                {item.step}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom Conversion Strip */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-8 dark:border-amber-200/18 dark:bg-[#120A1E] md:flex-row md:items-center md:p-10">
          <div>
            <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-[#F4EFFA]">
              Ready to plan your next night out?
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-[#CBBFDB]">
              Try booking right away, or sign in with one click using our Guest, Owner, or
              Admin demo profiles.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'login' })}
              className="nl-btn-primary h-11 rounded-xl px-5 text-sm"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'discover' })}
              className="h-11 rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-amber-200/20 dark:text-[#F4EFFA] dark:hover:bg-white/5"
            >
              Browse Venues
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
