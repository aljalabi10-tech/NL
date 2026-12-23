import { useState } from 'react';
import {
  Activity,
  Briefcase,
  Building2,
  Calendar,
  Package,
  Shield,
  Store,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import type { AppDatabase, AppRoute } from '../types';
import { fmtDateTime, fmtMoney } from '../data/seed';

interface AdminBagDrawerProps {
  db: AppDatabase;
  onNavigate: (route: AppRoute) => void;
}

export function AdminBagDrawer({ db, onNavigate }: AdminBagDrawerProps) {
  const [open, setOpen] = useState(false);

  const customersCount = db.users.filter((u) => u.role === 'guest').length;
  const adminsCount = db.users.filter((u) => u.role === 'admin').length;
  const ownersCount = db.users.filter((u) => u.role === 'owner').length;
  const providersCount = (db.providers || []).length;
  const orders = db.orders || [];
  const openOrders = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;
  const pendingVenues = db.venues.filter((v) => v.status === 'pending').length;
  const pendingMod = db.moderation.filter((m) => m.status === 'pending').length;
  const openDisputes = (db.disputes || []).filter((d) => d.status === 'open').length;
  const sosAlerts = (db.providerLogs || []).filter((l) => l.severity === 'sos').length;
  const bookingRevenue = db.payments
    .filter((p) => p.status === 'succeeded')
    .reduce((sum, p) => sum + p.amount, 0);
  const storeRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const totalAlerts = pendingVenues + pendingMod + openOrders + openDisputes + sosAlerts;

  const go = (tab: string) => {
    setOpen(false);
    onNavigate({ name: 'admin', tab });
  };

  return (
    <>
      {/* Persistent Floating Admin Bag Trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open Admin Bag Control Center"
        className="fixed bottom-20 left-4 z-40 inline-flex h-12 items-center gap-2 rounded-2xl border border-[#C7721B]/50 bg-slate-950 px-4 text-xs font-bold text-[#F4D186] shadow-xl transition-transform hover:scale-[1.03] md:bottom-6 md:left-6"
      >
        <Briefcase className="h-4 w-4" />
        <span>Admin Bag</span>
        {totalAlerts > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-[#C7721B] px-1 font-mono text-[10px] font-bold text-white">
            {totalAlerts}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs">
          <aside className="flex h-full w-full max-w-md flex-col border-r border-slate-200 bg-white shadow-2xl dark:border-amber-200/20 dark:bg-[#0E0718]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-amber-200/12">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-[#E5B466] dark:bg-[#E5B466] dark:text-[#0B0612]">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-extrabold text-slate-900 dark:text-[#F4EFFA]">
                    Admin Bag · Control All
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-[#9386A8]">
                    Live platform overview &amp; quick jumps
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-100 dark:border-amber-200/15 dark:hover:bg-white/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {/* Total Revenue Summary */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-amber-200/15 dark:bg-[#160C24]">
                <p className="text-xs font-semibold text-slate-500 dark:text-[#9386A8]">
                  Combined Gross Volume
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums dark:text-[#F4D186]">
                  {fmtMoney(bookingRevenue + storeRevenue)}
                </p>
                <p className="mt-1 text-[11px] text-slate-500 tabular-nums dark:text-[#9386A8]">
                  Bookings {fmtMoney(bookingRevenue)} · Stores {fmtMoney(storeRevenue)}
                </p>
              </div>

              {/* Control Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Customers', value: customersCount, icon: Users, tab: 'customers' },
                  { label: 'Service Providers', value: providersCount, icon: UserCog, tab: 'providers' },
                  { label: 'Admins', value: adminsCount, icon: Shield, tab: 'admins' },
                  { label: 'Venue Owners', value: ownersCount, icon: Building2, tab: 'users' },
                  { label: 'Store Orders', value: `${openOrders} open`, icon: Package, tab: 'orders' },
                  { label: 'Alerts & Refunds', value: `${openDisputes + sosAlerts} alert`, icon: Shield, tab: 'alerts' },
                  { label: 'Venues', value: `${pendingVenues} pending`, icon: Store, tab: 'venues' },
                  { label: 'Bookings', value: db.bookings.length, icon: Calendar, tab: 'bookings' },
                  { label: 'Activity Log', value: db.auditLog.length, icon: Activity, tab: 'activity' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => go(item.tab)}
                      className="flex flex-col items-start rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-[#C7721B] dark:border-amber-200/12 dark:bg-[#140B22] dark:hover:border-[#E5B466]"
                    >
                      <Icon className="h-4 w-4 text-[#C7721B] dark:text-[#E5B466]" />
                      <span className="mt-2 font-display text-lg font-bold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
                        {item.value}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-[#9386A8]">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Recent Audit Feed */}
              <div>
                <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-[#9386A8]">
                  Live Activity Stream
                </h3>
                <div className="mt-2.5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white dark:divide-amber-200/10 dark:border-amber-200/12 dark:bg-[#140B22]">
                  {db.auditLog.slice(0, 6).map((evt) => (
                    <div key={evt.id} className="px-3.5 py-2.5 text-xs">
                      <p className="font-medium text-slate-900 dark:text-[#F4EFFA]">
                        {evt.action}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#9386A8]">
                        {evt.actor} · {fmtDateTime(evt.timestamp)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 p-4 dark:border-amber-200/12">
              <button
                type="button"
                onClick={() => go('overview')}
                className="nl-btn-primary h-11 w-full rounded-xl text-xs"
              >
                Open Full Admin Console
              </button>
            </div>
          </aside>
          <button
            type="button"
            aria-label="Close Admin Bag"
            onClick={() => setOpen(false)}
            className="flex-1 cursor-default"
          />
        </div>
      )}
    </>
  );
}
