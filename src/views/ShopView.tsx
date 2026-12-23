import { useMemo, useState } from 'react';
import {
  Flame,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store as StoreIcon,
  Wind,
} from 'lucide-react';
import type {
  CartItem,
  Language,
  Store,
  StoreCategory,
  StoreProduct,
} from '../types';
import { getStoreCategoryPhoto } from '../data/media';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';
import { VenueArt } from '../components/VenueArt';
import { CardCarousel } from '../components/LuxuryCarousel';

interface ShopViewProps {
  stores: Store[];
  products: StoreProduct[];
  cart: CartItem[];
  currency?: CurrencyCode;
  lang: Language;
  initialCategory?: StoreCategory | 'all';
  onAddToCart: (productId: string) => void;
  onUpdateCartQty: (productId: string, delta: number) => void;
  onOpenCart: () => void;
}

const CAT_META: Record<
  StoreCategory | 'all',
  { label: string; labelAr: string; desc: string; icon: typeof StoreIcon; artVariant: 'amber' | 'plum' | 'emerald' | 'indigo' }
> = {
  all: {
    label: 'All Stores',
    labelAr: 'كل المتاجر',
    desc: 'Cigar lounges, tobacco ateliers & late-night local stores.',
    icon: StoreIcon,
    artVariant: 'indigo',
  },
  cigar: {
    label: 'Cigar Shop',
    labelAr: 'متجر السيجار',
    desc: 'Hand-rolled Cuban & Dominican cigars, humidors & torch lighters.',
    icon: Flame,
    artVariant: 'amber',
  },
  tobacco: {
    label: 'Tobacco Shop',
    labelAr: 'متجر التبغ',
    desc: 'Artisan shisha & pipe tobacco blends, charcoal & clay bowls.',
    icon: Wind,
    artVariant: 'plum',
  },
  local: {
    label: 'Local Stores',
    labelAr: 'متاجر محلية',
    desc: 'Night mezze boxes, cakes, roses, craft mixers & crystal sets.',
    icon: Sparkles,
    artVariant: 'emerald',
  },
};

