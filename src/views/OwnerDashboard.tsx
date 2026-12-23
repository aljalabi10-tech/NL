import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Clock,
  Download,
  Grid2x2,
  Home,
  LogOut,
  Move,
  Plus,
  Search,
  Settings,
  Tag,
  Trash2,
  UtensilsCrossed,
  Music,
} from 'lucide-react';
import type {
  Booking,
  BookingStatus,
  PromoCode,
  TableTier,
  User,
  Venue,
  VenueType,
  WaitlistEntry,
} from '../types';
import {
  downloadBookingsCsv,
  fmtDateTime,
  fmtMoney,
  initials,
  maskPhone,
} from '../data/seed';
import { Modal } from '../components/Overlays';

interface OwnerDashboardProps {
  user: User;
  venues: Venue[];
  users: User[];
  bookings: Booking[];
  waitlist: WaitlistEntry[];
  promos: PromoCode[];
  onRegisterVenue: (data: {
    name: string;
    type: VenueType;
    city: string;
    area: string;
  }) => void;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  onToggleTableStatus: (venueId: string, tableId: string) => void;
  onMoveTable: (venueId: string, tableId: string, x: number, y: number) => void;
  onAddTable: (
    venueId: string,
    data: { label: string; capacity: number; tier: TableTier; minSpend: number }
  ) => void;
  onAddMenuItem: (
    venueId: string,
    data: { section: string; name: string; price: number; description: string }
  ) => void;
  onRemoveMenuItem: (venueId: string, itemId: string) => void;
  onAddEntertainment: (
    venueId: string,
    data: {
      name: string;
      type: 'DJ' | 'Live Band' | 'Host';
      genre: string;
      day: string;
      time: string;
      featured: boolean;
    }
  ) => void;
  onRemoveEntertainment: (venueId: string, itemId: string) => void;
  onAddPromo: (data: {
    code: string;
    venueId: string;
    discountType: 'percent' | 'fixed';
    value: number;
    minSpend: number;
  }) => void;
  onTogglePromo: (promoId: string) => void;
  onDeletePromo: (promoId: string) => void;
  onOfferWaitlist: (entryId: string) => void;
  onRemoveWaitlist: (entryId: string) => void;
  onUpdateVenueSettings: (
    venueId: string,
    patch: Partial<
      Pick<
        Venue,
        | 'name'
        | 'city'
        | 'area'
        | 'cover'
        | 'minSpend'
        | 'capacity'
        | 'hours'
        | 'dressCode'
        | 'description'
      >
    >
  ) => void;
  onLogout: () => void;
}

type OwnerPage =
  | 'overview'
  | 'bookings'
  | 'tables'
  | 'menus'
  | 'entertainment'
  | 'promos'
  | 'waitlist'
  | 'analytics'
  | 'settings';

const HEATMAP_DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'];
const HEATMAP_SLOTS = ['6 PM', '8 PM', '10 PM', '11 PM', '12 AM', '2 AM'];
const HEATMAP_MATRIX: number[][] = [
  [35, 55, 78, 72, 48, 22],
  [48, 72, 95, 98, 86, 62],
  [42, 68, 92, 100, 94, 70],
  [38, 60, 74, 65, 42, 20],
  [18, 28, 36, 30, 20, 12],
  [22, 34, 42, 35, 24, 15],
  [28, 44, 58, 52, 34, 18],
];

