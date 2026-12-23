import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  Calendar,
  CreditCard,
  Database,
  Download,
  Home,
  LogOut,
  Megaphone,
  Package,
  Plus,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Upload,
  UserCog,
  Users,
} from 'lucide-react';
import type {
  AppDatabase,
  BroadcastAlert,
  OrderStatus,
  ProviderSpecialty,
  StoreCategory,
  User,
  VenueStatus,
} from '../types';
import { fmtDate, fmtDateTime, fmtMoney, initials, maskPhone } from '../data/seed';
import { CLUB_TIERS, getUserClubTier, getUserVipCarePoints } from '../data/membership';
import { Modal } from '../components/Overlays';

interface AdminDashboardProps {
  user: User;
  db: AppDatabase;
  initialTab?: string;
  onToggleUserStatus: (userId: string) => void;
  onSetVenueStatus: (venueId: string, status: VenueStatus) => void;
  onResolveModeration: (id: string, status: 'resolved' | 'dismissed') => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onAddProduct: (data: {
    storeId: string;
    category: StoreCategory;
    name: string;
    brand: string;
    price: number;
    unit: string;
    stock: number;
    description: string;
    ageRestricted: boolean;
  }) => void;
  onAddProvider: (data: {
    name: string;
    phone: string;
    specialty: ProviderSpecialty;
    city: string;
    hourlyRate: number;
    licenseId: string;
  }) => void;
  onToggleProviderStatus: (providerId: string) => void;
  onAddAdmin: (data: {
    name: string;
    phone: string;
    dob: string;
    adminLevel: 'Super Admin' | 'Operations' | 'Compliance';
  }) => void;
  onCreateBroadcast?: (data: { title: string; message: string; severity: BroadcastAlert['severity'] }) => void;
  onToggleBroadcast?: (id: string) => void;
  onResolveDispute?: (id: string, status: 'refunded' | 'resolved') => void;
  onImportDb: (next: AppDatabase) => void;
  onResetDb: () => void;
  onLogout: () => void;
}

type AdminPage =
  | 'overview'
  | 'customers'
  | 'providers'
  | 'admins'
  | 'orders'
  | 'alerts'
  | 'users'
  | 'venues'
  | 'bookings'
  | 'payments'
  | 'moderation'
  | 'activity'
  | 'data';

const VALID_ADMIN_PAGES: AdminPage[] = [
  'overview',
  'customers',
  'providers',
  'admins',
  'orders',
  'alerts',
  'users',
  'venues',
  'bookings',
  'payments',
  'moderation',
  'activity',
  'data',
];

