import { useState } from 'react';
import {
  Calendar,
  Clock,
  Compass,
  Crown,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  ShieldCheck,
  User as UserIcon,
  Users,
} from 'lucide-react';
import type {
  AppRoute,
  Booking,
  ClubBilling,
  ClubTier,
  StoreOrder,
  User,
  Venue,
  WaitlistEntry,
} from '../types';
import {
  CLUB_TIERS,
  getUserClubTier,
  getUserVipCarePoints,
} from '../data/membership';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';
import { getVenuePhoto } from '../data/media';
import {
  fmtDate,
  fmtDateTime,
  initials,
  maskPhone,
} from '../data/seed';
import { VenueArt } from '../components/VenueArt';
import { MembershipCard } from '../components/MembershipCard';

interface GuestDashboardProps {
  user: User;
  venues: Venue[];
  bookings: Booking[];
  waitlist: WaitlistEntry[];
  orders?: StoreOrder[];
  currency?: CurrencyCode;
  favorites: string[];
  onToggleFavorite: (venueId: string) => void;
  onShowPass: (booking: Booking) => void;
  onOpenSplit: (booking: Booking) => void;
  onCancelBooking: (bookingId: string) => void;
  onRemoveWaitlist: (id: string) => void;
  onTrackOrder?: (order: StoreOrder) => void;
  onReorder?: (order: StoreOrder) => void;
  onSelectClubTier: (tier: ClubTier, billing: ClubBilling) => void;
  onVerifyAge: () => void;
  onLogout: () => void;
  onNavigate: (route: AppRoute) => void;
}

type GuestTab = 'upcoming' | 'orders' | 'waitlist' | 'past' | 'saved' | 'club' | 'profile';