export function OwnerDashboard({
  user,
  venues,
  users,
  bookings,
  waitlist,
  promos,
  onRegisterVenue,
  onUpdateBookingStatus,
  onToggleTableStatus,
  onMoveTable,
  onAddTable,
  onAddMenuItem,
  onRemoveMenuItem,
  onAddEntertainment,
  onRemoveEntertainment,
  onAddPromo,
  onTogglePromo,
  onDeletePromo,
  onOfferWaitlist,
  onRemoveWaitlist,
  onUpdateVenueSettings,
  onLogout,
}: OwnerDashboardProps) {
  const [page, setPage] = useState<OwnerPage>('overview');
  const [proMode, setProMode] = useState(false);
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState('');
  const [floorMode, setFloorMode] = useState<'drag' | 'status'>('drag');
  const [floorFilter, setFloorFilter] = useState('all');

  // Pointer drag state for floor-plan editor
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Modals
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [entModalOpen, setEntModalOpen] = useState(false);
  const [promoModalOpen, setPromoModalOpen] = useState(false);

  // Forms
  const [newVenue, setNewVenue] = useState({
    name: '',
    type: 'Lounge' as VenueType,
    city: 'Dubai',
    area: '',
  });
  const [tableForm, setTableForm] = useState({
    label: '',
    capacity: 4,
    tier: 'Premium' as TableTier,
    minSpend: 1500,
  });
  const [menuForm, setMenuForm] = useState({
    section: 'Signature Cocktails',
    name: '',
    price: 75,
    description: '',
  });
  const [entForm, setEntForm] = useState({
    name: '',
    type: 'DJ' as 'DJ' | 'Live Band' | 'Host',
    genre: '',
    day: 'Friday',
    time: '10 PM – 2 AM',
    featured: false,
  });
  const [promoForm, setPromoForm] = useState({
    code: '',
    discountType: 'percent' as 'percent' | 'fixed',
    value: 15,
    minSpend: 1000,
  });

  const venue =
    venues.find((v) => v.id === user.venueId || v.ownerId === user.id) || null;

  const [settingsForm, setSettingsForm] = useState({
    name: venue?.name || '',
    city: venue?.city || '',
    area: venue?.area || '',
    cover: venue?.cover || 0,
    minSpend: venue?.minSpend || 0,
    capacity: venue?.capacity || 0,
    hours: venue?.hours || '',
    dressCode: venue?.dressCode || '',
    description: venue?.description || '',
  });

  useEffect(() => {
    if (!venue) return;
    setSettingsForm({
      name: venue.name,
      city: venue.city,
      area: venue.area,
      cover: venue.cover,
      minSpend: venue.minSpend,
      capacity: venue.capacity,
      hours: venue.hours,
      dressCode: venue.dressCode,
      description: venue.description,
    });
  }, [venue]);

  const venueBookings = useMemo(
    () => (venue ? bookings.filter((b) => b.venueId === venue.id) : []),
    [bookings, venue]
  );

  const venueWaitlist = useMemo(
    () =>
      venue
        ? waitlist.filter(
            (w) => w.venueId === venue.id && w.status !== 'removed'
          )
        : [],
    [waitlist, venue]
  );

  const venuePromos = useMemo(
    () =>
      venue
        ? promos.filter((p) => p.venueId === 'all' || p.venueId === venue.id)
        : [],
    [promos, venue]
  );

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return venueBookings.filter((b) => {
      if (bookingFilter && b.status !== bookingFilter) return false;
      if (!q) return true;
      const guest = users.find((u) => u.id === b.guestId);
      return `${guest?.name || ''} ${guest?.phone || ''} ${b.tableLabel}`
        .toLowerCase()
        .includes(q);
    });
  }, [venueBookings, bookingSearch, bookingFilter, users]);

  const revenue = venueBookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.total, 0);

  const weeklyData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const map = new Map<string, number>(days.map((d) => [d, 0]));
    for (const b of venueBookings) {
      if (b.status === 'cancelled') continue;
      const d = new Date(b.date).toLocaleDateString('en-US', { weekday: 'short' });
      map.set(d, (map.get(d) || 0) + b.total);
    }
    const max = Math.max(...Array.from(map.values()), 1);
    return days.map((label) => ({
      label,
      value: map.get(label) || 0,
      pct: Math.max(((map.get(label) || 0) / max) * 100, 4),
    }));
  }, [venueBookings]);

  const handleCanvasPointerMove = (e: React.PointerEvent) => {
    if (!draggingId || !venue || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const snappedX = Math.max(10, Math.min(90, Math.round(rawX / 2) * 2));
    const snappedY = Math.max(16, Math.min(84, Math.round(rawY / 2) * 2));
    onMoveTable(venue.id, draggingId, snappedX, snappedY);
  };

  if (!venue) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 pb-24">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 dark:border-amber-200/18 dark:bg-[#120A1E]">
          <h1 className="font-display text-2xl font-bold">Register your venue</h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-[#9386A8]">
            Submit your venue details below. Admins approve new listings within 24 hours.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newVenue.name.trim() || !newVenue.city.trim()) return;
              onRegisterVenue(newVenue);
            }}
            className="mt-6 grid gap-4 sm:grid-cols-2"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Venue Name</label>
              <input
                required
                value={newVenue.name}
                onChange={(e) => setNewVenue({ ...newVenue, name: e.target.value })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Type</label>
              <select
                value={newVenue.type}
                onChange={(e) =>
                  setNewVenue({ ...newVenue, type: e.target.value as VenueType })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              >
                <option value="Nightclub">Nightclub</option>
                <option value="Lounge">Lounge</option>
                <option value="Bar">Bar</option>
                <option value="Sports">Sports</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">City</label>
              <input
                required
                value={newVenue.city}
                onChange={(e) => setNewVenue({ ...newVenue, city: e.target.value })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">Area</label>
              <input
                value={newVenue.area}
                onChange={(e) => setNewVenue({ ...newVenue, area: e.target.value })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
            <div className="sm:col-span-2 flex justify-between pt-2">
              <button
                type="button"
                onClick={onLogout}
                className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold"
              >
                Sign Out
              </button>
              <button type="submit" className="nl-btn-primary h-11 rounded-xl px-6 text-sm">
                Submit for Approval
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const bookedCount = venue.tables.filter((t) => t.status === 'booked').length;
  const occupancy = venue.tables.length
    ? Math.round((bookedCount / venue.tables.length) * 100)
    : 0;
  const cellPad = proMode ? 'py-2' : 'py-3';

  const menuItems: { id: OwnerPage; label: string; icon: typeof Home }[] = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'tables', label: 'Floor Editor', icon: Grid2x2 },
    { id: 'waitlist', label: `Waitlist (${venueWaitlist.length})`, icon: Clock },
    { id: 'promos', label: 'Promo Codes', icon: Tag },
    { id: 'menus', label: 'Menus', icon: UtensilsCrossed },
    { id: 'entertainment', label: 'DJs & Lineup', icon: Music },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const menuSections = Array.from(new Set(venue.menus.map((m) => m.section)));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 md:pb-16 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-amber-200/15 dark:bg-[#120A1E]">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-amber-200/10">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4B1468] to-[#C7721B] font-display text-sm font-bold text-white">
                {initials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold">{user.name}</p>
                <p className="truncate text-xs text-slate-500 dark:text-[#9386A8]">
                  Venue Owner
                </p>
              </div>
            </div>

            <nav className="mt-4 flex gap-1 overflow-x-auto lg:flex-col lg:space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPage(item.id)}
                    className={`flex h-9 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 text-left text-xs font-semibold transition-colors lg:h-10 lg:w-full lg:text-sm ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-[#CBBFDB] dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 hidden space-y-2 border-t border-slate-100 pt-4 dark:border-amber-200/10 lg:block">
              <button
                type="button"
                onClick={() => setProMode((v) => !v)}
                className="flex h-9 w-full items-center justify-between rounded-xl border border-slate-200 px-3 text-xs font-semibold dark:border-amber-200/15"
              >
                <span>Dense Pro Mode</span>
                <span className={proMode ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}>
                  {proMode ? 'ON' : 'OFF'}
                </span>
              </button>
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
              <p className="text-xs font-medium text-slate-500 dark:text-[#9386A8]">
                {venue.type} · {venue.city}, {venue.area} ·{' '}
                <span className="capitalize text-emerald-700 dark:text-emerald-400">
                  {venue.status}
                </span>
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                {venue.name}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadBookingsCsv(
                    venueBookings,
                    venues,
                    users,
                    `${venue.name.toLowerCase().replace(/\s+/g, '-')}-bookings.csv`
                  )
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold hover:bg-slate-50 dark:border-amber-200/20 dark:bg-[#140B21] dark:hover:bg-white/5"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => setTableModalOpen(true)}
                className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs"
              >
                <Plus className="h-4 w-4" />
                Add Table
              </button>
            </div>
          </div>

          {page === 'overview' && (
            <div className="mt-6 space-y-6">
              <div className={`grid grid-cols-2 ${proMode ? 'gap-2.5' : 'gap-4'} md:grid-cols-4`}>
                {[
                  { label: 'Total Bookings', value: String(venueBookings.length) },
                  { label: 'Revenue', value: fmtMoney(revenue) },
                  {
                    label: 'Occupancy',
                    value: `${occupancy}% (${bookedCount}/${venue.tables.length})`,
                  },
                  {
                    label: 'Waitlist Queue',
                    value: `${venueWaitlist.length} waiting`,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`rounded-2xl border border-slate-200 bg-white ${proMode ? 'p-3' : 'p-4'} dark:border-amber-200/15 dark:bg-[#120A1E]`}
                  >
                    <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                      {stat.label}
                    </p>
                    <p className="mt-1 font-display text-lg font-bold tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-amber-200/10">
                  <h2 className="font-display text-base font-bold">Recent Bookings</h2>
                  <button
                    type="button"
                    onClick={() => setPage('bookings')}
                    className="text-xs font-semibold text-[#C7721B] dark:text-[#E5B466]"
                  >
                    Manage all
                  </button>
                </div>
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="px-5 py-2.5">Guest</th>
                      <th className="px-4 py-2.5">Table</th>
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5 text-right">Amount</th>
                      <th className="px-5 py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {venueBookings.slice(0, 6).map((b) => {
                      const guest = users.find((u) => u.id === b.guestId);
                      return (
                        <tr key={b.id}>
                          <td className={`px-5 ${cellPad} font-semibold`}>
                            {guest?.name || 'Guest'}
                          </td>
                          <td className={`px-4 ${cellPad}`}>{b.tableLabel}</td>
                          <td className={`px-4 ${cellPad} text-xs text-slate-500 dark:text-[#9386A8]`}>
                            {fmtDateTime(b.date)}
                          </td>
                          <td className={`px-4 ${cellPad} text-right font-mono text-xs font-semibold tabular-nums`}>
                            {fmtMoney(b.total)}
                          </td>
                          <td className={`px-5 ${cellPad} text-right text-xs font-semibold capitalize`}>
                            {b.status}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === 'bookings' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-3 dark:border-amber-200/10">
                <div className="relative sm:col-span-2">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search guest name, phone, or table..."
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <select
                  value={bookingFilter}
                  onChange={(e) => setBookingFilter(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                >
                  <option value="">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="px-5 py-2.5">Guest</th>
                      <th className="px-4 py-2.5">Phone</th>
                      <th className="px-4 py-2.5">Table</th>
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5 text-right">Amount</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-5 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {filteredBookings.map((b) => {
                      const guest = users.find((u) => u.id === b.guestId);
                      return (
                        <tr key={b.id}>
                          <td className={`px-5 ${cellPad} font-semibold`}>
                            {guest?.name || 'Guest'}
                          </td>
                          <td className={`px-4 ${cellPad} font-mono text-xs text-slate-500 dark:text-[#9386A8]`}>
                            {maskPhone(guest?.phone || '')}
                          </td>
                          <td className={`px-4 ${cellPad}`}>{b.tableLabel}</td>
                          <td className={`px-4 ${cellPad} text-xs`}>{fmtDateTime(b.date)}</td>
                          <td className={`px-4 ${cellPad} text-right font-mono text-xs font-semibold tabular-nums`}>
                            {fmtMoney(b.total)}
                          </td>
                          <td className={`px-4 ${cellPad} text-xs font-semibold capitalize`}>
                            {b.status}
                          </td>
                          <td className={`px-5 ${cellPad} text-right`}>
                            <div className="inline-flex gap-1.5">
                              {b.status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateBookingStatus(b.id, 'confirmed')}
                                  className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                                >
                                  Confirm
                                </button>
                              )}
                              {b.status === 'confirmed' && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateBookingStatus(b.id, 'completed')}
                                  className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                                >
                                  Check In
                                </button>
                              )}
                              {['pending', 'confirmed'].includes(b.status) && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateBookingStatus(b.id, 'cancelled')}
                                  className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:text-rose-300"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DRAGGABLE VISUAL FLOOR-PLAN EDITOR */}
          {page === 'tables' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold">
                    Draggable Visual Floor-Plan Editor
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    {floorMode === 'drag'
                      ? 'Drag any table to reposition it live on the guest booking map (snap-to-grid).'
                      : 'Click any table to cycle Available → Booked → Offline.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-amber-200/15 dark:bg-[#0B0514]">
                    <button
                      type="button"
                      onClick={() => setFloorMode('drag')}
                      className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold ${
                        floorMode === 'drag'
                          ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                          : 'text-slate-600 dark:text-[#B6A7CA]'
                      }`}
                    >
                      <Move className="h-3.5 w-3.5" />
                      Drag Layout
                    </button>
                    <button
                      type="button"
                      onClick={() => setFloorMode('status')}
                      className={`h-8 rounded-lg px-2.5 text-xs font-semibold ${
                        floorMode === 'status'
                          ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                          : 'text-slate-600 dark:text-[#B6A7CA]'
                      }`}
                    >
                      Toggle Status
                    </button>
                  </div>
                  <select
                    value={floorFilter}
                    onChange={(e) => setFloorFilter(e.target.value)}
                    className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold dark:border-amber-200/15 dark:bg-[#0B0514]"
                  >
                    <option value="all">All</option>
                    <option value="available">Available</option>
                    <option value="booked">Booked</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>

              <div
                ref={canvasRef}
                onPointerMove={handleCanvasPointerMove}
                onPointerUp={() => setDraggingId(null)}
                onPointerLeave={() => setDraggingId(null)}
                className="relative mt-5 h-[440px] touch-none select-none overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-amber-200/15 dark:bg-[#0B0514]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(148,163,184,0.28) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              >
                <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-lg border border-dashed border-slate-300 bg-white/90 px-6 py-1.5 text-[11px] font-bold tracking-wider text-slate-500 dark:border-amber-200/20 dark:bg-[#140B21] dark:text-[#B6A7CA]">
                  DJ BOOTH &amp; MAIN STAGE
                </div>

                <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-lg border border-slate-200 bg-white/90 px-8 py-1 text-[10px] font-semibold tracking-wider text-slate-400 dark:border-amber-200/15 dark:bg-[#140B21]">
                  MAIN BAR &amp; ENTRANCE
                </div>

                {venue.tables
                  .filter((t) => floorFilter === 'all' || t.status === floorFilter)
                  .map((t) => {
                    const x = t.x ?? 50;
                    const y = t.y ?? 50;
                    const isDragging = draggingId === t.id;
                    return (
                      <div
                        key={t.id}
                        role="button"
                        tabIndex={0}
                        onPointerDown={(e) => {
                          if (floorMode === 'drag') {
                            e.currentTarget.setPointerCapture(e.pointerId);
                            setDraggingId(t.id);
                          }
                        }}
                        onClick={() => {
                          if (floorMode === 'status') {
                            onToggleTableStatus(venue.id, t.id);
                          }
                        }}
                        style={{ left: `${x}%`, top: `${y}%` }}
                        className={`absolute flex w-[92px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-xl border p-2 text-center shadow-sm transition-shadow ${
                          floorMode === 'drag' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                        } ${isDragging ? 'z-30 scale-105 ring-2 ring-[#C7721B] dark:ring-[#E5B466]' : 'z-10'} ${
                          t.status === 'available'
                            ? 'border-emerald-600/40 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/70 dark:text-emerald-200'
                            : t.status === 'booked'
                              ? 'border-amber-500/45 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/60 dark:text-amber-200'
                              : 'border-slate-300 bg-slate-200/80 text-slate-600 dark:border-white/15 dark:bg-white/10 dark:text-slate-300'
                        }`}
                      >
                        <span className="font-display text-sm font-bold leading-none">
                          {t.label}
                        </span>
                        <span className="mt-1 text-[10px]">
                          {t.tier} · {t.capacity}p
                        </span>
                        <span className="mt-0.5 font-mono text-[10px] font-semibold tabular-nums">
                          {t.status}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {page === 'waitlist' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <h2 className="font-display text-lg font-bold">Priority Waitlist Queue</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                Guests waiting on currently booked tables.
              </p>

              {venueWaitlist.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500 dark:text-[#9386A8]">
                  No guests are currently waiting.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 dark:divide-amber-200/10 dark:border-amber-200/10">
                  {venueWaitlist.map((w) => (
                    <div
                      key={w.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-4"
                    >
                      <div>
                        <p className="font-semibold">
                          {w.guestName} · Table {w.tableLabel} ({w.partySize} guests)
                        </p>
                        <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                          {maskPhone(w.phone)} · Preferred {w.preferredTime} ·{' '}
                          <span className="font-semibold capitalize text-amber-700 dark:text-amber-400">
                            {w.status}
                          </span>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {w.status === 'waiting' && (
                          <button
                            type="button"
                            onClick={() => onOfferWaitlist(w.id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Offer Table
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveWaitlist(w.id)}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:text-rose-300"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {page === 'promos' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold">Promo Code Manager</h2>
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    Active codes apply live during guest checkout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPromoModalOpen(true)}
                  className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Create Code
                </button>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="py-2.5 pr-4">Code</th>
                      <th className="px-3 py-2.5">Discount</th>
                      <th className="px-3 py-2.5">Min Spend</th>
                      <th className="px-3 py-2.5 text-right">Uses</th>
                      <th className="px-3 py-2.5">Status</th>
                      <th className="py-2.5 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {venuePromos.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-mono text-sm font-bold text-[#C7721B] dark:text-[#E5B466]">
                          {p.code}
                        </td>
                        <td className="px-3 py-3 font-semibold tabular-nums">
                          {p.discountType === 'percent'
                            ? `${p.value}% off`
                            : `${fmtMoney(p.value)} off`}
                        </td>
                        <td className="px-3 py-3 font-mono text-xs tabular-nums">
                          {fmtMoney(p.minSpend)}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">{p.uses}</td>
                        <td className="px-3 py-3 text-xs font-semibold">
                          {p.active ? 'Active' : 'Paused'}
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <div className="inline-flex gap-2">
                            <button
                              type="button"
                              onClick={() => onTogglePromo(p.id)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold dark:border-amber-200/15"
                            >
                              {p.active ? 'Pause' : 'Enable'}
                            </button>
                            {p.venueId !== 'all' && (
                              <button
                                type="button"
                                onClick={() => onDeletePromo(p.id)}
                                className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:text-rose-300"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === 'menus' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-bold">Menus &amp; Bottles</h2>
                <button
                  type="button"
                  onClick={() => setMenuModalOpen(true)}
                  className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Add Item
                </button>
              </div>
              <div className="mt-6 space-y-6">
                {menuSections.map((sec) => (
                  <div key={sec}>
                    <h3 className="text-xs font-bold tracking-wider text-[#C7721B] dark:text-[#E5B466]">
                      {sec}
                    </h3>
                    <div className="mt-2 divide-y divide-slate-100 border-t border-slate-100 dark:divide-amber-200/10 dark:border-amber-200/10">
                      {venue.menus
                        .filter((m) => m.section === sec)
                        .map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-4 py-3"
                          >
                            <div>
                              <p className="text-sm font-semibold">{item.name}</p>
                              <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                                {item.description}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-sm font-semibold tabular-nums">
                                {fmtMoney(item.price)}
                              </span>
                              <button
                                type="button"
                                aria-label={`Remove ${item.name}`}
                                onClick={() => onRemoveMenuItem(venue.id, item.id)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'entertainment' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-bold">DJ &amp; Entertainment</h2>
                <button
                  type="button"
                  onClick={() => setEntModalOpen(true)}
                  className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Add Performer
                </button>
              </div>
              <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100 dark:divide-amber-200/10 dark:border-amber-200/10">
                {venue.entertainment.map((ent) => (
                  <div
                    key={ent.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <div>
                      <p className="font-display text-base font-bold">{ent.name}</p>
                      <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                        {ent.type} · {ent.genre} · {ent.day} ({ent.time})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveEntertainment(venue.id, ent.id)}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:text-rose-300"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'analytics' && (
            <div className="mt-6 space-y-6">
              {/* Peak-Hour Occupancy Heatmap */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
                <h2 className="font-display text-lg font-bold">
                  Peak-Hour Occupancy Heatmap
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                  Historical demand intensity (% of floor capacity) by day and arrival slot.
                </p>

                <div className="mt-5 overflow-x-auto">
                  <div className="min-w-[460px]">
                    <div className="grid grid-cols-7 gap-1.5 pb-2 text-center text-[11px] font-semibold text-slate-500 dark:text-[#9386A8]">
                      <div />
                      {HEATMAP_SLOTS.map((slot) => (
                        <div key={slot}>{slot}</div>
                      ))}
                    </div>
                    <div className="space-y-1.5">
                      {HEATMAP_DAYS.map((day, rIdx) => (
                        <div key={day} className="grid grid-cols-7 items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                            {day}
                          </span>
                          {HEATMAP_MATRIX[rIdx].map((pct, cIdx) => {
                            const bg =
                              pct >= 85
                                ? 'bg-[#E08A2E] text-[#0B0612]'
                                : pct >= 60
                                  ? 'bg-[#C7721B]/65 text-white'
                                  : pct >= 35
                                    ? 'bg-[#4B1468]/45 text-white'
                                    : 'bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-[#B6A7CA]';
                            return (
                              <div
                                key={`${day}-${cIdx}`}
                                title={`${day} ${HEATMAP_SLOTS[cIdx]}: ${pct}%`}
                                className={`flex h-9 items-center justify-center rounded-lg font-mono text-[11px] font-semibold tabular-nums ${bg}`}
                              >
                                {pct}%
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Revenue Bar Chart */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
                <h2 className="font-display text-lg font-bold">
                  Revenue by day of week
                </h2>
                <div className="mt-8 flex h-52 items-end gap-3 sm:gap-5">
                  {weeklyData.map((d) => (
                    <div
                      key={d.label}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <span className="font-mono text-[10px] text-slate-500 tabular-nums dark:text-[#9386A8]">
                        {d.value > 0 ? `${Math.round(d.value / 100) / 10}K` : '0'}
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#4B1468] to-[#E08A2E]"
                        style={{ height: `${d.pct}%` }}
                        title={fmtMoney(d.value)}
                      />
                      <span className="text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                        {d.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {page === 'settings' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateVenueSettings(venue.id, settingsForm);
              }}
              className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]"
            >
              <h2 className="font-display text-lg font-bold">Venue Settings</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  { key: 'name', label: 'Venue Name', type: 'text' },
                  { key: 'city', label: 'City', type: 'text' },
                  { key: 'area', label: 'Area', type: 'text' },
                  { key: 'hours', label: 'Opening Hours', type: 'text' },
                  { key: 'dressCode', label: 'Dress Code', type: 'text' },
                  { key: 'cover', label: 'Cover Charge (AED)', type: 'number' },
                  { key: 'minSpend', label: 'Min Spend (AED)', type: 'number' },
                  { key: 'capacity', label: 'Capacity', type: 'number' },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                      {f.label}
                    </label>
                    <input
                      type={f.type}
                      value={settingsForm[f.key as keyof typeof settingsForm]}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          [f.key]:
                            f.type === 'number'
                              ? Number(e.target.value)
                              : e.target.value,
                        })
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                    />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={settingsForm.description}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, description: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="nl-btn-primary mt-6 h-11 rounded-xl px-6 text-sm"
              >
                Save Changes
              </button>
            </form>
          )}
        </section>
      </div>

      {/* Add Table Modal */}
      <Modal
        open={tableModalOpen}
        title="Add Table to Floor Plan"
        onClose={() => setTableModalOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAddTable(venue.id, {
              ...tableForm,
              label: tableForm.label.trim() || `T${venue.tables.length + 1}`,
            });
            setTableForm({ label: '', capacity: 4, tier: 'Premium', minSpend: 1500 });
            setTableModalOpen(false);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Table Label</label>
              <input
                value={tableForm.label}
                onChange={(e) => setTableForm({ ...tableForm, label: e.target.value })}
                placeholder={`T${venue.tables.length + 1}`}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Tier</label>
              <select
                value={tableForm.tier}
                onChange={(e) =>
                  setTableForm({ ...tableForm, tier: e.target.value as TableTier })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              >
                <option value="Bar">Bar</option>
                <option value="Premium">Premium</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Seats</label>
              <input
                type="number"
                min={1}
                max={20}
                value={tableForm.capacity}
                onChange={(e) =>
                  setTableForm({ ...tableForm, capacity: Number(e.target.value) })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Min Spend (AED)</label>
              <input
                type="number"
                min={0}
                value={tableForm.minSpend}
                onChange={(e) =>
                  setTableForm({ ...tableForm, minSpend: Number(e.target.value) })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
          </div>
          <button type="submit" className="nl-btn-primary h-11 w-full rounded-xl text-sm">
            Add Table
          </button>
        </form>
      </Modal>

      {/* Add Promo Modal */}
      <Modal
        open={promoModalOpen}
        title="Create Promo Code"
        onClose={() => setPromoModalOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!promoForm.code.trim()) return;
            onAddPromo({
              code: promoForm.code.trim().toUpperCase(),
              venueId: venue.id,
              discountType: promoForm.discountType,
              value: promoForm.value,
              minSpend: promoForm.minSpend,
            });
            setPromoForm({
              code: '',
              discountType: 'percent',
              value: 15,
              minSpend: 1000,
            });
            setPromoModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold">Code</label>
            <input
              required
              value={promoForm.code}
              onChange={(e) =>
                setPromoForm({ ...promoForm, code: e.target.value.toUpperCase() })
              }
              placeholder="WEEKEND20"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm uppercase dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Type</label>
              <select
                value={promoForm.discountType}
                onChange={(e) =>
                  setPromoForm({
                    ...promoForm,
                    discountType: e.target.value as 'percent' | 'fixed',
                  })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-2 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              >
                <option value="percent">% Off</option>
                <option value="fixed">Fixed AED</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Value</label>
              <input
                type="number"
                min={1}
                value={promoForm.value}
                onChange={(e) =>
                  setPromoForm({ ...promoForm, value: Number(e.target.value) })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Min Spend</label>
              <input
                type="number"
                min={0}
                value={promoForm.minSpend}
                onChange={(e) =>
                  setPromoForm({ ...promoForm, minSpend: Number(e.target.value) })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
          </div>
          <button type="submit" className="nl-btn-primary h-11 w-full rounded-xl text-sm">
            Activate Code
          </button>
        </form>
      </Modal>

      {/* Add Menu Modal */}
      <Modal
        open={menuModalOpen}
        title="Add Menu Item"
        onClose={() => setMenuModalOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!menuForm.name.trim()) return;
            onAddMenuItem(venue.id, menuForm);
            setMenuForm({
              section: 'Signature Cocktails',
              name: '',
              price: 75,
              description: '',
            });
            setMenuModalOpen(false);
          }}
          className="space-y-4"
        >
          <input
            required
            value={menuForm.name}
            onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
            placeholder="Item name"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              value={menuForm.section}
              onChange={(e) => setMenuForm({ ...menuForm, section: e.target.value })}
              placeholder="Section"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
            <input
              type="number"
              min={1}
              value={menuForm.price}
              onChange={(e) =>
                setMenuForm({ ...menuForm, price: Number(e.target.value) })
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <input
            value={menuForm.description}
            onChange={(e) =>
              setMenuForm({ ...menuForm, description: e.target.value })
            }
            placeholder="Description"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          />
          <button type="submit" className="nl-btn-primary h-11 w-full rounded-xl text-sm">
            Save Item
          </button>
        </form>
      </Modal>

      {/* Add Entertainment Modal */}
      <Modal
        open={entModalOpen}
        title="Schedule Performer"
        onClose={() => setEntModalOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!entForm.name.trim()) return;
            onAddEntertainment(venue.id, entForm);
            setEntForm({
              name: '',
              type: 'DJ',
              genre: '',
              day: 'Friday',
              time: '10 PM – 2 AM',
              featured: false,
            });
            setEntModalOpen(false);
          }}
          className="space-y-4"
        >
          <input
            required
            value={entForm.name}
            onChange={(e) => setEntForm({ ...entForm, name: e.target.value })}
            placeholder="Performer name"
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={entForm.type}
              onChange={(e) =>
                setEntForm({
                  ...entForm,
                  type: e.target.value as 'DJ' | 'Live Band' | 'Host',
                })
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            >
              <option value="DJ">DJ</option>
              <option value="Live Band">Live Band</option>
              <option value="Host">Host</option>
            </select>
            <input
              value={entForm.genre}
              onChange={(e) => setEntForm({ ...entForm, genre: e.target.value })}
              placeholder="Genre"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
            <input
              value={entForm.day}
              onChange={(e) => setEntForm({ ...entForm, day: e.target.value })}
              placeholder="Day"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
            <input
              value={entForm.time}
              onChange={(e) => setEntForm({ ...entForm, time: e.target.value })}
              placeholder="Time"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <button type="submit" className="nl-btn-primary h-11 w-full rounded-xl text-sm">
            Add Performer
          </button>
        </form>
      </Modal>
    </div>
  );
}