export function ShopView({
  stores,
  products,
  cart,
  currency = 'AED',
  lang,
  initialCategory = 'all',
  onAddToCart,
  onUpdateCartQty,
  onOpenCart,
}: ShopViewProps) {
  const isAr = lang === 'ar';
  const [category, setCategory] = useState<StoreCategory | 'all'>(initialCategory);
  const [selectedStoreId, setSelectedStoreId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const cartQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    cart.forEach((c) => map.set(c.productId, c.qty));
    return map;
  }, [cart]);

  const totalBagCount = cart.reduce((s, c) => s + c.qty, 0);

  const visibleStores = useMemo(
    () =>
      category === 'all'
        ? stores
        : stores.filter((s) => s.category === category),
    [stores, category]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (selectedStoreId !== 'all' && p.storeId !== selectedStoreId) return false;
      if (!q) return true;
      return `${p.name} ${p.brand} ${p.description} ${p.category}`
        .toLowerCase()
        .includes(q);
    });
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, category, selectedStoreId, query, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 md:py-12 md:pb-20 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-[#C7721B] uppercase dark:text-[#E5B466]">
            {isAr ? 'التوصيل السريع 21+' : '21+ Express Marketplace'}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-[#F4EFFA]">
            {isAr
              ? 'متجر السيجار والتبغ والمتاجر المحلية'
              : 'Cigar Shop, Tobacco & Local Stores'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-[#9386A8]">
            {isAr
              ? 'اطلب الآن للتوصيل خلال 35–50 دقيقة إلى منزلك أو مباشرة إلى طاولتك في النادي.'
              : 'Curated humidors, tobacco blends, celebration cakes, and late-night essentials delivered to your door or VIP table.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className="nl-btn-primary inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-xl px-5 text-sm sm:self-auto"
        >
          <ShoppingBag className="h-4 w-4" />
          {isAr ? 'السلة' : 'View Bag'} ({totalBagCount})
        </button>
      </div>

      {/* Category Switcher */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {(['all', 'cigar', 'tobacco', 'local'] as const).map((cat) => {
          const meta = CAT_META[cat];
          const Icon = meta.icon;
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setSelectedStoreId('all');
              }}
              className={`inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-4 text-xs font-semibold transition-colors ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-[#E5B466] dark:bg-[#E5B466] dark:text-[#0B0612]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-amber-200/15 dark:bg-[#120A1E] dark:text-[#CBBFDB]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {isAr ? meta.labelAr : meta.label}
            </button>
          );
        })}
      </div>

      {/* Featured Stores Carousel */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
            {isAr ? 'المتاجر العالمية المعتمدة' : 'Worldwide Partner Stores'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-[#9386A8]">
            {visibleStores.length} stores
          </span>
        </div>
        <CardCarousel
          ariaLabel="Worldwide partner stores"
          itemCount={visibleStores.length}
          className="mt-2"
        >
          {visibleStores.map((st) => {
            const active = selectedStoreId === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() =>
                  setSelectedStoreId((prev) => (prev === st.id ? 'all' : st.id))
                }
                className={`w-[82vw] max-w-[320px] shrink-0 snap-start overflow-hidden rounded-2xl border text-left transition-colors sm:w-[300px] ${
                  active
                    ? 'border-[#C7721B] bg-amber-50/40 dark:border-[#E5B466] dark:bg-[#1D112B]'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-amber-200/15 dark:bg-[#120A1E]'
                }`}
              >
                <VenueArt
                  variant={st.themeVariant}
                  imageUrl={getStoreCategoryPhoto(st.category)}
                  alt={st.name}
                  subtitle={`${st.city} · ${st.area}`}
                  title={st.name}
                  className="h-32"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#9386A8]">
                    <span className="font-semibold uppercase">
                      {CAT_META[st.category].label}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-[#E5B466]">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {st.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-[#B6A7CA]">
                    {st.description}
                  </p>
                  <p className="mt-2 font-mono text-[11px] font-semibold text-slate-700 dark:text-[#D5C9E3]">
                    {st.etaMinutes} · Delivery {formatMoneyWithCurrency(st.deliveryFee, currency)}
                  </p>
                </div>
              </button>
            );
          })}
        </CardCarousel>
      </section>

      {/* Search + Sort Bar */}
      <div className="mt-10 grid gap-3 sm:grid-cols-4">
        <div className="relative sm:col-span-3">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAr
                ? 'ابحث عن سيجار أو معسل أو هدايا أو مشروبات...'
                : 'Search cigars, humidors, shisha blends, cakes, mixers...'
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-10 text-sm dark:border-amber-200/15 dark:bg-[#120A1E]"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')
          }
          className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium dark:border-amber-200/15 dark:bg-[#120A1E]"
        >
          <option value="featured">{isAr ? 'الأكثر طلباً' : 'Featured'}</option>
          <option value="price_asc">{isAr ? 'السعر: من الأقل' : 'Price: Low to High'}</option>
          <option value="price_desc">{isAr ? 'السعر: من الأعلى' : 'Price: High to Low'}</option>
        </select>
      </div>

      {/* Product Grid */}
      <section className="mt-6">
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-amber-200/15 dark:bg-[#120A1E]">
            <p className="font-display text-base font-bold">
              {isAr ? 'لا توجد منتجات مطابقة' : 'No products match your search'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setSelectedStoreId('all');
                setQuery('');
              }}
              className="nl-btn-primary mt-4 h-10 rounded-xl px-5 text-xs"
            >
              {isAr ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((p) => {
              const store = stores.find((s) => s.id === p.storeId);
              const qty = cartQtyMap.get(p.id) || 0;
              const variant = CAT_META[p.category].artVariant;
              return (
                <article
                  key={p.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]"
                >
                  <VenueArt
                    variant={variant}
                    imageUrl={getStoreCategoryPhoto(p.category)}
                    alt={p.name}
                    subtitle={p.brand}
                    title={p.badge || CAT_META[p.category].label}
                    className="h-40"
                  />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-[#9386A8]">
                      <span className="truncate">{store?.name || p.brand}</span>
                      {p.ageRestricted && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[#C7721B] dark:text-[#E5B466]">
                          <ShieldCheck className="h-3 w-3" />
                          21+
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-[#F4EFFA]">
                      {p.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-[#B6A7CA]">
                      {p.description}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-[#9386A8]">
                      {p.unit} · {p.stock} in stock
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-amber-200/10">
                      <span className="font-mono text-base font-bold text-slate-900 tabular-nums dark:text-[#F4D186]">
                        {formatMoneyWithCurrency(p.price, currency)}
                      </span>
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddToCart(p.id)}
                          className="nl-btn-primary h-9 rounded-xl px-3.5 text-xs"
                        >
                          {isAr ? 'أضف للسلة' : 'Add'}
                        </button>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(p.id, -1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 dark:border-amber-200/20"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center font-mono text-xs font-bold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateCartQty(p.id, 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
