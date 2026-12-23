import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

interface CardCarouselProps {
  children: ReactNode;
  ariaLabel: string;
  itemCount?: number;
  className?: string;
}

/** Smooth horizontal scroll-snap carousel with gold arrows and progress dots */
export function CardCarousel({
  children,
  ariaLabel,
  itemCount = 0,
  className = '',
}: CardCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    if (itemCount > 1) {
      const ratio = el.scrollLeft / maxScroll;
      setActiveIndex(Math.min(itemCount - 1, Math.round(ratio * (itemCount - 1))));
    }
  }, [itemCount]);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  const scrollByDirection = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: dir * distance, behavior: 'smooth' });
  };

  const scrollToIndex = (idx: number) => {
    const el = trackRef.current;
    if (!el || itemCount <= 1) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    el.scrollTo({
      left: (idx / (itemCount - 1)) * maxScroll,
      behavior: 'smooth',
    });
  };

  return (
    <div className={`relative ${className}`} aria-roledescription="carousel" aria-label={ariaLabel}>
      <div className="mb-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => scrollByDirection(-1)}
          disabled={!canPrev}
          aria-label="Scroll previous"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C79338]/35 bg-white text-slate-800 shadow-xs transition-all hover:border-[#C79338] hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-[#140B21] dark:text-[#F5DC9F] dark:hover:bg-[#211334]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollByDirection(1)}
          disabled={!canNext}
          aria-label="Scroll next"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C79338]/35 bg-white text-slate-800 shadow-xs transition-all hover:border-[#C79338] hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-[#140B21] dark:text-[#F5DC9F] dark:hover:bg-[#211334]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      {itemCount > 1 && (
        <div className="mt-2 flex items-center justify-center gap-1.5">
          {Array.from({ length: Math.min(itemCount, 8) }).map((_, idx) => {
            const mapped =
              itemCount > 8
                ? Math.round((idx / 7) * (itemCount - 1))
                : idx;
            const isActive =
              itemCount > 8
                ? Math.abs(activeIndex - mapped) <= 1
                : activeIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Go to slide ${mapped + 1}`}
                onClick={() => scrollToIndex(mapped)}
                className={`h-1.5 rounded-full transition-all ${
                  isActive
                    ? 'w-6 bg-[#C7721B] dark:bg-[#E5B466]'
                    : 'w-1.5 bg-slate-300 hover:bg-slate-400 dark:bg-amber-200/25'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface HeroSlide {
  id: string;
  imageUrl: string;
  kicker: string;
  title: string;
  subtitle: string;
  location: string;
  ctaLabel: string;
  onCta: () => void;
}

interface HeroSpotlightCarouselProps {
  slides: HeroSlide[];
  autoPlayMs?: number;
}

/** Cinematic luxury spotlight carousel with auto-play, pause toggle, and smooth crossfade */
export function HeroSpotlightCarousel({
  slides,
  autoPlayMs = 5500,
}: HeroSpotlightCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [paused, slides.length, autoPlayMs]);

  if (slides.length === 0) return null;
  const active = slides[index % slides.length];

  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-[#C79338]/30 bg-[#090411] shadow-xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Worldwide nightlife spotlight"
    >
      <div className="relative h-[300px] sm:h-[340px] lg:h-[380px]">
        {slides.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.imageUrl}
            alt={slide.title}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              idx === index ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          />
        ))}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#07030D]/95 via-[#07030D]/45 to-[#07030D]/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#07030D]/80 via-transparent to-transparent"
          aria-hidden="true"
        />

        {/* Slide Content */}
        <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-[#F2CB86] uppercase">
              {active.kicker} · {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm hover:bg-black/65"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                aria-label="Previous spotlight slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm hover:bg-black/65"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
                aria-label="Next spotlight slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-sm hover:bg-black/65"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wider text-[#F5DC9F] uppercase">
              {active.location}
            </p>
            <h3 className="mt-1.5 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
              {active.title}
            </h3>
            <p className="mt-2 line-clamp-2 text-sm text-[#E7D8C2]">
              {active.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={active.onCta}
                className="nl-btn-primary h-10 rounded-xl px-5 text-xs"
              >
                {active.ctaLabel}
              </button>

              <div className="flex items-center gap-1.5">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`View slide ${idx + 1}: ${s.title}`}
                    onClick={() => setIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === index ? 'w-7 bg-[#E5B466]' : 'w-2 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