export function GuestDashboard({
  user,
  venues,
  bookings,
  waitlist,
  orders = [],
  currency = 'AED',
  favorites,
  onToggleFavorite,
  onShowPass,
  onOpenSplit,
  onCancelBooking,
  onRemoveWaitlist,
  onTrackOrder,
  onReorder,
  onSelectClubTier,
  onVerifyAge,
  onLogout,
  onNavigate,
}: GuestDashboardProps) {
  const [tab, setTab] = useState<GuestTab>('upcoming');
  const fmt = (n: number) => formatMoneyWithCurrency(n, currency);
  const clubTier = getUserClubTier(user);
  const clubConfig = CLUB_TIERS[clubTier];
  const vipCarePoints = getUserVipCarePoints(user);

  const userBookings = bookings.filter((b) => b.guestId === user.id);
  const upcoming = userBookings.filter((b) =>
    ['pending', 'confirmed'].includes(b.status)
  );
  const past = userBookings.filter((b) =>
    ['completed', 'cancelled', 'no_show'].includes(b.status)
  );
  const userOrders = orders.filter(
    (o) => o.customerId === user.id || o.phone === user.phone
  );
  const myWaitlist = waitlist.filter(
    (w) => (w.guestId === user.id || w.phone === user.phone) && w.status !== 'removed'
  );
  const savedVenues = venues.filter((v) => favorites.includes(v.id));
  const totalSpent = userBookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.total, 0);

  const navItems: { id: GuestTab; label: string; icon: typeof Calendar }[] = [
    { id: 'upcoming', label: `Upcoming (${upcoming.length})`, icon: Calendar },
    { id: 'orders', label: `Orders & Tracking (${userOrders.length})`, icon: Package },
    { id: 'waitlist', label: `Waitlist (${myWaitlist.length})`, icon: Clock },
    { id: 'club', label: `${clubConfig.name} Card`, icon: Crown },
    { id: 'past', label: `History (${past.length})`, icon: Calendar },
    { id: 'saved', label: `Saved (${savedVenues.length})`, icon: Heart },
    { id: 'profile', label: 'Profile & 21+', icon: UserIcon },
  ];

  const renderBookingRows = (list: Booking[], emptyText: string) => {
    if (list.length === 0) {
      return (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-amber-200/15 dark:bg-[#120A1E]">
          <p className="font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
            {emptyText}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-[#9386A8]">
            Explore curated clubs, lounges, and rooftop terraces to reserve your seat.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'discover' })}
            className="nl-btn-primary mt-5 h-10 rounded-xl px-5 text-sm"
          >
            Browse Venues
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {list.map((b) => {
          const venue = venues.find((v) => v.id === b.venueId);
          if (!venue) return null;
          const statusLabel =
            b.status === 'confirmed'
              ? 'Confirmed'
              : b.status === 'pending'
                ? 'Pending'
                : b.status === 'completed'
                  ? 'Completed'
                  : 'Cancelled';
          const statusCls =
            b.status === 'confirmed'
              ? 'text-emerald-700 dark:text-emerald-400'
              : b.status === 'pending'
                ? 'text-amber-700 dark:text-amber-400'
                : b.status === 'completed'
                  ? 'text-slate-600 dark:text-[#B6A7CA]'
                  : 'text-rose-700 dark:text-rose-400';
          return (
            <article
              key={b.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-amber-200/15 dark:bg-[#120A1E]"
            >
              <div className="flex items-center gap-4">
                <VenueArt
                  variant={venue.themeVariant}
                  imageUrl={getVenuePhoto(venue)}
                  alt={venue.name}
                  aspect="thumb"
                  className="rounded-xl"
                />
                <div className="min-w-0">
                  <p className={`text-xs font-semibold ${statusCls}`}>
                    {statusLabel} · Table {b.tableLabel}
                    {b.escortGuardAddon ? ' · Escort Guard' : ''}
                    {b.vipCareAddon ? ' · VIP Care' : ''}
                    {b.promoCode ? ` · Promo ${b.promoCode}` : ''}
                  </p>
                  <h3 className="mt-0.5 truncate font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                    {venue.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                    {venue.city}, {venue.area} · {fmtDateTime(b.date)} · {b.partySize}{' '}
                    guests
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
                <div className="mr-1 text-left sm:text-right">
                  <p className="font-mono text-base font-bold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                    {fmt(b.total)}
                  </p>
                  <p className="text-[11px] text-slate-500 tabular-nums dark:text-[#9386A8]">
                    Deposit: {fmt(b.deposit)}
                  </p>
                </div>

                {b.status === 'confirmed' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenSplit(b)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-amber-200/20 dark:text-[#F4EFFA] dark:hover:bg-white/5"
                    >
                      <Users className="h-3.5 w-3.5" />
                      Split &amp; RSVP
                    </button>
                    <button
                      type="button"
                      onClick={() => onShowPass(b)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-[#E5B466] dark:text-[#0B0612]"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      Pass
                    </button>
                  </>
                )}

                {['pending', 'confirmed'].includes(b.status) && (
                  <button
                    type="button"
                    onClick={() => onCancelBooking(b.id)}
                    className="h-10 rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-950/30"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 md:pb-16 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-amber-200/15 dark:bg-[#120A1E]">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-amber-200/10">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4B1468] to-[#155B44] font-display text-sm font-bold text-white">
                {initials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-slate-900 dark:text-[#F4EFFA]">
                  {user.name}
                </p>
                <p className="truncate font-mono text-xs text-slate-500 dark:text-[#9386A8]">
                  {maskPhone(user.phone)}
                </p>
              </div>
            </div>

            <nav className="mt-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-[#CBBFDB] dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => onNavigate({ name: 'discover' })}
                className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-[#CBBFDB] dark:hover:bg-white/5"
              >
                <Compass className="h-4 w-4 shrink-0" />
                Explore Venues
              </button>
            </nav>

            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-amber-200/10">
              <button
                type="button"
                onClick={onLogout}
                className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/30"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-9">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-[#F4EFFA] sm:text-3xl">
                Hello, {user.name.split(' ')[0]}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-[#9386A8]">
                Manage your reservations, saved venues, and entry passes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'discover' })}
              className="nl-btn-primary inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-xl px-4 text-xs sm:self-auto"
            >
              <Plus className="h-4 w-4" />
              Book a Table
            </button>
          </div>

          {/* Stats Strip */}
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: 'Upcoming', value: String(upcoming.length) },
              { label: 'Total Spend', value: fmt(totalSpent) },
              {
                label: 'Club Card & Points',
                value: `${clubConfig.metal} ${clubConfig.name} · ${vipCarePoints} pts`,
              },
              {
                label: '21+ Status',
                value: user.ageVerified ? 'Verified' : 'Pending',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-amber-200/15 dark:bg-[#120A1E]"
              >
                <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                  {stat.label}
                </p>
                <p className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Active Tab View */}
          <div className="mt-6">
            {tab === 'upcoming' &&
              renderBookingRows(upcoming, 'No upcoming bookings yet')}
            {tab === 'orders' &&
              (userOrders.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-amber-200/15 dark:bg-[#120A1E]">
                  <Package className="mx-auto h-9 w-9 text-slate-300 dark:text-[#4F4269]" />
                  <p className="mt-2 font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                    No store orders yet
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-[#9386A8]">
                    Order cigars, tobacco blends, or local essentials for live-tracked delivery.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'shop' })}
                    className="nl-btn-primary mt-5 h-10 rounded-xl px-5 text-sm"
                  >
                    Visit Luxury Stores
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {userOrders.map((ord) => {
                    const statusLabel = ord.status.replace(/_/g, ' ');
                    const isDelivered = ord.status === 'delivered';
                    const isCancelled = ord.status === 'cancelled';
                    return (
                      <article
                        key={ord.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-amber-200/15 dark:bg-[#120A1E]"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-[#C7721B] dark:text-[#E5B466]">
                              {ord.id}
                            </span>
                            <span
                              className={`font-semibold capitalize ${
                                isDelivered
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : isCancelled
                                    ? 'text-rose-700 dark:text-rose-400'
                                    : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {statusLabel}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-500 dark:text-[#9386A8]">
                              {fmtDateTime(ord.createdAt)}
                            </span>
                          </div>
                          <h3 className="mt-1 truncate font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                            {ord.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                          </h3>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-[#9386A8]">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">
                              {ord.address}, {ord.city} · {ord.deliverySpeed.replace(/_/g, ' ')}
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                          <div className="mr-1 text-left sm:text-right">
                            <p className="font-mono text-base font-bold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                              {fmt(ord.total)}
                            </p>
                            <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                              +{ord.vipCareEarned} VIP Care pts
                            </p>
                          </div>

                          {onTrackOrder && !isCancelled && (
                            <button
                              type="button"
                              onClick={() => onTrackOrder(ord)}
                              className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-xs"
                            >
                              <MapPin className="h-3.5 w-3.5" />
                              Track Live
                            </button>
                          )}
                          {onReorder && (
                            <button
                              type="button"
                              onClick={() => onReorder(ord)}
                              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-amber-200/20 dark:text-[#F4EFFA] dark:hover:bg-white/5"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Reorder
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => window.print()}
                            aria-label="Print receipt"
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-amber-200/15 dark:text-[#CBBFDB] dark:hover:bg-white/5"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            Receipt
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ))}
            {tab === 'past' &&
              renderBookingRows(past, 'No past reservations yet')}
            {tab === 'waitlist' &&
              (myWaitlist.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-amber-200/15 dark:bg-[#120A1E]">
                  <p className="font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                    No active waitlist requests
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-[#9386A8]">
                    Tap any booked VIP table on a venue floor plan to join its priority waitlist.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'discover' })}
                    className="nl-btn-primary mt-5 h-10 rounded-xl px-5 text-sm"
                  >
                    Browse Venues
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {myWaitlist.map((w) => {
                    const venue = venues.find((v) => v.id === w.venueId);
                    const offered = w.status === 'offered';
                    return (
                      <article
                        key={w.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-amber-200/15 dark:bg-[#120A1E]"
                      >
                        <div className="flex items-center gap-4">
                          {venue && (
                            <VenueArt
                              variant={venue.themeVariant}
                              imageUrl={getVenuePhoto(venue)}
                              alt={venue.name}
                              aspect="thumb"
                              className="rounded-xl"
                            />
                          )}
                          <div className="min-w-0">
                            <p
                              className={`text-xs font-semibold ${
                                offered
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {offered ? 'Table Offered' : 'Waiting'} · Table {w.tableLabel}
                            </p>
                            <h3 className="mt-0.5 truncate font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                              {venue?.name || 'Venue'}
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                              {venue ? `${venue.city}, ${venue.area} · ` : ''}
                              Preferred {w.preferredTime} · {w.partySize} guests
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                          {offered && venue && (
                            <button
                              type="button"
                              onClick={() =>
                                onNavigate({
                                  name: 'venue',
                                  venueId: venue.id,
                                  preselectTableId: w.tableId,
                                })
                              }
                              className="nl-btn-primary h-10 rounded-xl px-4 text-xs"
                            >
                              View Venue
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onRemoveWaitlist(w.id)}
                            className="h-10 rounded-xl border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-950/30"
                          >
                            Remove
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ))}
            {tab === 'saved' &&
              (savedVenues.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-amber-200/15 dark:bg-[#120A1E]">
                  <p className="font-display text-base font-bold">No saved venues yet</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-[#9386A8]">
                    Tap the heart on any venue while browsing to bookmark it here.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'discover' })}
                    className="nl-btn-primary mt-5 h-10 rounded-xl px-5 text-sm"
                  >
                    Discover Venues
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {savedVenues.map((venue) => (
                    <article
                      key={venue.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]"
                    >
                      <VenueArt
                        variant={venue.themeVariant}
                        imageUrl={getVenuePhoto(venue)}
                        alt={venue.name}
                        subtitle={`${venue.city} · ${venue.area}`}
                        title={venue.name}
                        className="h-36"
                      />
                      <div className="flex items-center justify-between p-4">
                        <span className="font-mono text-xs font-semibold tabular-nums">
                          From {fmt(venue.minSpend)}
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(venue.id)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-amber-200/15 dark:text-[#B6A7CA]"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate({ name: 'venue', venueId: venue.id })
                            }
                            className="nl-btn-primary rounded-lg px-3 py-1.5 text-xs"
                          >
                            Book
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ))}

            {tab === 'club' && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <MembershipCard
                    tier={clubTier}
                    memberName={user.name}
                    memberId={user.id}
                    vipCarePoints={vipCarePoints}
                  />
                  <p className="mt-3 text-center text-xs text-slate-500 dark:text-[#9386A8]">
                    Tap card to flip for active benefits &amp; entry barcode.
                  </p>
                </div>

                <div className="space-y-4 lg:col-span-6">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-amber-200/15 dark:bg-[#120A1E]">
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                      {clubConfig.metal} {clubConfig.name} Benefits
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-[#9386A8]">
                      Automatic −{clubConfig.discountPercent}% discount · {clubConfig.pointsMultiplier}× VIP Care Points earn rate
                    </p>
                    <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-[#D5C9E3]">
                      {clubConfig.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C7721B] dark:bg-[#E5B466]" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {clubTier !== 'gold' && (
                        <button
                          type="button"
                          onClick={() => onSelectClubTier('gold', 'monthly')}
                          className="nl-btn-primary h-10 rounded-xl px-4 text-xs"
                        >
                          Upgrade to Gold Crown
                        </button>
                      )}
                      {clubTier === 'brass' && (
                        <button
                          type="button"
                          onClick={() => onSelectClubTier('silver', 'monthly')}
                          className="h-10 rounded-xl border border-slate-300 px-4 text-xs font-semibold hover:bg-slate-50 dark:border-amber-200/20 dark:hover:bg-white/5"
                        >
                          Try Silver Luxury
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onNavigate({ name: 'club' })}
                        className="h-10 rounded-xl border border-slate-300 px-4 text-xs font-semibold hover:bg-slate-50 dark:border-amber-200/20 dark:hover:bg-white/5"
                      >
                        Redeem Rewards &amp; Compare
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'profile' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                    Account Details
                  </h2>
                  <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-[#9386A8]">
                        Full Name
                      </dt>
                      <dd className="mt-0.5 font-semibold">{user.name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-[#9386A8]">
                        Mobile Number
                      </dt>
                      <dd className="mt-0.5 font-mono font-semibold">
                        {maskPhone(user.phone)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-[#9386A8]">
                        Loyalty Tier
                      </dt>
                      <dd className="mt-0.5 font-semibold">
                        {user.loyaltyTier || 'New'} ({user.loyaltyPoints || 0} pts)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-[#9386A8]">
                        Member Since
                      </dt>
                      <dd className="mt-0.5 font-semibold">{fmtDate(user.createdAt)}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                        <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        21+ Age Verification
                      </h3>
                      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
                        Required to enter nightlife venues across the GCC. Only a
                        pass/fail verification flag is stored — never ID images or
                        biometrics.
                      </p>
                    </div>
                    {user.ageVerified ? (
                      <span className="shrink-0 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        Verified 21+
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={onVerifyAge}
                        className="nl-btn-primary h-10 shrink-0 rounded-xl px-4 text-xs"
                      >
                        Verify Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
