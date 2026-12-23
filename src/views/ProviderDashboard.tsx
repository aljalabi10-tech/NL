import { useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  LogOut,
  MapPin,
  Package,
  Send,
  Shield,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import type {
  Booking,
  OrderStatus,
  ProviderShiftLog,
  ServiceProvider,
  StoreOrder,
  User,
  Venue,
} from '../types';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';
import { fmtDateTime, initials, maskPhone } from '../data/seed';
import { Modal } from '../components/Overlays';

interface ProviderDashboardProps {
  user: User;
  provider?: ServiceProvider;
  bookings: Booking[];
  venues: Venue[];
  orders: StoreOrder[];
  providerLogs?: ProviderShiftLog[];
  currency?: CurrencyCode;
  onToggleAvailability: (providerId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onLogShiftEvent?: (event: string, severity: 'normal' | 'sos') => void;
  onLogout: () => void;
}

export function ProviderDashboard({
  user,
  provider,
  bookings,
  venues,
  orders,
  providerLogs = [],
  currency = 'AED',
  onToggleAvailability,
  onUpdateOrderStatus,
  onLogShiftEvent,
  onLogout,
}: ProviderDashboardProps) {
  const [tab, setTab] = useState<'jobs' | 'deliveries' | 'safety'>('jobs');
  const [note, setNote] = useState('');
  const [sosOpen, setSosOpen] = useState(false);

  const fmt = (n: number) => formatMoneyWithCurrency(n, currency);
  const escortBookings = bookings.filter(
    (b) => (b.escortGuardAddon || b.vipCareAddon) && b.status !== 'cancelled'
  );
  const activeOrders = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  );

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed || !onLogShiftEvent) return;
    onLogShiftEvent(trimmed, 'normal');
    setNote('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 md:pb-16 lg:px-8">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-amber-200/15 dark:bg-[#120A1E]">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#C7721B] to-[#4B1468] font-display text-sm font-bold text-white">
            {initials(user.name)}
          </div>
          <div>
            <p className="text-xs font-semibold text-[#C7721B] uppercase dark:text-[#E5B466]">
              Service Provider · {provider?.specialty || 'Escort Guard'}
            </p>
            <h1 className="font-display text-xl font-extrabold text-slate-900 dark:text-[#F4EFFA]">
              {user.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-[#9386A8]">
              {maskPhone(user.phone)} · License {provider?.licenseId || 'PENDING'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {provider && (
            <button
              type="button"
              onClick={() => onToggleAvailability(provider.id)}
              className={`inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold ${
                provider.available
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-300 text-slate-600 dark:border-amber-200/20 dark:text-[#B6A7CA]'
              }`}
            >
              {provider.available ? (
                <ToggleRight className="h-4 w-4" />
              ) : (
                <ToggleLeft className="h-4 w-4" />
              )}
              {provider.available ? 'On Duty · Accepting Jobs' : 'Off Duty'}
            </button>
          )}
          {onLogShiftEvent && (
            <button
              type="button"
              onClick={() => setSosOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-bold text-white shadow-sm hover:bg-rose-700"
            >
              <AlertTriangle className="h-4 w-4" />
              SOS Alert
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Escort & Care Jobs', value: String(escortBookings.length) },
          { label: 'Active Deliveries', value: String(activeOrders.length) },
          { label: 'Hourly Rate', value: fmt(provider?.hourlyRate || 300) },
          { label: 'Completed Jobs', value: String(provider?.completedJobs || 0) },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-amber-200/15 dark:bg-[#120A1E]"
          >
            <p className="text-xs text-slate-500 dark:text-[#9386A8]">{kpi.label}</p>
            <p className="mt-1 font-display text-xl font-bold text-slate-900 tabular-nums dark:text-[#F4EFFA]">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('jobs')}
          className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold ${
            tab === 'jobs'
              ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
              : 'border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]'
          }`}
        >
          <Shield className="h-4 w-4" />
          Escort &amp; VIP Care ({escortBookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('deliveries')}
          className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold ${
            tab === 'deliveries'
              ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
              : 'border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]'
          }`}
        >
          <Package className="h-4 w-4" />
          Store Deliveries ({activeOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('safety')}
          className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold ${
            tab === 'safety'
              ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
              : 'border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Field Safety &amp; Shift Log ({providerLogs.length})
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {tab === 'jobs' &&
          (escortBookings.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-amber-200/15 dark:bg-[#120A1E]">
              <Briefcase className="mx-auto h-8 w-8 text-slate-300 dark:text-[#4F4269]" />
              <p className="mt-2 text-sm font-semibold">No Escort Guard or VIP Care requests yet</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#9386A8]">
                Bookings requesting Escort Guard or VIP Care Host appear here automatically.
              </p>
            </div>
          ) : (
            escortBookings.map((b) => {
              const venue = venues.find((v) => v.id === b.venueId);
              return (
                <article
                  key={b.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-amber-200/15 dark:bg-[#120A1E]"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#C7721B] dark:text-[#E5B466]">
                      {b.escortGuardAddon ? 'Escort Guard' : ''}
                      {b.escortGuardAddon && b.vipCareAddon ? ' · ' : ''}
                      {b.vipCareAddon ? 'VIP Care Host' : ''} · Table {b.tableLabel}
                    </p>
                    <h3 className="font-display text-base font-bold">{venue?.name || 'Venue'}</h3>
                    <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                      {fmtDateTime(b.date)} · {b.partySize} guests
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {onLogShiftEvent && (
                      <button
                        type="button"
                        onClick={() =>
                          onLogShiftEvent(
                            `Checked in on site at ${venue?.name || 'Venue'} (Table ${b.tableLabel})`,
                            'normal'
                          )
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Check In on Site
                      </button>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Confirmed
                    </span>
                  </div>
                </article>
              );
            })
          ))}

        {tab === 'deliveries' &&
          (activeOrders.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 dark:border-amber-200/15 dark:bg-[#120A1E]">
              All store orders have been fulfilled.
            </div>
          ) : (
            activeOrders.map((o) => (
              <article
                key={o.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-amber-200/15 dark:bg-[#120A1E]"
              >
                <div>
                  <p className="font-mono text-xs font-bold text-[#C7721B] dark:text-[#E5B466]">
                    {o.id} · {o.deliverySpeed.replace('_', ' ')}
                  </p>
                  <h3 className="font-display text-base font-bold">{o.customerName}</h3>
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    {o.address}, {o.city} · {o.items.length} items · 21+ ID check required
                  </p>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => onUpdateOrderStatus(o.id, e.target.value as OrderStatus)}
                  className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold dark:border-amber-200/15 dark:bg-[#0B0514]"
                >
                  <option value="placed">Placed</option>
                  <option value="preparing">Preparing</option>
                  <option value="out_for_delivery">Out for Delivery</option>
                  <option value="delivered">Delivered</option>
                </select>
              </article>
            ))
          ))}

        {tab === 'safety' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold">Live Check-In &amp; Shift Note</h2>
                  <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                    Every entry is timestamped and mirrored to the Admin Operations Center.
                  </p>
                </div>
                {onLogShiftEvent && (
                  <button
                    type="button"
                    onClick={() =>
                      onLogShiftEvent(
                        `Live GPS check-in confirmed in ${provider?.city || 'Dubai'}`,
                        'normal'
                      )
                    }
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    <MapPin className="h-4 w-4" />
                    Check In on Site
                  </button>
                )}
              </div>

              <form onSubmit={handleSendNote} className="mt-4 flex gap-2">
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Log handover note, ID check confirmation, or vehicle update..."
                  className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
                <button
                  type="submit"
                  className="nl-btn-primary inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  Log Note
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="border-b border-slate-100 px-5 py-3.5 dark:border-amber-200/10">
                <h3 className="font-display text-sm font-bold">Recent Field Logs</h3>
              </div>
              {providerLogs.length === 0 ? (
                <p className="px-5 py-8 text-center text-xs text-slate-500 dark:text-[#9386A8]">
                  No shift logs recorded yet. Tap Check In on Site or write a note above.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-amber-200/10">
                  {providerLogs.map((log) => (
                    <div key={log.id} className="flex items-start justify-between gap-3 px-5 py-3.5 text-sm">
                      <div>
                        <p
                          className={`font-semibold ${
                            log.severity === 'sos'
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-slate-900 dark:text-[#F4EFFA]'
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
      </div>

      <Modal open={sosOpen} onClose={() => setSosOpen(false)} title="Trigger Emergency SOS Alert">
        <p className="text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
          This immediately dispatches a high-priority SOS alert with your name and duty city to all
          active Platform Admins and logs it in the audit trail.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setSosOpen(false)}
            className="h-10 rounded-xl border border-slate-200 px-4 text-xs font-semibold dark:border-amber-200/15"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onLogShiftEvent?.(
                `Emergency assistance requested by ${user.name} (${provider?.city || 'Dubai'})`,
                'sos'
              );
              setSosOpen(false);
              setTab('safety');
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-700"
          >
            <AlertTriangle className="h-4 w-4" />
            Dispatch SOS Now
          </button>
        </div>
      </Modal>
    </div>
  );
}
