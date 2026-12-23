import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CarFront,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Navigation,
  PackageCheck,
  Shield,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  XCircle,
} from 'lucide-react';
import type {
  AppRoute,
  Language,
  LogisticsCategory,
  LogisticsOrder,
  LogisticsStatus,
  PaymentMethod,
  User,
  Venue,
} from '../types';
import { CurrencyCode, formatMoneyWithCurrency } from '../data/currency';
import {
  DELIVERY_TIERS,
  GLOBAL_CONCIERGE_CITIES,
  LUXURY_CARS,
  SECURITY_PACKAGES,
  TRANSFER_TIERS,
} from '../data/logistics';

interface ConciergeLogisticsViewProps {
  initialTab?: LogisticsCategory;
  lang: Language;
  currency: CurrencyCode;
  user: User | null;
  venues: Venue[];
  orders: LogisticsOrder[];
  onCreateOrder: (
    order: Omit<LogisticsOrder, 'id' | 'status' | 'assignedUnit' | 'createdAt'>
  ) => LogisticsOrder | null;
  onUpdateStatus: (orderId: string, status: LogisticsStatus) => void;
  onNavigate: (route: AppRoute) => void;
}

const STATUS_STEPS: LogisticsStatus[] = [
  'confirmed',
  'dispatched',
  'en_route',
  'completed',
];

const STATUS_LABELS: Record<LogisticsStatus, string> = {
  requested: 'Requested',
  confirmed: 'Confirmed',
  dispatched: 'Assigned',
  en_route: 'En Route',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const TABS: Array<{
  id: LogisticsCategory;
  label: string;
  arLabel: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'car_rental',
    label: 'Luxury Cars',
    arLabel: 'سيارات فاخرة',
    desc: 'Rolls-Royce, Maybach, Ferrari & Armored SUVs',
    icon: CarFront,
  },
  {
    id: 'pickup_dropoff',
    label: 'Pickup & Drop-Off',
    arLabel: 'توصيل واستقبال',
    desc: 'Chauffeur airport, hotel & nightclub transfers',
    icon: Navigation,
  },
  {
    id: 'escort_guard',
    label: 'VIP Escort & Guards',
    arLabel: 'حراسة ومرافقة VIP',
    desc: 'Licensed bodyguards & close protection details',
    icon: Shield,
  },
  {
    id: 'delivery',
    label: 'Express Logistics',
    arLabel: 'شحن وتوصيل سريع',
    desc: 'White-glove courier, gifts, bottles & errands',
    icon: Truck,
  },
];