export function AdminDashboard({
  user,
  db,
  initialTab,
  onToggleUserStatus,
  onSetVenueStatus,
  onResolveModeration,
  onUpdateOrderStatus,
  onAddProduct,
  onAddProvider,
  onToggleProviderStatus,
  onAddAdmin,
  onCreateBroadcast,
  onToggleBroadcast,
  onResolveDispute,
  onImportDb,
  onResetDb,
  onLogout,
}: AdminDashboardProps) {
  const [page, setPage] = useState<AdminPage>(() =>
    VALID_ADMIN_PAGES.includes(initialTab as AdminPage)
      ? (initialTab as AdminPage)
      : 'overview'
  );

  useEffect(() => {
    if (initialTab && VALID_ADMIN_PAGES.includes(initialTab as AdminPage)) {
      setPage(initialTab as AdminPage);
    }
  }, [initialTab]);

  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('');
  const [proMode, setProMode] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [importError, setImportError] = useState('');
  const [addProviderOpen, setAddProviderOpen] = useState(false);
  const [addAdminOpen, setAddAdminOpen] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);

  const [providerForm, setProviderForm] = useState({
    name: '',
    phone: '+97150',
    specialty: 'Escort Guard' as ProviderSpecialty,
    city: 'Dubai',
    hourlyRate: 300,
    licenseId: 'SEC-DXB-9001',
  });
  const [adminForm, setAdminForm] = useState({
    name: '',
    phone: '+97150',
    dob: '1992-01-01',
    adminLevel: 'Operations' as 'Super Admin' | 'Operations' | 'Compliance',
  });
  const [productForm, setProductForm] = useState({
    storeId: db.stores?.[0]?.id || 'st_cigar_1',
    category: 'cigar' as StoreCategory,
    name: '',
    brand: 'Havana Reserve',
    price: 250,
    unit: '1 unit',
    stock: 20,
    description: '',
    ageRestricted: true,
  });

  const [alertForm, setAlertForm] = useState({
    title: '',
    message: '',
    severity: 'gold' as BroadcastAlert['severity'],
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cellPad = proMode ? 'py-2' : 'py-3';

  const customers = db.users.filter((u) => u.role === 'guest');
  const admins = db.users.filter((u) => u.role === 'admin');
  const providers = db.providers || [];
  const orders = db.orders || [];
  const stores = db.stores || [];
  const products = db.products || [];
  const broadcasts = db.broadcastAlerts || [];
  const disputes = db.disputes || [];
  const providerLogs = db.providerLogs || [];
  const openDisputes = disputes.filter((d) => d.status === 'open').length;
  const sosCount = providerLogs.filter((l) => l.severity === 'sos').length;

  const liveVenues = db.venues.filter((v) => v.status === 'live').length;
  const pendingVenues = db.venues.filter((v) => v.status === 'pending').length;
  const pendingMod = db.moderation.filter((m) => m.status === 'pending').length;
  const totalRevenue = db.payments
    .filter((p) => p.status === 'succeeded')
    .reduce((sum, p) => sum + p.amount, 0);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return db.users.filter((u) => {
      if (userRole && u.role !== userRole) return false;
      if (!q) return true;
      return `${u.name} ${u.phone}`.toLowerCase().includes(q);
    });
  }, [db.users, userSearch, userRole]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nightlife-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (
          !parsed ||
          !Array.isArray(parsed.users) ||
          !Array.isArray(parsed.venues) ||
          !Array.isArray(parsed.bookings)
        ) {
          setImportError('Invalid backup file: expected users, venues, and bookings arrays.');
          return;
        }
        onImportDb(parsed as AppDatabase);
      } catch {
        setImportError('Could not parse JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const navItems: { id: AdminPage; label: string; icon: typeof Home }[] = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
    { id: 'providers', label: `Service Providers (${providers.length})`, icon: UserCog },
    { id: 'admins', label: `Admins (${admins.length})`, icon: ShieldCheck },
    { id: 'orders', label: `Store & Orders (${orders.length})`, icon: Package },
    { id: 'alerts', label: `Alerts & Refunds (${openDisputes + sosCount})`, icon: Megaphone },
    { id: 'users', label: 'All Users', icon: Users },
    { id: 'venues', label: `Venues (${pendingVenues})`, icon: Building2 },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'moderation', label: `Moderation (${pendingMod})`, icon: Shield },
    { id: 'activity', label: 'Activity Log', icon: Activity },
    { id: 'data', label: 'Data & Backup', icon: Database },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 md:pb-16 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-amber-200/15 dark:bg-[#120A1E]">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-amber-200/10">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#155B44] to-[#4B1468] font-display text-sm font-bold text-white">
                {initials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold">{user.name}</p>
                <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                  Platform Admin
                </p>
              </div>
            </div>

            <nav className="mt-4 flex gap-1 overflow-x-auto lg:flex-col lg:space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPage(item.id)}
                    className={`flex h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 text-left text-sm font-semibold transition-colors lg:w-full ${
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
                onClick={() => setProMode((p) => !p)}
                className={`flex h-9 w-full items-center justify-between rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  proMode
                    ? 'border-[#C7721B]/50 bg-[#C7721B]/10 text-[#C7721B] dark:border-[#E5B466]/40 dark:bg-[#E5B466]/10 dark:text-[#E5B466]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-amber-200/15 dark:text-[#B6A7CA] dark:hover:bg-white/5'
                }`}
              >
                <span>Dense Pro Mode</span>
                <span>{proMode ? 'ON' : 'OFF'}</span>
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

        {/* Main Panel */}
        <section className="lg:col-span-9">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-[#F4EFFA] sm:text-3xl">
                Admin Console
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-[#9386A8]">
                Platform operations · {fmtDate(new Date().toISOString())}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="h-10 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-rose-700 lg:hidden dark:border-amber-200/15 dark:text-rose-300"
            >
              Sign Out
            </button>
          </div>

          {page === 'overview' && (
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[
                  { label: 'Total Users', value: String(db.users.length) },
                  {
                    label: 'Venues',
                    value: `${liveVenues} live · ${pendingVenues} pending`,
                  },
                  { label: 'Bookings', value: String(db.bookings.length) },
                  { label: 'Processed', value: fmtMoney(totalRevenue) },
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

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-amber-200/15 dark:bg-[#120A1E]">
                <h2 className="font-display text-base font-bold">Quick Queues</h2>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPage('venues')}
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold hover:border-[#C7721B] dark:border-amber-200/15 dark:bg-[#0B0514]"
                  >
                    {pendingVenues} venues awaiting review
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage('moderation')}
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold hover:border-[#C7721B] dark:border-amber-200/15 dark:bg-[#0B0514]"
                  >
                    {pendingMod} flagged items in moderation
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage('users')}
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold hover:border-[#C7721B] dark:border-amber-200/15 dark:bg-[#0B0514]"
                  >
                    Manage {db.users.length} users
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
                <div className="border-b border-slate-100 px-5 py-4 dark:border-amber-200/10">
                  <h2 className="font-display text-base font-bold">Recent Activity</h2>
                </div>
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="px-5 py-3">Action</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-5 py-3 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {db.auditLog.slice(0, 6).map((evt) => (
                      <tr key={evt.id}>
                        <td className={`px-5 ${cellPad}`}>{evt.action}</td>
                        <td className={`px-4 ${cellPad} text-xs text-slate-500 dark:text-[#9386A8]`}>
                          {evt.actor}
                        </td>
                        <td className={`px-5 ${cellPad} text-right font-mono text-xs text-slate-500 tabular-nums dark:text-[#9386A8]`}>
                          {fmtDateTime(evt.timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === 'users' && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-3 dark:border-amber-200/10">
                <div className="relative sm:col-span-2">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search user name or phone..."
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                >
                  <option value="">All roles</option>
                  <option value="guest">Guests</option>
                  <option value="owner">Owners</option>
                  <option value="admin">Admins</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="px-5 py-3">Name</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Club &amp; Points</th>
                      <th className="px-4 py-3">21+</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {filteredUsers.map((u) => {
                      const tier = getUserClubTier(u);
                      const cfg = CLUB_TIERS[tier];
                      const pts = getUserVipCarePoints(u);
                      return (
                      <tr key={u.id}>
                        <td className={`px-5 ${cellPad} font-semibold`}>{u.name}</td>
                        <td className={`px-4 ${cellPad} font-mono text-xs text-slate-500 dark:text-[#9386A8]`}>
                          {maskPhone(u.phone)}
                        </td>
                        <td className={`px-4 ${cellPad} capitalize`}>{u.role}</td>
                        <td className={`px-4 ${cellPad} text-xs`}>
                          {u.role === 'guest' ? (
                            <span>
                              <strong className="font-semibold">
                                {cfg.metal} {cfg.name}
                              </strong>{' '}
                              · <span className="font-mono tabular-nums">{pts} pts</span>
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className={`px-4 ${cellPad} text-xs`}>
                          {u.ageVerified ? 'Verified' : 'Pending'}
                        </td>
                        <td className={`px-4 ${cellPad} text-xs font-semibold capitalize`}>
                          {u.status}
                        </td>
                        <td className={`px-5 ${cellPad} text-right`}>
                          {u.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() => onToggleUserStatus(u.id)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                                u.status === 'active'
                                  ? 'border border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
                              }`}
                            >
                              {u.status === 'active' ? 'Suspend' : 'Restore'}
                            </button>
                          )}
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === 'venues' && (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                    <th className="px-5 py-3">Venue</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3 text-right">Rating</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                  {db.venues.map((v) => (
                    <tr key={v.id}>
                      <td className={`px-5 ${cellPad} font-semibold`}>{v.name}</td>
                      <td className={`px-4 ${cellPad}`}>{v.type}</td>
                      <td className={`px-4 ${cellPad}`}>{v.city}</td>
                      <td className={`px-4 ${cellPad} text-right tabular-nums`}>
                        {v.rating > 0 ? v.rating.toFixed(1) : '—'}
                      </td>
                      <td className={`px-4 ${cellPad} text-xs font-semibold capitalize`}>
                        {v.status}
                      </td>
                      <td className={`px-5 ${cellPad} text-right`}>
                        <div className="inline-flex gap-1.5">
                          {v.status === 'pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onSetVenueStatus(v.id, 'live')}
                                className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => onSetVenueStatus(v.id, 'rejected')}
                                className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:text-rose-300"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {v.status === 'live' && (
                            <button
                              type="button"
                              onClick={() => onSetVenueStatus(v.id, 'suspended')}
                              className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:text-rose-300"
                            >
                              Suspend
                            </button>
                          )}
                          {(v.status === 'suspended' || v.status === 'rejected') && (
                            <button
                              type="button"
                              onClick={() => onSetVenueStatus(v.id, 'live')}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                            >
                              Restore
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {page === 'bookings' && (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                    <th className="px-5 py-3">ID</th>
                    <th className="px-4 py-3">Guest</th>
                    <th className="px-4 py-3">Venue</th>
                    <th className="px-4 py-3">Table</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                  {db.bookings.map((b) => {
                    const guest = db.users.find((u) => u.id === b.guestId);
                    const venue = db.venues.find((v) => v.id === b.venueId);
                    return (
                      <tr key={b.id}>
                        <td className={`px-5 ${cellPad} font-mono text-xs`}>{b.id}</td>
                        <td className={`px-4 ${cellPad}`}>{guest?.name || '—'}</td>
                        <td className={`px-4 ${cellPad}`}>{venue?.name || '—'}</td>
                        <td className={`px-4 ${cellPad}`}>{b.tableLabel}</td>
                        <td className={`px-4 ${cellPad} text-xs`}>{fmtDateTime(b.date)}</td>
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
          )}

          {page === 'payments' && (
            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-amber-200/15 dark:bg-[#120A1E]">
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    Total Processed
                  </p>
                  <p className="mt-1 font-display text-xl font-bold tabular-nums">
                    {fmtMoney(totalRevenue)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-amber-200/15 dark:bg-[#120A1E]">
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    Transactions
                  </p>
                  <p className="mt-1 font-display text-xl font-bold tabular-nums">
                    {db.payments.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-amber-200/15 dark:bg-[#120A1E]">
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    Average Deposit
                  </p>
                  <p className="mt-1 font-display text-xl font-bold tabular-nums">
                    {fmtMoney(
                      db.payments.length ? totalRevenue / db.payments.length : 0
                    )}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="px-5 py-3">Payment ID</th>
                      <th className="px-4 py-3">Booking</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {db.payments.map((p) => (
                      <tr key={p.id}>
                        <td className={`px-5 ${cellPad} font-mono text-xs`}>{p.id}</td>
                        <td className={`px-4 ${cellPad} font-mono text-xs`}>{p.bookingId}</td>
                        <td className={`px-4 ${cellPad} capitalize`}>
                          {p.method.replace('_', ' ')}
                        </td>
                        <td className={`px-4 ${cellPad} text-right font-mono text-xs font-semibold tabular-nums`}>
                          {fmtMoney(p.amount)}
                        </td>
                        <td className={`px-4 ${cellPad} text-xs font-semibold capitalize`}>
                          {p.status}
                        </td>
                        <td className={`px-5 ${cellPad} text-right font-mono text-xs text-slate-500 tabular-nums dark:text-[#9386A8]`}>
                          {fmtDateTime(p.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === 'moderation' && (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
              <table className="w-full min-w-[660px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                    <th className="px-5 py-3">Type</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3">Venue</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                  {db.moderation.map((m) => {
                    const venue = db.venues.find((v) => v.id === m.targetVenueId);
                    return (
                      <tr key={m.id}>
                        <td className={`px-5 ${cellPad} font-semibold capitalize`}>{m.type}</td>
                        <td className={`px-4 ${cellPad}`}>{m.content}</td>
                        <td className={`px-4 ${cellPad}`}>{venue?.name || '—'}</td>
                        <td className={`px-4 ${cellPad} text-xs font-semibold capitalize`}>
                          {m.status}
                        </td>
                        <td className={`px-5 ${cellPad} text-right`}>
                          {m.status === 'pending' ? (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => onResolveModeration(m.id, 'resolved')}
                                className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                              >
                                Resolve
                              </button>
                              <button
                                type="button"
                                onClick={() => onResolveModeration(m.id, 'dismissed')}
                                className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold dark:border-amber-200/20"
                              >
                                Dismiss
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Done</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {page === 'activity' && (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                    <th className="px-5 py-3">Action</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-5 py-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                  {db.auditLog.map((evt) => (
                    <tr key={evt.id}>
                      <td className={`px-5 ${cellPad}`}>{evt.action}</td>
                      <td className={`px-4 ${cellPad} text-xs text-slate-500 dark:text-[#9386A8]`}>
                        {evt.actor}
                      </td>
                      <td className={`px-5 ${cellPad} text-right font-mono text-xs text-slate-500 tabular-nums dark:text-[#9386A8]`}>
                        {fmtDateTime(evt.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {page === 'customers' && (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="border-b border-slate-100 px-5 py-4 dark:border-amber-200/10">
                <h2 className="font-display text-base font-bold">Customers Directory</h2>
                <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                  Manage 21+ verified guests, Club Card tiers, VIP Care Points, and store orders.
                </p>
              </div>
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Club Tier</th>
                    <th className="px-4 py-3">VIP Care Pts</th>
                    <th className="px-4 py-3">Orders</th>
                    <th className="px-4 py-3">21+</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                  {customers.map((c) => {
                    const cfg = CLUB_TIERS[getUserClubTier(c)];
                    const orderCount = orders.filter((o) => o.customerId === c.id).length;
                    return (
                      <tr key={c.id}>
                        <td className={`px-5 ${cellPad} font-semibold`}>{c.name}</td>
                        <td className={`px-4 ${cellPad} font-mono text-xs text-slate-500 dark:text-[#9386A8]`}>
                          {maskPhone(c.phone)}
                        </td>
                        <td className={`px-4 ${cellPad} text-xs font-semibold`}>
                          {cfg.metal} {cfg.name}
                        </td>
                        <td className={`px-4 ${cellPad} font-mono text-xs font-semibold tabular-nums text-[#C7721B] dark:text-[#E5B466]`}>
                          {getUserVipCarePoints(c)} pts
                        </td>
                        <td className={`px-4 ${cellPad} font-mono text-xs tabular-nums`}>
                          {orderCount}
                        </td>
                        <td className={`px-4 ${cellPad} text-xs`}>
                          {c.ageVerified ? 'Verified 21+' : 'Pending'}
                        </td>
                        <td className={`px-5 ${cellPad} text-right`}>
                          <button
                            type="button"
                            onClick={() => onToggleUserStatus(c.id)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              c.status === 'active'
                                ? 'border border-rose-200 text-rose-700 dark:border-rose-500/30 dark:text-rose-300'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {c.status === 'active' ? 'Suspend' : 'Restore'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {page === 'providers' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold">Service Providers</h2>
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    Escort Guards, VIP Chauffeurs, Delivery Couriers, Cigar Sommeliers &amp; Hosts.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddProviderOpen(true)}
                  className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Add Provider
                </button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="px-5 py-3">Provider</th>
                      <th className="px-4 py-3">Specialty</th>
                      <th className="px-4 py-3">City</th>
                      <th className="px-4 py-3">License</th>
                      <th className="px-4 py-3 text-right">Rate</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {providers.map((sp) => (
                      <tr key={sp.id}>
                        <td className={`px-5 ${cellPad}`}>
                          <p className="font-semibold">{sp.name}</p>
                          <p className="font-mono text-[11px] text-slate-500 dark:text-[#9386A8]">
                            {maskPhone(sp.phone)}
                          </p>
                        </td>
                        <td className={`px-4 ${cellPad} text-xs font-semibold`}>{sp.specialty}</td>
                        <td className={`px-4 ${cellPad} text-xs`}>{sp.city}</td>
                        <td className={`px-4 ${cellPad} font-mono text-xs`}>{sp.licenseId}</td>
                        <td className={`px-4 ${cellPad} text-right font-mono text-xs tabular-nums`}>
                          {fmtMoney(sp.hourlyRate)}/hr
                        </td>
                        <td className={`px-4 ${cellPad} text-xs font-semibold capitalize`}>
                          {sp.status}
                        </td>
                        <td className={`px-5 ${cellPad} text-right`}>
                          <button
                            type="button"
                            onClick={() => onToggleProviderStatus(sp.id)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              sp.status === 'active'
                                ? 'border border-rose-200 text-rose-700 dark:border-rose-500/30 dark:text-rose-300'
                                : 'bg-emerald-600 text-white'
                            }`}
                          >
                            {sp.status === 'active' ? 'Suspend' : 'Approve'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === 'admins' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold">Platform Admins</h2>
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    Control access levels for Super Admin, Operations, and 21+ Compliance teams.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddAdminOpen(true)}
                  className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Add Admin
                </button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="px-5 py-3">Admin Name</th>
                      <th className="px-4 py-3">Phone (SMS OTP)</th>
                      <th className="px-4 py-3">Level</th>
                      <th className="px-4 py-3">21+ Verified</th>
                      <th className="px-5 py-3 text-right">Added</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {admins.map((a) => (
                      <tr key={a.id}>
                        <td className={`px-5 ${cellPad} font-semibold`}>{a.name}</td>
                        <td className={`px-4 ${cellPad} font-mono text-xs`}>{maskPhone(a.phone)}</td>
                        <td className={`px-4 ${cellPad} text-xs font-semibold text-[#C7721B] dark:text-[#E5B466]`}>
                          {a.adminLevel || 'Super Admin'}
                        </td>
                        <td className={`px-4 ${cellPad} text-xs`}>{a.ageVerified ? 'Yes' : 'No'}</td>
                        <td className={`px-5 ${cellPad} text-right font-mono text-xs text-slate-500 dark:text-[#9386A8]`}>
                          {fmtDate(a.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === 'orders' && (
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold">Cigar, Tobacco &amp; Local Store Orders</h2>
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    {stores.length} stores · {products.length} products · {orders.length} orders
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddProductOpen(true)}
                  className="nl-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </button>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
                <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="px-5 py-3">Order</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Items</th>
                      <th className="px-4 py-3">City / Address</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-5 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className={`px-5 ${cellPad} font-mono text-xs font-bold`}>{o.id}</td>
                        <td className={`px-4 ${cellPad} text-xs`}>
                          <p className="font-semibold">{o.customerName}</p>
                          <p className="text-slate-500 dark:text-[#9386A8]">{o.deliverySpeed}</p>
                        </td>
                        <td className={`px-4 ${cellPad} text-xs`}>
                          {o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                        </td>
                        <td className={`px-4 ${cellPad} text-xs text-slate-500 dark:text-[#9386A8]`}>
                          {o.city} · {o.address}
                        </td>
                        <td className={`px-4 ${cellPad} text-right font-mono text-xs font-bold tabular-nums`}>
                          {fmtMoney(o.total)}
                        </td>
                        <td className={`px-5 ${cellPad} text-right`}>
                          <select
                            value={o.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(o.id, e.target.value as OrderStatus)
                            }
                            className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-semibold dark:border-amber-200/15 dark:bg-[#0B0514]"
                          >
                            <option value="placed">Placed</option>
                            <option value="preparing">Preparing</option>
                            <option value="out_for_delivery">Out for Delivery</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {page === 'alerts' && (
            <div className="mt-6 space-y-6">
              {/* Broadcast Alert Composer */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-amber-200/15 dark:bg-[#120A1E]">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                  <Megaphone className="h-5 w-5 text-[#C7721B] dark:text-[#E5B466]" />
                  Platform Broadcast Alerts
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-[#9386A8]">
                  Publish a live top-of-screen banner across all guest, venue, and shop pages.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!alertForm.title.trim() || !alertForm.message.trim()) return;
                    onCreateBroadcast?.(alertForm);
                    setAlertForm({ title: '', message: '', severity: 'gold' });
                  }}
                  className="mt-4 grid gap-3 sm:grid-cols-12"
                >
                  <input
                    required
                    value={alertForm.title}
                    onChange={(e) => setAlertForm({ ...alertForm, title: e.target.value })}
                    placeholder="Banner headline (e.g. Eid Weekend Priority)"
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm sm:col-span-4 dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                  <input
                    required
                    value={alertForm.message}
                    onChange={(e) => setAlertForm({ ...alertForm, message: e.target.value })}
                    placeholder="Short message shown to guests..."
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm sm:col-span-5 dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                  <select
                    value={alertForm.severity}
                    onChange={(e) =>
                      setAlertForm({
                        ...alertForm,
                        severity: e.target.value as BroadcastAlert['severity'],
                      })
                    }
                    className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold sm:col-span-3 dark:border-amber-200/15 dark:bg-[#0B0514]"
                  >
                    <option value="gold">Gold Luxury</option>
                    <option value="info">Info Notice</option>
                    <option value="urgent">Urgent Alert</option>
                  </select>
                  <button
                    type="submit"
                    className="nl-btn-primary h-10 rounded-xl px-4 text-xs sm:col-span-3"
                  >
                    Publish Banner
                  </button>
                </form>

                {broadcasts.length > 0 && (
                  <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-amber-200/10 dark:border-amber-200/15">
                    {broadcasts.map((b) => (
                      <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                        <div>
                          <p className="font-semibold">
                            {b.title}{' '}
                            <span className="ml-1 font-mono text-[10px] uppercase text-[#C7721B] dark:text-[#E5B466]">
                              {b.severity}
                            </span>
                          </p>
                          <p className="text-xs text-slate-500 dark:text-[#9386A8]">{b.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleBroadcast?.(b.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            b.active
                              ? 'border border-amber-400/50 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                              : 'border border-slate-300 text-slate-500 dark:border-amber-200/20'
                          }`}
                        >
                          {b.active ? 'Active · Pause' : 'Paused · Activate'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Disputes & Refunds */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
                <div className="border-b border-slate-100 px-5 py-4 dark:border-amber-200/10">
                  <h2 className="font-display text-base font-bold">Dispute Tickets &amp; Refunds</h2>
                </div>
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 dark:border-amber-200/10 dark:text-[#9386A8]">
                      <th className="px-5 py-3">Ref</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Reason</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {disputes.map((d) => (
                      <tr key={d.id}>
                        <td className={`px-5 ${cellPad} font-mono text-xs font-bold`}>{d.referenceId}</td>
                        <td className={`px-4 ${cellPad}`}>{d.customerName}</td>
                        <td className={`px-4 ${cellPad} text-xs text-slate-600 dark:text-[#CBBFDB]`}>{d.reason}</td>
                        <td className={`px-4 ${cellPad} text-right font-mono text-xs tabular-nums`}>{fmtMoney(d.amount)}</td>
                        <td className={`px-4 ${cellPad} text-xs font-semibold capitalize`}>{d.status}</td>
                        <td className={`px-5 ${cellPad} text-right`}>
                          {d.status === 'open' ? (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => onResolveDispute?.(d.id, 'refunded')}
                                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                              >
                                Refund
                              </button>
                              <button
                                type="button"
                                onClick={() => onResolveDispute?.(d.id, 'resolved')}
                                className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                              >
                                Resolve
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">Closed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Provider SOS & Shift Logs */}
              <div className="rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
                <div className="border-b border-slate-100 px-5 py-4 dark:border-amber-200/10">
                  <h2 className="flex items-center gap-2 font-display text-base font-bold">
                    <AlertTriangle className="h-4 w-4 text-rose-500" />
                    Provider SOS &amp; Field Shift Logs ({providerLogs.length})
                  </h2>
                </div>
                {providerLogs.length === 0 ? (
                  <p className="px-5 py-8 text-center text-xs text-slate-500 dark:text-[#9386A8]">
                    No field check-ins or SOS alerts logged yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-amber-200/10">
                    {providerLogs.map((log) => (
                      <div
                        key={log.id}
                        className={`flex items-start justify-between gap-3 px-5 py-3.5 text-sm ${
                          log.severity === 'sos' ? 'bg-rose-50/70 dark:bg-rose-950/25' : ''
                        }`}
                      >
                        <div>
                          <p
                            className={`font-semibold ${
                              log.severity === 'sos' ? 'text-rose-700 dark:text-rose-400' : ''
                            }`}
                          >
                            {log.severity === 'sos' ? 'SOS ALERT: ' : ''}
                            {log.event}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                            {log.providerName}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-[#9386A8]">
                          {fmtDateTime(log.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {page === 'data' && (
            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  { label: 'Users', value: db.users.length },
                  { label: 'Service Providers', value: providers.length },
                  { label: 'Store Products', value: products.length },
                  { label: 'Store Orders', value: orders.length },
                  { label: 'Venues', value: db.venues.length },
                  { label: 'Bookings', value: db.bookings.length },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-amber-200/15 dark:bg-[#120A1E]"
                  >
                    <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                      {item.label}
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                  Backup &amp; Restore
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-[#9386A8]">
                  Records are stored locally in your browser so every feature works immediately
                  with zero setup. Export a JSON snapshot anytime or import a previous backup.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="nl-btn-primary inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs"
                  >
                    <Download className="h-4 w-4" />
                    Export JSON Backup
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-amber-200/20 dark:text-[#F4EFFA] dark:hover:bg-white/5"
                  >
                    <Upload className="h-4 w-4" />
                    Import JSON Backup
                  </button>

                  <button
                    type="button"
                    onClick={() => setResetOpen(true)}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-200 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-950/30"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset Demo Data
                  </button>
                </div>

                {importError && (
                  <p className="mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {importError}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Add Service Provider Modal */}
      <Modal
        open={addProviderOpen}
        onClose={() => setAddProviderOpen(false)}
        title="Add Service Provider"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAddProvider(providerForm);
            setProviderForm({
              name: '',
              phone: '+97150',
              specialty: 'Escort Guard',
              city: 'Dubai',
              hourlyRate: 300,
              licenseId: 'SEC-DXB-9001',
            });
            setAddProviderOpen(false);
          }}
          className="space-y-3"
        >
          <input
            required
            placeholder="Full Name"
            value={providerForm.name}
            onChange={(e) => setProviderForm({ ...providerForm, name: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          />
          <input
            required
            placeholder="Phone (+971...)"
            value={providerForm.phone}
            onChange={(e) => setProviderForm({ ...providerForm, phone: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={providerForm.specialty}
              onChange={(e) =>
                setProviderForm({
                  ...providerForm,
                  specialty: e.target.value as ProviderSpecialty,
                })
              }
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            >
              <option value="Escort Guard">Escort Guard</option>
              <option value="VIP Chauffeur">VIP Chauffeur</option>
              <option value="Delivery Courier">Delivery Courier</option>
              <option value="Cigar Sommelier">Cigar Sommelier</option>
              <option value="Event Host">Event Host</option>
            </select>
            <input
              type="number"
              min={50}
              value={providerForm.hourlyRate}
              onChange={(e) =>
                setProviderForm({ ...providerForm, hourlyRate: Number(e.target.value) })
              }
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="City"
              value={providerForm.city}
              onChange={(e) => setProviderForm({ ...providerForm, city: e.target.value })}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
            <input
              required
              placeholder="License ID"
              value={providerForm.licenseId}
              onChange={(e) => setProviderForm({ ...providerForm, licenseId: e.target.value })}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <button type="submit" className="nl-btn-primary h-11 w-full rounded-xl text-sm">
            Create Provider
          </button>
        </form>
      </Modal>

      {/* Add Admin Modal */}
      <Modal
        open={addAdminOpen}
        onClose={() => setAddAdminOpen(false)}
        title="Add Platform Admin"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAddAdmin(adminForm);
            setAdminForm({
              name: '',
              phone: '+97150',
              dob: '1992-01-01',
              adminLevel: 'Operations',
            });
            setAddAdminOpen(false);
          }}
          className="space-y-3"
        >
          <input
            required
            placeholder="Admin Full Name"
            value={adminForm.name}
            onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          />
          <input
            required
            placeholder="Mobile Number (+971...)"
            value={adminForm.phone}
            onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              type="date"
              value={adminForm.dob}
              onChange={(e) => setAdminForm({ ...adminForm, dob: e.target.value })}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
            <select
              value={adminForm.adminLevel}
              onChange={(e) =>
                setAdminForm({
                  ...adminForm,
                  adminLevel: e.target.value as 'Super Admin' | 'Operations' | 'Compliance',
                })
              }
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            >
              <option value="Super Admin">Super Admin</option>
              <option value="Operations">Operations</option>
              <option value="Compliance">Compliance</option>
            </select>
          </div>
          <button type="submit" className="nl-btn-primary h-11 w-full rounded-xl text-sm">
            Invite Admin (SMS OTP)
          </button>
        </form>
      </Modal>

      {/* Add Store Product Modal */}
      <Modal
        open={addProductOpen}
        onClose={() => setAddProductOpen(false)}
        title="Add Store Product"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAddProduct(productForm);
            setProductForm({
              storeId: stores[0]?.id || 'st_cigar_1',
              category: 'cigar',
              name: '',
              brand: 'Havana Reserve',
              price: 250,
              unit: '1 unit',
              stock: 20,
              description: '',
              ageRestricted: true,
            });
            setAddProductOpen(false);
          }}
          className="space-y-3"
        >
          <input
            required
            placeholder="Product Name"
            value={productForm.name}
            onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={productForm.category}
              onChange={(e) =>
                setProductForm({ ...productForm, category: e.target.value as StoreCategory })
              }
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            >
              <option value="cigar">Cigar Shop</option>
              <option value="tobacco">Tobacco Shop</option>
              <option value="local">Local Store</option>
            </select>
            <select
              value={productForm.storeId}
              onChange={(e) => setProductForm({ ...productForm, storeId: e.target.value })}
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              min={1}
              value={productForm.price}
              onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
              placeholder="Price"
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
            <input
              type="number"
              min={1}
              value={productForm.stock}
              onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
              placeholder="Stock"
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
            <input
              value={productForm.unit}
              onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
              placeholder="Unit"
              className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <input
            placeholder="Short description"
            value={productForm.description}
            onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          />
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={productForm.ageRestricted}
              onChange={(e) =>
                setProductForm({ ...productForm, ageRestricted: e.target.checked })
              }
            />
            Requires 21+ ID check on delivery
          </label>
          <button type="submit" className="nl-btn-primary h-11 w-full rounded-xl text-sm">
            Publish Product
          </button>
        </form>
      </Modal>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset Demo Data"
      >
        <p className="text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
          This replaces all local bookings, custom venues, stores, orders, providers, and edits
          with the original GCC seed dataset. Consider exporting a JSON backup first.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setResetOpen(false)}
            className="h-10 rounded-xl border border-slate-200 px-4 text-xs font-semibold dark:border-amber-200/15"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onResetDb();
              setResetOpen(false);
            }}
            className="h-10 rounded-xl bg-rose-600 px-4 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Reset Everything
          </button>
        </div>
      </Modal>
    </div>
  );
}
