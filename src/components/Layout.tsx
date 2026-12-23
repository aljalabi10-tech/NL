import {
  CarFront,
  Compass,
  Home,
  LayoutDashboard,
  Moon,
  ShoppingBag,
  Sun,
  UserCircle2,
} from 'lucide-react';
import type { AppRoute, ThemeMode, User } from '../types';
import type { CurrencyCode } from '../data/currency';
import { BrandMark } from './BrandMark';
import { CurrencySwitcher } from './CurrencySwitcher';

interface TopBarProps {
  route: AppRoute;
  user: User | null;
  theme: ThemeMode;
  lang: 'en' | 'ar';
  currency?: CurrencyCode;
  onChangeCurrency?: (next: CurrencyCode) => void;
  cartCount?: number;
  onOpenCart?: () => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onNavigate: (route: AppRoute) => void;
}

function getUserHomeRoute(user: User): AppRoute {
  if (user.role === 'admin') return { name: 'admin' };
  if (user.role === 'owner') return { name: 'owner' };
  return { name: 'dashboard' };
}

export function TopBar({
  route,
  user,
  theme,
  lang,
  currency = 'AED',
  onChangeCurrency,
  cartCount = 0,
  onOpenCart,
  onToggleTheme,
  onToggleLang,
  onNavigate,
}: TopBarProps) {
  const navItems: { label: string; target: AppRoute; active: boolean; isPricing?: boolean }[] = [
    { label: lang === 'ar' ? 'الرئيسية' : 'Home', target: { name: 'landing' }, active: route.name === 'landing' },
    {
      label: lang === 'ar' ? 'اكتشف' : 'Discover',
      target: { name: 'discover' },
      active: route.name === 'discover' || route.name === 'venue',
    },
    {
      label: lang === 'ar' ? 'المتجر' : 'Shop',
      target: { name: 'shop' },
      active: route.name === 'shop' || route.name === 'checkout',
    },
    {
      label: lang === 'ar' ? 'الأسطول والحراسة' : 'Fleet & VIP',
      target: { name: 'concierge' },
      active: route.name === 'concierge',
    },
    {
      label: lang === 'ar' ? 'الدليل' : 'Advisor',
      target: { name: 'advisor' },
      active: route.name === 'advisor',
    },
    { label: lang === 'ar' ? 'الدي جي' : 'DJs', target: { name: 'djs' }, active: route.name === 'djs' },
    { label: lang === 'ar' ? 'النادي' : 'Club', target: { name: 'club' }, active: route.name === 'club' },
  ];

  const handleNavClick = (item: (typeof navItems)[number]) => {
    if (item.isPricing) {
      if (route.name !== 'landing') {
        onNavigate({ name: 'landing' });
        setTimeout(() => {
          document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    onNavigate(item.target);
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 bg-[#F7F5FA]/90 backdrop-blur-md transition-colors dark:border-amber-200/12 dark:bg-[#08040E]/90">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate({ name: 'landing' })}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-[#F4EFFA]"
        >
          <BrandMark size={28} />
          <span>
            NIGHT<span className="text-[#C7721B] dark:text-[#E5B466]">LIFE</span>
          </span>
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-5 md:flex lg:gap-6"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item)}
              className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-semibold transition-colors ${
                item.active
                  ? 'text-[#C7721B] dark:text-[#E5B466]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-[#CBBFDB] dark:hover:text-white'
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#C7721B] dark:bg-[#E5B466]" />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Currency + Language + Theme + Primary CTA */}
        <div className="flex shrink-0 items-center gap-2">
          {onChangeCurrency && (
            <div className="hidden sm:block">
              <CurrencySwitcher
                currency={currency}
                onChangeCurrency={onChangeCurrency}
                compact
              />
            </div>
          )}

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
            className="flex h-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 dark:border-amber-200/15 dark:bg-[#140B21] dark:text-[#E5B466] dark:hover:bg-[#1E1130]"
          >
            {lang === 'ar' ? 'EN' : 'ع'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-amber-200/15 dark:bg-[#140B21] dark:text-[#E5B466] dark:hover:bg-[#1E1130]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={lang === 'ar' ? 'فتح سلة التسوق' : 'Open shopping bag'}
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-amber-200/15 dark:bg-[#140B21] dark:text-[#E5B466] dark:hover:bg-[#1E1130]"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C7721B] px-1 font-mono text-[10px] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate(user ? getUserHomeRoute(user) : { name: 'login' })}
            className="nl-btn-primary h-10 shrink-0 whitespace-nowrap rounded-xl px-4 text-sm"
          >
            {user ? user.name.split(' ')[0] : lang === 'ar' ? 'دخول' : 'Sign In'}
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  route,
  user,
  lang = 'en',
  onNavigate,
}: {
  route: AppRoute;
  user: User | null;
  lang?: 'en' | 'ar';
  onNavigate: (route: AppRoute) => void;
}) {
  const accountRoute: AppRoute = user ? getUserHomeRoute(user) : { name: 'login' };
  const items = [
    {
      label: lang === 'ar' ? 'الرئيسية' : 'Home',
      icon: Home,
      target: { name: 'landing' } as AppRoute,
      active: route.name === 'landing',
    },
    {
      label: lang === 'ar' ? 'اكتشف' : 'Discover',
      icon: Compass,
      target: { name: 'discover' } as AppRoute,
      active: route.name === 'discover' || route.name === 'venue',
    },
    {
      label: lang === 'ar' ? 'المتجر' : 'Shop',
      icon: ShoppingBag,
      target: { name: 'shop' } as AppRoute,
      active: route.name === 'shop' || route.name === 'checkout',
    },
    {
      label: lang === 'ar' ? 'الأسطول' : 'Fleet & VIP',
      icon: CarFront,
      target: { name: 'concierge' } as AppRoute,
      active: route.name === 'concierge',
    },
    {
      label: user
        ? lang === 'ar'
          ? 'حسابي'
          : 'Account'
        : lang === 'ar'
          ? 'دخول'
          : 'Sign In',
      icon: user ? LayoutDashboard : UserCircle2,
      target: accountRoute,
      active:
        route.name === 'login' ||
        route.name === 'dashboard' ||
        route.name === 'owner' ||
        route.name === 'admin',
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed right-0 bottom-0 left-0 z-40 grid h-16 grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-amber-200/15 dark:bg-[#0D0616]/95 md:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => onNavigate(item.target)}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
              item.active
                ? 'text-[#C7721B] dark:text-[#E5B466]'
                : 'text-slate-500 dark:text-[#9386A8]'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function SiteFooter({
  lang = 'en',
  currency = 'AED',
  onChangeCurrency,
  onNavigate,
}: {
  lang?: 'en' | 'ar';
  currency?: CurrencyCode;
  onChangeCurrency?: (next: CurrencyCode) => void;
  onNavigate: (route: AppRoute) => void;
}) {
  return (
    <footer className="border-t border-[#C79338]/20 bg-white pb-24 text-slate-600 dark:bg-[#090411] dark:text-[#C8B9A6] md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'landing' })}
              className="flex items-center gap-2.5 font-display text-2xl font-bold text-slate-900 dark:text-[#F7F1E6]"
            >
              <BrandMark size={28} />
              <span>
                NIGHT<span className="text-[#B8791E] dark:text-[#E5B466]">LIFE</span>
              </span>
            </button>
            <p className="mt-4 max-w-md text-sm leading-relaxed">
              {lang === 'ar'
                ? 'منصة حجز الطاولات والاحتفالات الخاصة ومتاجر السيجار والتبغ وتجارب VIP في أرقى الوجهات في الخليج والعالم.'
                : "Luxury venue reservations, global nightlife advisor rankings, VIP escort care, and 21+ cigar, tobacco & local express delivery."}
            </p>
            {onChangeCurrency && (
              <div className="mt-5 flex items-center gap-2.5">
                <CurrencySwitcher
                  currency={currency}
                  onChangeCurrency={onChangeCurrency}
                />
                <span className="text-xs text-slate-500 dark:text-[#9E8FB5]">
                  47 worldwide currencies
                </span>
              </div>
            )}
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-slate-900 dark:text-[#F4EFFA]">
              Explore
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'discover', type: 'Nightclub' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  Nightclubs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'discover', type: 'Lounge' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  Lounges & Bars
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'discover', type: 'Sports' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  Sports & UFC
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'djs' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  Resident DJs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'shop' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  Cigar, Tobacco &amp; Local Stores
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'concierge', tab: 'car_rental' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  Luxury Cars &amp; Chauffeur
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'concierge', tab: 'escort_guard' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  VIP Escorts &amp; Bodyguards
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'concierge', tab: 'delivery' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  Express Logistics &amp; Delivery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'club' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  Club Card &amp; Rewards
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-slate-900 dark:text-[#F4EFFA]">
              Platform
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'login' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  Sign In / Register
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'login' })}
                  className="hover:text-[#C7721B] dark:hover:text-[#E5B466]"
                >
                  List Your Venue
                </button>
              </li>
              <li>21+ Only · ID verification at entry</li>
              <li>Dubai · Abu Dhabi · Doha · Riyadh</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-amber-200/10 dark:text-[#8E81A2] sm:flex-row sm:items-center">
          <span>© 2026 NIGHTLIFE Technologies. All rights reserved.</span>
          <span>Transparent pricing · Instant confirmation · No hidden fees</span>
        </div>
      </div>
    </footer>
  );
}