export const ConciergeLogisticsView: React.FC<ConciergeLogisticsViewProps> = ({
  initialTab = 'car_rental',
  lang,
  currency,
  user,
  venues,
  orders,
  onCreateOrder,
  onUpdateStatus,
  onNavigate,
}) => {
  const money = (aed: number) => formatMoneyWithCurrency(aed, currency);
  const [tab, setTab] = useState<LogisticsCategory>(initialTab);

  // Common booking controls
  const [city, setCity] = useState<string>('Dubai');
  const [scheduledFor, setScheduledFor] = useState<string>('2026-12-26T21:30');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [guestName, setGuestName] = useState<string>(user?.name || '');
  const [guestPhone, setGuestPhone] = useState<string>(user?.phone || '+971 ');
  const [notes, setNotes] = useState<string>('');
  const [justBooked, setJustBooked] = useState<LogisticsOrder | null>(null);

  // 1) Luxury Car Rental state
  const [carFilter, setCarFilter] = useState<string>('All');
  const [selectedCarId, setSelectedCarId] = useState<string>(LUXURY_CARS[0].id);
  const [carBilling, setCarBilling] = useState<'hourly' | 'daily'>('hourly');
  const [carDuration, setCarDuration] = useState<number>(4);
  const [addChauffeur, setAddChauffeur] = useState<boolean>(true);
  const [carPickup, setCarPickup] = useState<string>('Four Seasons Resort / Hotel Valet');

  // 2) Pickup & Drop-Off state
  const [transferId, setTransferId] = useState<string>(TRANSFER_TIERS[1].id);
  const [pickupAddr, setPickupAddr] = useState<string>('Burj Al Arab / Main Lobby');
  const [dropoffAddr, setDropoffAddr] = useState<string>(venues[0]?.name || 'SkyBar DIFC');
  const [roundTrip, setRoundTrip] = useState<boolean>(true);
  const [transferGuests, setTransferGuests] = useState<number>(3);
  const [flightCode, setFlightCode] = useState<string>('');

  // 3) VIP Escort & Bodyguard state
  const [secId, setSecId] = useState<string>(SECURITY_PACKAGES[1].id);
  const [secHours, setSecHours] = useState<number>(4);
  const [extraAgents, setExtraAgents] = useState<number>(0);
  const [dressCode, setDressCode] = useState<'Black Tie Tuxedo' | 'Executive Suit' | 'Discreet Casual'>('Black Tie Tuxedo');
  const [pairArmoredSuv, setPairArmoredSuv] = useState<boolean>(false);
  const [secVenue, setSecVenue] = useState<string>(venues[0]?.name || 'SkyBar DIFC');

  // 4) Express Logistics & Delivery state
  const [dlvId, setDlvId] = useState<string>(DELIVERY_TIERS[0].id);
  const [dlvPickup, setDlvPickup] = useState<string>('Downtown Boutique / Hotel Concierge');
  const [dlvDropoff, setDlvDropoff] = useState<string>(venues[0]?.name || 'VIP Booth Entrance');
  const [dlvItemDesc, setDlvItemDesc] = useState<string>('Private celebration gift & humidor box');
  const [recipientPhone, setRecipientPhone] = useState<string>(user?.phone || '+971 ');
  const [requireId21, setRequireId21] = useState<boolean>(true);
  const [fragileCare, setFragileCare] = useState<boolean>(true);

  const filteredCars = useMemo(() => {
    if (carFilter === 'All') return LUXURY_CARS;
    return LUXURY_CARS.filter((c) => c.category === carFilter);
  }, [carFilter]);

  const selectedCar = LUXURY_CARS.find((c) => c.id === selectedCarId) || LUXURY_CARS[0];
  const selectedTransfer = TRANSFER_TIERS.find((t) => t.id === transferId) || TRANSFER_TIERS[0];
  const selectedSec = SECURITY_PACKAGES.find((s) => s.id === secId) || SECURITY_PACKAGES[0];
  const selectedDlv = DELIVERY_TIERS.find((d) => d.id === dlvId) || DELIVERY_TIERS[0];

  // Live price computation per active tab
  const summary = useMemo(() => {
    if (tab === 'car_rental') {
      const base =
        carBilling === 'hourly'
          ? selectedCar.hourlyRate * carDuration
          : selectedCar.dailyRate * carDuration;
      const chaufFee =
        addChauffeur && !selectedCar.chauffeurIncluded
          ? carBilling === 'hourly'
            ? 160 * carDuration
            : 650 * carDuration
          : 0;
      const extras: string[] = [];
      if (addChauffeur || selectedCar.chauffeurIncluded) extras.push('Private Chauffeur');
      extras.push('Comprehensive VIP Insurance');
      return {
        title: selectedCar.name,
        subtitle: `${selectedCar.category} · ${carDuration} ${carBilling === 'hourly' ? 'hrs' : 'days'}`,
        pickup: carPickup,
        dropoff: undefined,
        durationLabel: `${carDuration} ${carBilling === 'hourly' ? 'hours' : 'days'}`,
        partyOrCount: selectedCar.seats,
        extras,
        total: base + chaufFee,
      };
    }
    if (tab === 'pickup_dropoff') {
      const base = selectedTransfer.baseFare * (roundTrip ? 1.75 : 1);
      const extras: string[] = [];
      if (roundTrip) extras.push('Wait & Return');
      if (flightCode.trim()) extras.push(`Flight ${flightCode.trim().toUpperCase()}`);
      extras.push('Live Driver Tracking');
      return {
        title: `${selectedTransfer.label}${roundTrip ? ' · Round Trip' : ''}`,
        subtitle: `${pickupAddr || 'Pickup'} → ${dropoffAddr || 'Destination'}`,
        pickup: pickupAddr,
        dropoff: dropoffAddr,
        durationLabel: roundTrip ? 'Round Trip' : 'One-Way Transfer',
        partyOrCount: transferGuests,
        extras,
        total: Math.round(base),
      };
    }
    if (tab === 'escort_guard') {
      const effHours = Math.max(selectedSec.minHours, secHours);
      const base = selectedSec.hourlyRate * effHours;
      const extraCost = extraAgents * 320 * effHours;
      const suvCost = pairArmoredSuv ? 700 * effHours : 0;
      const extras = [dressCode, selectedSec.licenseBadge];
      if (pairArmoredSuv) extras.push('Armored B6 SUV Convoy');
      return {
        title: selectedSec.title,
        subtitle: `${selectedSec.agentsIncluded + extraAgents} Licensed CPO · ${effHours} hrs`,
        pickup: secVenue,
        dropoff: undefined,
        durationLabel: `${effHours} hrs`,
        partyOrCount: selectedSec.agentsIncluded + extraAgents,
        extras,
        total: base + extraCost + suvCost,
      };
    }
    // delivery
    const careFee = fragileCare ? 35 : 0;
    const idFee = requireId21 ? 15 : 0;
    const extras: string[] = [`ETA ${selectedDlv.eta}`];
    if (fragileCare) extras.push('Fragile Handling');
    if (requireId21) extras.push('21+ ID Signature Check');
    return {
      title: selectedDlv.label,
      subtitle: dlvItemDesc.trim() || 'Express Concierge Delivery',
      pickup: dlvPickup,
      dropoff: dlvDropoff,
      durationLabel: selectedDlv.eta,
      partyOrCount: 1,
      extras,
      total: selectedDlv.fee + careFee + idFee,
    };
  }, [
    tab,
    selectedCar,
    carBilling,
    carDuration,
    addChauffeur,
    carPickup,
    selectedTransfer,
    roundTrip,
    flightCode,
    pickupAddr,
    dropoffAddr,
    transferGuests,
    selectedSec,
    secHours,
    extraAgents,
    dressCode,
    pairArmoredSuv,
    secVenue,
    selectedDlv,
    dlvItemDesc,
    dlvPickup,
    dlvDropoff,
    fragileCare,
    requireId21,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate({ name: 'login' });
      return;
    }
    const created = onCreateOrder({
      customerId: user.id,
      customerName: guestName.trim() || user.name,
      phone: (tab === 'delivery' ? recipientPhone : guestPhone).trim() || user.phone,
      category: tab,
      title: summary.title,
      subtitle: summary.subtitle,
      city,
      pickupLocation: summary.pickup.trim() || city,
      dropoffLocation: summary.dropoff?.trim(),
      scheduledFor: new Date(scheduledFor).toISOString(),
      durationLabel: summary.durationLabel,
      partyOrCount: summary.partyOrCount,
      extras: summary.extras,
      total: summary.total,
      paymentMethod,
      notes: notes.trim() || undefined,
    });
    if (created) {
      setJustBooked(created);
      setNotes('');
    }
  };

  const visibleOrders = user?.role === 'admin'
    ? orders
    : user
      ? orders.filter((o) => o.customerId === user.id || o.customerId === 'u_guest_1')
      : orders.slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 md:py-10 md:pb-16 lg:px-8">
      {/* Luxury Concierge Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/25 bg-gradient-to-br from-[#12091E] via-[#1C0F2C] to-[#0B0613] p-6 text-white shadow-xl sm:p-8 md:p-10">
        <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#E5B466]/15 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-[#E5B466]/15 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-[#F6D797] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#E5B466]" />
              Global 24/7 Dispatch &amp; Protection
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              {lang === 'ar'
                ? 'الأسطول الفاخر والحراسة والتوصيل'
                : 'Luxury Fleet, Escort & Logistics'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#CBBFDB] sm:text-base">
              Book supercars and armored limousines, chauffeur pickup &amp; drop-off,
              licensed VIP bodyguards, and express white-glove deliveries worldwide —
              all tracked in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/15 bg-black/35 px-3.5 py-2">
              <p className="text-[10px] font-bold tracking-wider text-[#9386A8] uppercase">
                Active City
              </p>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Select dispatch city"
                className="mt-0.5 bg-transparent text-sm font-bold text-[#F6D797] outline-none"
              >
                {GLOBAL_CONCIERGE_CITIES.map((c) => (
                  <option key={c} value={c} className="bg-[#120A1E] text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="rounded-xl border border-emerald-400/25 bg-emerald-950/40 px-3.5 py-2">
              <p className="text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                Security Verified
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-white">
                <Lock className="h-3.5 w-3.5 text-emerald-400" />
                Licensed &amp; Insured
              </p>
            </div>
          </div>
        </div>

        {/* 4 Category Tabs */}
        <div className="relative mt-8 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setJustBooked(null);
                }}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? 'border-[#E5B466] bg-[#E5B466] text-[#0B0612] shadow-lg'
                    : 'border-white/15 bg-white/5 text-white hover:border-amber-200/40 hover:bg-white/10'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'text-[#0B0612]' : 'text-[#E5B466]'}`} />
                <span className="mt-2 font-display text-sm font-bold sm:text-base">
                  {lang === 'ar' ? item.arLabel : item.label}
                </span>
                <span
                  className={`mt-0.5 hidden text-[11px] leading-snug sm:block ${
                    active ? 'text-[#0B0612]/75' : 'text-[#B6A7CA]'
                  }`}
                >
                  {item.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Instant Confirmation Banner */}
      {justBooked && (
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/40 bg-emerald-50 p-5 text-emerald-950 dark:border-emerald-400/35 dark:bg-emerald-950/40 dark:text-emerald-100 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h3 className="font-display text-lg font-bold">
                Dispatch Confirmed — {justBooked.title}
              </h3>
              <p className="mt-0.5 text-xs opacity-90">
                Reference <span className="font-mono font-bold">{justBooked.id.toUpperCase()}</span> ·{' '}
                Assigned: <strong>{justBooked.assignedUnit}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => document.getElementById('live-dispatch-feed')?.scrollIntoView({ behavior: 'smooth' })}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800"
          >
            Track Live
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Booking Grid */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        {/* Left Selection Panel */}
        <div className="space-y-5 lg:col-span-7 xl:col-span-8">
          {/* === TAB 1: LUXURY CARS === */}
          {tab === 'car_rental' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-[#F4EFFA]">
                  Select Your Luxury Vehicle
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {['All', 'Chauffeur Limo', 'Supercar', 'Armored SUV', 'Grand Tourer'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCarFilter(cat)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        carFilter === cat
                          ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-[#CBBFDB]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {filteredCars.map((car) => {
                  const selected = car.id === selectedCarId;
                  return (
                    <button
                      key={car.id}
                      type="button"
                      onClick={() => {
                        setSelectedCarId(car.id);
                        if (car.chauffeurIncluded) setAddChauffeur(true);
                      }}
                      className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                        selected
                          ? 'border-[#C7721B] bg-[#C7721B]/5 ring-2 ring-[#C7721B]/30 dark:border-[#E5B466] dark:bg-[#E5B466]/10 dark:ring-[#E5B466]/30'
                          : 'border-slate-200 bg-slate-50/70 hover:border-amber-400/50 dark:border-amber-200/12 dark:bg-[#0B0514]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-[#E5B466]/20 dark:text-[#F6D797]">
                            {car.accentTag}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-[#9386A8]">
                            {car.category}
                          </span>
                        </div>
                        <h3 className="mt-2.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                          {car.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-3 text-xs text-slate-500 dark:text-[#B6A7CA]">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" /> {car.seats} seats
                          </span>
                          <span>{car.luggage} bags</span>
                          <span>{car.city} Hub</span>
                        </p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {car.features.map((f) => (
                            <span
                              key={f}
                              className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-[#CBBFDB]"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 flex items-baseline justify-between border-t border-slate-200 pt-3 dark:border-white/10">
                        <div>
                          <span className="font-mono text-base font-bold text-[#C7721B] dark:text-[#E5B466]">
                            {money(carBilling === 'hourly' ? car.hourlyRate : car.dailyRate)}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-[#9386A8]">
                            {' '}
                            / {carBilling === 'hourly' ? 'hr' : 'day'}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {car.chauffeurIncluded ? 'Chauffeur incl.' : 'Self-drive / Chauffeur'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-amber-200/10">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                    Rate Mode
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['hourly', 'daily'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setCarBilling(mode);
                          setCarDuration(mode === 'hourly' ? 4 : 1);
                        }}
                        className={`h-10 rounded-xl border text-xs font-bold capitalize ${
                          carBilling === mode
                            ? 'border-[#C7721B] bg-[#C7721B] text-white dark:border-[#E5B466] dark:bg-[#E5B466] dark:text-[#0B0612]'
                            : 'border-slate-200 dark:border-white/15'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                    Duration ({carBilling === 'hourly' ? 'Hours' : 'Days'})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={carBilling === 'hourly' ? 16 : 14}
                    value={carDuration}
                    onChange={(e) => setCarDuration(Math.max(1, Number(e.target.value)))}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex h-10 w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold dark:border-amber-200/15 dark:bg-[#0B0514]">
                    <input
                      type="checkbox"
                      checked={selectedCar.chauffeurIncluded || addChauffeur}
                      disabled={selectedCar.chauffeurIncluded}
                      onChange={(e) => setAddChauffeur(e.target.checked)}
                      className="h-4 w-4 accent-[#C7721B]"
                    />
                    Include Private Chauffeur
                  </label>
                </div>
              </div>
              <div className="mt-4">
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  Delivery / Pickup Point
                </label>
                <input
                  value={carPickup}
                  onChange={(e) => setCarPickup(e.target.value)}
                  placeholder="Hotel valet, private villa, or airport FBO"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
              </div>
            </div>
          )}

          {/* === TAB 2: PICKUP & DROP-OFF === */}
          {tab === 'pickup_dropoff' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-[#F4EFFA]">
                Chauffeur Pickup &amp; Drop-Off Route
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#9386A8]">
                Direct red-carpet drop-off synced with your venue reservation time or flight arrival.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                    Pickup Location
                  </label>
                  <input
                    value={pickupAddr}
                    onChange={(e) => setPickupAddr(e.target.value)}
                    placeholder="Airport Terminal, Hotel, or Home"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                    <Navigation className="h-3.5 w-3.5 text-[#C7721B] dark:text-[#E5B466]" />
                    Drop-Off Destination
                  </label>
                  <input
                    value={dropoffAddr}
                    onChange={(e) => setDropoffAddr(e.target.value)}
                    list="nl-venue-destinations"
                    placeholder="Nightclub, Lounge, or Address"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                  <datalist id="nl-venue-destinations">
                    {venues.map((v) => (
                      <option key={v.id} value={`${v.name} (${v.area})`} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Passengers</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={transferGuests}
                    onChange={(e) => setTransferGuests(Math.max(1, Number(e.target.value)))}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Flight # (Optional)</label>
                  <input
                    value={flightCode}
                    onChange={(e) => setFlightCode(e.target.value)}
                    placeholder="EK001"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-sm uppercase dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex h-10 w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold dark:border-amber-200/15 dark:bg-[#0B0514]">
                    <input
                      type="checkbox"
                      checked={roundTrip}
                      onChange={(e) => setRoundTrip(e.target.checked)}
                      className="h-4 w-4 accent-[#C7721B]"
                    />
                    Round-Trip (Wait &amp; Return)
                  </label>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {TRANSFER_TIERS.map((tier) => {
                  const active = tier.id === transferId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setTransferId(tier.id)}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-[#C7721B] bg-[#C7721B]/5 ring-2 ring-[#C7721B]/30 dark:border-[#E5B466] dark:bg-[#E5B466]/10 dark:ring-[#E5B466]/30'
                          : 'border-slate-200 bg-slate-50/70 dark:border-amber-200/12 dark:bg-[#0B0514]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {tier.label}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-[#9386A8]">{tier.vehicle}</p>
                        </div>
                        <span className="font-mono text-sm font-bold text-[#C7721B] dark:text-[#E5B466]">
                          {money(tier.baseFare)}
                        </span>
                      </div>
                      <p className="mt-2 flex items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-[#CBBFDB]">
                        <span>Up to {tier.maxGuests} guests</span>
                        <span>· ETA {tier.etaMin} min</span>
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {tier.perks.map((p) => (
                          <span
                            key={p}
                            className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/5 dark:text-[#CBBFDB]"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 3: VIP ESCORT & BODYGUARD ORDERS === */}
          {tab === 'escort_guard' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-[#F4EFFA]">
                Licensed VIP Escorts &amp; Bodyguard Detail
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#9386A8]">
                Every agent is background-checked, SIRA / DPS / SIA certified, and briefed on discreet venue protocols.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {SECURITY_PACKAGES.map((pkg) => {
                  const active = pkg.id === secId;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => {
                        setSecId(pkg.id);
                        setSecHours((prev) => Math.max(prev, pkg.minHours));
                      }}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-[#C7721B] bg-[#C7721B]/5 ring-2 ring-[#C7721B]/30 dark:border-[#E5B466] dark:bg-[#E5B466]/10 dark:ring-[#E5B466]/30'
                          : 'border-slate-200 bg-slate-50/70 dark:border-amber-200/12 dark:bg-[#0B0514]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <ShieldCheck className="h-3 w-3" />
                          {pkg.licenseBadge}
                        </span>
                        <span className="font-mono text-sm font-bold text-[#C7721B] dark:text-[#E5B466]">
                          {money(pkg.hourlyRate)}/hr
                        </span>
                      </div>
                      <h3 className="mt-2.5 font-display text-base font-bold text-slate-900 dark:text-white">
                        {pkg.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-[#B6A7CA]">
                        {pkg.summary}
                      </p>
                      <p className="mt-2.5 text-[11px] font-semibold text-slate-600 dark:text-[#CBBFDB]">
                        {pkg.agentsIncluded} agent{pkg.agentsIncluded > 1 ? 's' : ''} · Min {pkg.minHours}h ·{' '}
                        {pkg.languages.join(', ')}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3 dark:border-amber-200/10">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Hours (min {selectedSec.minHours}h)</label>
                  <input
                    type="number"
                    min={selectedSec.minHours}
                    max={24}
                    value={secHours}
                    onChange={(e) => setSecHours(Math.max(selectedSec.minHours, Number(e.target.value)))}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Additional Guards</label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={extraAgents}
                    onChange={(e) => setExtraAgents(Math.max(0, Math.min(6, Number(e.target.value))))}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Attire Protocol</label>
                  <select
                    value={dressCode}
                    onChange={(e) => setDressCode(e.target.value as typeof dressCode)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  >
                    <option>Black Tie Tuxedo</option>
                    <option>Executive Suit</option>
                    <option>Discreet Casual</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Starting Venue / Hotel</label>
                  <input
                    value={secVenue}
                    onChange={(e) => setSecVenue(e.target.value)}
                    list="nl-venue-destinations"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex h-11 w-full cursor-pointer items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-50/70 px-3 text-xs font-bold text-amber-900 dark:border-amber-200/25 dark:bg-[#E5B466]/10 dark:text-[#F6D797]">
                    <input
                      type="checkbox"
                      checked={pairArmoredSuv}
                      onChange={(e) => setPairArmoredSuv(e.target.checked)}
                      className="h-4 w-4 accent-[#C7721B]"
                    />
                    Pair Armored B6 SUV (+{money(700)}/hr)
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* === TAB 4: EXPRESS LOGISTICS & DELIVERY === */}
          {tab === 'delivery' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-[#F4EFFA]">
                Express Courier &amp; White-Glove Logistics
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-[#9386A8]">
                Fast point-to-point pickup &amp; drop-off for gifts, cigars, bottles, designer wear, or urgent errands.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {DELIVERY_TIERS.map((tier) => {
                  const active = tier.id === dlvId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setDlvId(tier.id)}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        active
                          ? 'border-[#C7721B] bg-[#C7721B]/5 ring-2 ring-[#C7721B]/30 dark:border-[#E5B466] dark:bg-[#E5B466]/10 dark:ring-[#E5B466]/30'
                          : 'border-slate-200 bg-slate-50/70 dark:border-amber-200/12 dark:bg-[#0B0514]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {tier.label}
                        </h3>
                        <span className="font-mono text-sm font-bold text-[#C7721B] dark:text-[#E5B466]">
                          {money(tier.fee)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <Clock className="mr-1 inline h-3 w-3" />
                        {tier.eta}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-[#B6A7CA]">
                        {tier.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Pickup From</label>
                  <input
                    value={dlvPickup}
                    onChange={(e) => setDlvPickup(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Deliver To</label>
                  <input
                    value={dlvDropoff}
                    onChange={(e) => setDlvDropoff(e.target.value)}
                    list="nl-venue-destinations"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Package / Errand Details</label>
                  <input
                    value={dlvItemDesc}
                    onChange={(e) => setDlvItemDesc(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Recipient Phone</label>
                  <input
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold dark:border-amber-200/15 dark:bg-[#0B0514]">
                  <input
                    type="checkbox"
                    checked={fragileCare}
                    onChange={(e) => setFragileCare(e.target.checked)}
                    className="h-4 w-4 accent-[#C7721B]"
                  />
                  Climate / Fragile Care (+{money(35)})
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold dark:border-amber-200/15 dark:bg-[#0B0514]">
                  <input
                    type="checkbox"
                    checked={requireId21}
                    onChange={(e) => setRequireId21(e.target.checked)}
                    className="h-4 w-4 accent-[#C7721B]"
                  />
                  21+ ID Signature Verification (+{money(15)})
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Summary & Instant Dispatch Form */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-amber-200/18 dark:bg-[#120A1E]"
          >
            <div className="border-b border-slate-100 pb-4 dark:border-amber-200/12">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#C7721B] uppercase dark:text-[#E5B466]">
                Dispatch Summary · {city}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-[#F4EFFA]">
                {summary.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                {summary.subtitle}
              </p>
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  <Calendar className="h-3.5 w-3.5" />
                  Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                    Full Name
                  </label>
                  <input
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Guest name"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                    WhatsApp / Phone
                  </label>
                  <input
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+971 ..."
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs dark:border-amber-200/15 dark:bg-[#0B0514]"
                  />
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  Payment Method
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'card' as PaymentMethod, label: 'Card' },
                    { id: 'apple_pay' as PaymentMethod, label: 'Apple Pay' },
                    { id: 'google_pay' as PaymentMethod, label: 'Google Pay' },
                    { id: 'pay_later' as PaymentMethod, label: 'Pay on Arrival' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`h-9 rounded-xl border text-xs font-semibold transition-colors ${
                        paymentMethod === pm.id
                          ? 'border-[#C7721B] bg-[#C7721B]/10 text-[#C7721B] dark:border-[#E5B466] dark:bg-[#E5B466]/15 dark:text-[#E5B466]'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-amber-200/12 dark:bg-[#0B0514] dark:text-[#CBBFDB]'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  Special Instructions
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Gate code, hotel lobby, discreet arrival notes..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-amber-200/15 dark:bg-[#0B0514]"
                />
              </div>

              <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs dark:border-amber-200/12">
                {summary.extras.map((ex) => (
                  <div key={ex} className="flex items-center gap-1.5 text-slate-600 dark:text-[#CBBFDB]">
                    <PackageCheck className="h-3.5 w-3.5 text-emerald-500" />
                    {ex}
                  </div>
                ))}
                <div className="flex items-baseline justify-between border-t border-slate-100 pt-3 text-base font-bold dark:border-amber-200/10">
                  <span>Estimated Total</span>
                  <span className="font-mono text-[#C7721B] dark:text-[#E5B466] tabular-nums">
                    {money(summary.total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="nl-btn-primary h-12 w-full rounded-xl text-sm font-bold"
              >
                {user ? 'Confirm & Dispatch Now' : 'Sign In to Book Dispatch'}
              </button>
              <p className="text-center text-[11px] text-slate-500 dark:text-[#9386A8]">
                Encrypted checkout · Instant unit assignment · 24/7 command desk
              </p>
            </div>
          </form>
        </aside>
      </div>

      {/* Live Dispatch Tracker Feed */}
      <section
        id="live-dispatch-feed"
        className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-amber-200/15 dark:bg-[#120A1E]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-[#F4EFFA]">
              Live Logistics &amp; Escort Tracker
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
              Real-time status for your luxury cars, chauffeurs, bodyguards, and courier deliveries.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#C7721B] dark:text-[#E5B466]">
            {visibleOrders.length} active record{visibleOrders.length === 1 ? '' : 's'}
          </span>
        </div>

        {visibleOrders.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500 dark:text-[#9386A8]">
            No active dispatches yet. Book a luxury car, chauffeur, bodyguard, or courier above!
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {visibleOrders.map((ord) => {
              const stepIdx = STATUS_STEPS.indexOf(ord.status);
              const cancelled = ord.status === 'cancelled';
              return (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-amber-200/12 dark:bg-[#0B0514]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[10px] font-bold tracking-wider text-[#C7721B] uppercase dark:text-[#E5B466]">
                        {ord.id.toUpperCase()} · {ord.city}
                      </span>
                      <h3 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                        {ord.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-[#B6A7CA]">{ord.subtitle}</p>
                    </div>
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-[#F6D797]">
                      {money(ord.total)}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Unit: {ord.assignedUnit}
                  </p>

                  {!cancelled ? (
                    <div className="mt-3.5 grid grid-cols-4 gap-1.5">
                      {STATUS_STEPS.map((st, idx) => {
                        const done = idx <= stepIdx;
                        return (
                          <div key={st}>
                            <div
                              className={`h-1.5 rounded-full ${
                                done
                                  ? 'bg-[#C7721B] dark:bg-[#E5B466]'
                                  : 'bg-slate-200 dark:bg-white/10'
                              }`}
                            />
                            <p
                              className={`mt-1 text-[10px] font-semibold ${
                                done
                                  ? 'text-slate-900 dark:text-white'
                                  : 'text-slate-400 dark:text-[#7E6E94]'
                              }`}
                            >
                              {STATUS_LABELS[st]}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400">
                      <XCircle className="h-3.5 w-3.5" /> Cancelled
                    </p>
                  )}

                  {user && ord.status !== 'completed' && ord.status !== 'cancelled' && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
                      {user.role === 'admin' && stepIdx < STATUS_STEPS.length - 1 && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(ord.id, STATUS_STEPS[stepIdx + 1])}
                          className="rounded-lg bg-[#E5B466] px-3 py-1.5 text-[11px] font-bold text-[#0B0612]"
                        >
                          Advance → {STATUS_LABELS[STATUS_STEPS[stepIdx + 1]]}
                        </button>
                      )}
                      {ord.status !== 'en_route' && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(ord.id, 'cancelled')}
                          className="rounded-lg border border-rose-300 px-3 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-950/30"
                        >
                          Cancel Dispatch
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
