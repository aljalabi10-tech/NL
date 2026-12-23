import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Heart,
  LayoutGrid,
  List,
  Map as MapIcon,
  Rows3,
  Search,
  Star,
} from 'lucide-react';
import type { AppRoute, Language, Store, Venue, VenueType } from '../types';
import { CITIES } from '../data/seed';
import { getVenuePhoto } from '../data/media';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';
import { getCopy } from '../i18n/translations';
import { VenueArt } from '../components/VenueArt';
import { VenueMap } from '../components/VenueMap';

type LayoutMode = 'grid' | 'list' | 'compact' | 'map';
type SortMode = 'featured' | 'rating' | 'price_asc' | 'price_desc';

interface DiscoverViewProps {
  venues: Venue[];
  stores?: Store[];
  currency?: CurrencyCode;
  lang: Language;
  initialType?: VenueType | 'All';
  initialCity?: string;
  initialLayout?: LayoutMode;
  favorites: string[];
  onToggleFavorite: (venueId: string) => void;
  onOpenConcierge: () => void;
  onNavigate: (route: AppRoute) => void;
}

const VENUE_TYPES: (VenueType | 'All')[] = [
  'All',
  'Nightclub',
  'Lounge',
  'Bar',
  'Sports',
];

export function DiscoverView({
  venues,
  stores = [],
  currency = 'AED',
  lang,
  initialType = 'All',
  initialCity = 'All Cities',
  initialLayout = 'grid',
  favorites,
  onToggleFavorite,
  onOpenConcierge,
  onNavigate,
}: DiscoverViewProps) {
  const t = getCopy(lang);
  const [query, setQuery] = useState('');
  const [city, setCity] = useState(initialCity || 'All Cities');
  const [type, setType] = useState<VenueType | 'All'>(initialType || 'All');
  const [sort, setSort] = useState<SortMode>('featured');
  const [layout, setLayout] = useState<LayoutMode>(initialLayout);
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedMapVenueId, setSelectedMapVenueId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = venues.filter((v) => {
      if (v.status !== 'live') return false;
      if (city !== 'All Cities' && v.city !== city) return false;
      if (type !== 'All' && v.type !== type) return false;
      if (savedOnly && !favorites.includes(v.id)) return false;
      if (
        q &&
        !`${v.name} ${v.area} ${v.city} ${v.type} ${v.description}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sort === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    if (sort === 'price_asc') return [...list].sort((a, b) => a.minSpend - b.minSpend);
    if (sort === 'price_desc') return [...list].sort((a, b) => b.minSpend - a.minSpend);
    return list;
  }, [venues, query, city, type, sort, savedOnly, favorites]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 md:py-10 md:pb-16 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#C7721B] dark:text-[#E5B466]">
            {t.discoverKicker}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900 dark:text-[#F4EFFA]">
            {filtered.length} {lang === 'ar' ? 'مكان متاح' : filtered.length === 1 ? 'open venue' : 'open venues'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-[#CBBFDB]">
            {lang === 'ar'
              ? 'بدّل بين العرض الشبكي والقائمة والمضغوط والخريطة التفاعلية.'
              : 'Switch across Grid, List, Compact, and Split-Screen Map layouts.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenConcierge}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-[#C7721B]/45 bg-[#C7721B]/10 px-4 text-xs font-bold text-[#C7721B] transition-colors hover:bg-[#C7721B]/20 dark:border-[#E5B466]/45 dark:bg-[#E5B466]/10 dark:text-[#E5B466]"
          >
            <Compass className="h-4 w-4" />
            {t.heroMatch}
          </button>

          {/* 4-Mode Layout Switcher */}
          <div
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-amber-200/15 dark:bg-[#120A1E]"
            role="group"
            aria-label="Layout view"
          >
            {[
              { id: 'grid' as LayoutMode, label: t.layoutGrid, icon: LayoutGrid },
              { id: 'list' as LayoutMode, label: t.layoutList, icon: List },
              { id: 'compact' as LayoutMode, label: t.layoutCompact, icon: Rows3 },
              { id: 'map' as LayoutMode, label: t.layoutMap, icon: MapIcon },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = layout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLayout(opt.id)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-[#B6A7CA] dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-amber-200/15 dark:bg-[#120A1E]">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA] dark:placeholder:text-[#7D7092]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'All Cities' ? t.allCities : c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Sort venues"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
            >
              <option value="featured">Featured</option>
              <option value="rating">Highest Rated</option>
              <option value="price_asc">Lowest Min</option>
              <option value="price_desc">Highest Min</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition-colors ${
                savedOnly
                  ? 'border-[#C7721B] bg-[#C7721B]/10 text-[#C7721B] dark:border-[#E5B466] dark:bg-[#E5B466]/15 dark:text-[#E5B466]'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#CBBFDB] dark:hover:bg-white/5'
              }`}
            >
              <Heart className={`h-4 w-4 ${savedOnly ? 'fill-current' : ''}`} />
              {t.saved} ({favorites.length})
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-amber-200/10">
          {VENUE_TYPES.map((vt) => {
            const active = type === vt;
            return (
              <button
                key={vt}
                type="button"
                onClick={() => setType(vt)}
                className={`h-9 shrink-0 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/5 dark:text-[#CBBFDB] dark:hover:bg-white/10'
                }`}
              >
                {vt === 'All' ? t.allTypes : vt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-amber-200/15 dark:bg-[#120A1E]">
          <p className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
            {t.noVenuesMatch}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCity('All Cities');
              setType('All');
              setSavedOnly(false);
            }}
            className="nl-btn-primary mt-5 h-10 rounded-xl px-5 text-sm"
          >
            {t.resetFilters}
          </button>
        </div>
      ) : layout === 'map' ? (
        /* Split-Screen Map + Venue List */
        <div className="mt-6 grid items-start gap-5 lg:grid-cols-12">
          <div className="max-h-[600px] space-y-3 overflow-y-auto pr-1 lg:col-span-5">
            {filtered.map((venue) => {
              const active =
                (selectedMapVenueId || filtered[0]?.id) === venue.id;
              const openTables = venue.tables.filter(
                (tb) => tb.status === 'available'
              ).length;
              return (
                <article
                  key={venue.id}
                  onMouseEnter={() => setSelectedMapVenueId(venue.id)}
                  onClick={() => setSelectedMapVenueId(venue.id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition-colors ${
                    active
                      ? 'border-[#C7721B] bg-white shadow-sm dark:border-[#E5B466] dark:bg-[#190F29]'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-amber-200/15 dark:bg-[#120A1E]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                        {venue.type} · {venue.area}, {venue.city}
                      </p>
                      <h2 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                        {venue.name}
                      </h2>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {venue.rating.toFixed(1)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-amber-200/10">
                    <span className="text-slate-600 dark:text-[#B6A7CA]">
                      <strong className="font-mono font-bold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                        {formatMoneyWithCurrency(venue.minSpend, currency)}
                      </strong>{' '}
                      · {openTables} {t.openTables}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate({ name: 'venue', venueId: venue.id });
                      }}
                      className="font-bold text-[#C7721B] hover:underline dark:text-[#E5B466]"
                    >
                      {t.reserve}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <VenueMap
              venues={filtered}
              stores={stores}
              currency={currency}
              selectedVenueId={selectedMapVenueId}
              onSelectVenue={setSelectedMapVenueId}
              onNavigate={onNavigate}
            />
          </div>
        </div>
      ) : layout === 'grid' ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((venue) => {
            const saved = favorites.includes(venue.id);
            const openTables = venue.tables.filter((tb) => tb.status === 'available').length;
            return (
              <article
                key={venue.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 dark:border-amber-200/15 dark:bg-[#120A1E]"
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
                    aria-label={saved ? 'Remove from saved' : 'Save venue'}
                    className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm hover:bg-black/65"
                  >
                    <Heart
                      className={`h-4 w-4 ${saved ? 'fill-[#E5B466] text-[#E5B466]' : ''}`}
                    />
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#9386A8]">
                      <span>
                        {venue.type} · {venue.hours}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800 tabular-nums dark:text-[#F4EFFA]">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {venue.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
                      {venue.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-amber-200/12">
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-[#9386A8]">
                        {t.minSpend} · {openTables} {t.openTables}
                      </p>
                      <p className="font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                        {formatMoneyWithCurrency(venue.minSpend, currency)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'venue', venueId: venue.id })}
                      className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs"
                    >
                      {t.reserve}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : layout === 'list' ? (
        <div className="mt-6 space-y-4">
          {filtered.map((venue) => {
            const saved = favorites.includes(venue.id);
            const openTables = venue.tables.filter((tb) => tb.status === 'available').length;
            return (
              <article
                key={venue.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white sm:flex-row dark:border-amber-200/15 dark:bg-[#120A1E]"
              >
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'venue', venueId: venue.id })}
                  className="shrink-0 text-left sm:w-72"
                >
                  <VenueArt
                    variant={venue.themeVariant}
                    imageUrl={getVenuePhoto(venue)}
                    alt={venue.name}
                    className="h-44 w-full sm:h-full"
                    aspect="card"
                  />
                </button>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                          {venue.type} · {venue.city}, {venue.area} · {venue.dressCode}
                        </p>
                        <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-[#F4EFFA]">
                          {venue.name}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(venue.id)}
                        aria-label={saved ? 'Remove from saved' : 'Save venue'}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-amber-200/15 dark:text-[#B6A7CA] dark:hover:bg-white/5"
                      >
                        <Heart
                          className={`h-4 w-4 ${saved ? 'fill-[#C7721B] text-[#C7721B] dark:fill-[#E5B466] dark:text-[#E5B466]' : ''}`}
                        />
                      </button>
                    </div>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
                      {venue.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-amber-200/12">
                    <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600 dark:text-[#9386A8]">
                      <span>
                        Rating{' '}
                        <strong className="ml-1 font-semibold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                          {venue.rating.toFixed(1)} ({venue.reviews})
                        </strong>
                      </span>
                      <span>
                        Cover{' '}
                        <strong className="ml-1 font-mono font-semibold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                          {formatMoneyWithCurrency(venue.cover, currency)}
                        </strong>
                      </span>
                      <span>
                        {t.minSpend}{' '}
                        <strong className="ml-1 font-mono font-semibold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                          {formatMoneyWithCurrency(venue.minSpend, currency)}
                        </strong>
                      </span>
                      <span>
                        Open{' '}
                        <strong className="ml-1 font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                          {openTables}
                        </strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'venue', venueId: venue.id })}
                      className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs"
                    >
                      {t.viewFloorPlan}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-amber-200/12 dark:text-[#9386A8]">
                <th className="px-5 py-3.5">Venue</th>
                <th className="px-4 py-3.5">Location</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5 text-right">Cover</th>
                <th className="px-4 py-3.5 text-right">{t.minSpend}</th>
                <th className="px-4 py-3.5 text-right">Rating</th>
                <th className="px-4 py-3.5 text-right">Open</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
              {filtered.map((venue) => {
                const openTables = venue.tables.filter(
                  (tb) => tb.status === 'available'
                ).length;
                return (
                  <tr
                    key={venue.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-[#F4EFFA]">
                      {venue.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-[#CBBFDB]">
                      {venue.city} · {venue.area}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-[#CBBFDB]">
                      {venue.type}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                      {formatMoneyWithCurrency(venue.cover, currency)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                      {formatMoneyWithCurrency(venue.minSpend, currency)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {venue.rating.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                      {openTables}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({ name: 'venue', venueId: venue.id })
                        }
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-[#E5B466] dark:text-[#0B0612]"
                      >
                        {t.reserve}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
