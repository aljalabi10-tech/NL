import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  AudioLines,
  Calendar,
  Check,
  Clock,
  Crown,
  Flame,
  Heart,
  MapPin,
  Minus,
  Move3d,
  Plus,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AppRoute,
  Booking,
  GuestbookEntry,
  Language,
  PaymentMethod,
  PreorderItem,
  PromoCode,
  SparklerConfig,
  SparklerIntensity,
  SparklerStyle,
  TableItem,
  User,
  Venue,
} from '../types';
import {
  CLUB_TIERS,
  calculateEscortFee,
  calculateVipCareFee,
  calculateVipCarePointsEarned,
  getUserClubTier,
  getUserVipCarePoints,
} from '../data/membership';
import { getVenuePhoto } from '../data/media';
import { fmtMoney } from '../data/seed';
import { getCopy } from '../i18n/translations';
import { VenueArt } from '../components/VenueArt';
import { Modal } from '../components/Overlays';
import { VipTableArViewer } from '../components/VipTableArViewer';
import { AmbientEqualizerWidget } from '../components/AmbientEqualizerWidget';
import { VipGuestbookWall } from '../components/VipGuestbookWall';
import {
  INTENSITY_PARAMS,
  SPARKLER_THEMES,
  SparklerCanvas,
  SparklerOverlay,
} from '../components/SparklerOverlay';
import {
  GENRE_QUICK_PRESETS,
  SoundscapeMood,
  VenueSoundscapeEngine,
  getProfileByGenre,
  getSoundscapeProfile,
} from '../utils/soundscape';

interface VenueDetailViewProps {
  venue: Venue;
  lang: Language;
  promos: PromoCode[];
  user: User | null;
  preselectTableId?: string;
  isFavorite: boolean;
  onToggleFavorite: (venueId: string) => void;
  onCreateBooking: (input: {
    venue: Venue;
    table: TableItem | null;
    date: string;
    partySize: number;
    celebrationAddon: boolean;
    escortGuardAddon: boolean;
    vipCareAddon: boolean;
    sparklerConfig?: SparklerConfig;
    clubDiscount: number;
    pointsRedeemed: number;
    pointsDiscount: number;
    vipCareEarned: number;
    preorder: PreorderItem[];
    promoCode?: string;
    discount: number;
    paymentMethod: PaymentMethod;
    notes: string;
  }) => Booking | null;
  onJoinWaitlist: (input: {
    venue: Venue;
    table: TableItem;
    guestName: string;
    phone: string;
    partySize: number;
    preferredTime: string;
  }) => void;
  onShowPass: (booking: Booking) => void;
  guestbookEntries: GuestbookEntry[];
  onAddGuestbookEntry: (entry: GuestbookEntry) => void;
  onDeleteGuestbookEntry: (entryId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

type DetailTab = 'floor' | 'menu' | 'djs' | 'guestbook' | 'info';

export function VenueDetailView({
  venue,
  lang,
  promos,
  user,
  preselectTableId,
  isFavorite,
  onToggleFavorite,
  onCreateBooking,
  onJoinWaitlist,
  onShowPass,
  guestbookEntries,
  onAddGuestbookEntry,
  onDeleteGuestbookEntry,
  onNavigate,
}: VenueDetailViewProps) {
  const copy = getCopy(lang);
  const [tab, setTab] = useState<DetailTab>('floor');

  const initialTable =
    (preselectTableId
      ? venue.tables.find(
          (t) => t.id === preselectTableId && t.status === 'available'
        )
      : null) ||
    venue.tables.find((t) => t.status === 'available') ||
    null;

  const [selectedTableId, setSelectedTableId] = useState<string | null>(
    initialTable?.id ?? null
  );
  const [date, setDate] = useState('2026-12-26T22:00');
  const [partySize, setPartySize] = useState(initialTable?.capacity || 4);
  const [celebrationAddon, setCelebrationAddon] = useState(false);
  const clubTier = getUserClubTier(user);
  const clubConfig = CLUB_TIERS[clubTier];
  const userVipPoints = getUserVipCarePoints(user);

  const [escortGuardAddon, setEscortGuardAddon] = useState(
    !!user && clubConfig.escortIncluded
  );
  const [vipCareAddon, setVipCareAddon] = useState(
    !!user && clubConfig.vipCareIncluded
  );
  const [redeemPoints, setRedeemPoints] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [notes, setNotes] = useState('');

  // Pre-order menu cart
  const [cart, setCart] = useState<Record<string, number>>({});

  // Promo code state
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState('');

  // Waitlist modal for booked tables
  const [waitlistTable, setWaitlistTable] = useState<TableItem | null>(null);
  const [wlForm, setWlForm] = useState({
    guestName: user?.name || '',
    phone: user?.phone || '+971 ',
    partySize: 4,
    preferredTime: '10:30 PM',
  });

  // Ambient lounge soundscape engine (100% Web Audio API)
  const initialSoundProfile = useMemo(
    () => getSoundscapeProfile(venue.type, venue.themeVariant),
    [venue.type, venue.themeVariant]
  );
  const [soundGenre, setSoundGenre] = useState<SoundscapeMood>(initialSoundProfile.id);
  const soundProfile = useMemo(() => getProfileByGenre(soundGenre), [soundGenre]);
  const soundEngineRef = useRef<VenueSoundscapeEngine | null>(null);
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [soundVolume, setSoundVolume] = useState(0.55);

  // 3D / AR VIP Table Viewer modal
  const [arViewerOpen, setArViewerOpen] = useState(false);

  // Customizable Digital Sparkler & Bottle Parade state
  const [sparklerConfig, setSparklerConfig] = useState<SparklerConfig>({
    enabled: false,
    message: initialTable ? `VIP TABLE ${initialTable.label}` : 'HAPPY CELEBRATION',
    style: 'gold_fountain',
    intensity: 'showstopper',
    bottleCount: 2,
  });
  const [sparklerOverlayOpen, setSparklerOverlayOpen] = useState(false);

  useEffect(() => {
    const nextDefault = getSoundscapeProfile(venue.type, venue.themeVariant);
    setSoundGenre(nextDefault.id);
    const engine = new VenueSoundscapeEngine(venue.type, venue.themeVariant);
    engine.setVolume(soundVolume);
    soundEngineRef.current = engine;
    setSoundPlaying(false);
    return () => {
      engine.dispose();
      soundEngineRef.current = null;
    };
  }, [venue.id, venue.type, venue.themeVariant]);

  const handleSelectGenre = async (nextGenre: SoundscapeMood) => {
    setSoundGenre(nextGenre);
    const engine = soundEngineRef.current;
    if (!engine) return;
    engine.setGenre(nextGenre);
    if (!soundPlaying) {
      const ok = await engine.start();
      setSoundPlaying(ok);
    }
  };

  useEffect(() => {
    soundEngineRef.current?.setVolume(soundVolume);
  }, [soundVolume]);

  const handleToggleSoundscape = async () => {
    const engine = soundEngineRef.current;
    if (!engine) return;
    if (soundPlaying) {
      engine.stop();
      setSoundPlaying(false);
    } else {
      const ok = await engine.start();
      setSoundPlaying(ok);
    }
  };

  const selectedTable =
    venue.tables.find((t) => t.id === selectedTableId) || null;
  const arDefaultTable =
    selectedTable ||
    venue.tables.find((t) => t.tier === 'VIP') ||
    venue.tables[0] ||
    null;

  const preorderList: PreorderItem[] = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([menuItemId, qty]) => {
        const item = venue.menus.find((m) => m.id === menuItemId);
        return item ? { menuItemId, name: item.name, price: item.price, qty } : null;
      })
      .filter(Boolean) as PreorderItem[];
  }, [cart, venue.menus]);

  const menuSections = useMemo(() => {
    const map = new Map<string, Venue['menus']>();
    for (const item of venue.menus) {
      const group = map.get(item.section) || [];
      group.push(item);
      map.set(item.section, group);
    }
    return Array.from(map.entries());
  }, [venue.menus]);

  const baseTotal = selectedTable
    ? selectedTable.minSpend
    : venue.cover * partySize;
  const preorderTotal = preorderList.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const addonCost = celebrationAddon ? 450 : 0;
  const escortFee = escortGuardAddon ? calculateEscortFee(clubTier) : 0;
  const vipCareFee = vipCareAddon ? calculateVipCareFee(clubTier) : 0;
  const subtotal = baseTotal + preorderTotal + addonCost + escortFee + vipCareFee;

  const clubDiscount = user
    ? Math.round((subtotal * clubConfig.discountPercent) / 100)
    : 0;

  const discount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (subtotal < appliedPromo.minSpend) return 0;
    return appliedPromo.discountType === 'percent'
      ? Math.round((subtotal * appliedPromo.value) / 100)
      : Math.min(subtotal, appliedPromo.value);
  }, [appliedPromo, subtotal]);

  const afterDiscounts = Math.max(0, subtotal - clubDiscount - discount);
  const maxRedeemablePts = user
    ? Math.min(userVipPoints, Math.floor(afterDiscounts * 0.25))
    : 0;
  const pointsRedeemed = redeemPoints ? maxRedeemablePts : 0;
  const pointsDiscount = pointsRedeemed; // 1 VIP Care pt = AED 1

  const total = Math.max(0, afterDiscounts - pointsDiscount);
  const vipCareEarned = calculateVipCarePointsEarned(
    total,
    clubTier,
    escortGuardAddon,
    vipCareAddon
  );
  const deposit =
    paymentMethod === 'pay_later' ? 0 : Math.min(total, Math.round(total * 0.35));
  const perGuest = Math.ceil(total / Math.max(partySize, 1));

  const adjustCart = (itemId: string, delta: number) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: Math.max(0, (prev[itemId] || 0) + delta),
    }));
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      setPromoError('');
      return;
    }
    const found = promos.find(
      (p) =>
        p.active &&
        p.code.toUpperCase() === code &&
        (p.venueId === 'all' || p.venueId === venue.id)
    );
    if (!found) {
      setAppliedPromo(null);
      setPromoError('Code not found or inactive for this venue.');
      return;
    }
    if (subtotal < found.minSpend) {
      setAppliedPromo(null);
      setPromoError(`Requires minimum spend of ${fmtMoney(found.minSpend)}.`);
      return;
    }
    setAppliedPromo(found);
    setPromoError('');
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate({ name: 'login' });
      return;
    }
    const created = onCreateBooking({
      venue,
      table: selectedTable,
      date: new Date(date).toISOString(),
      partySize,
      celebrationAddon,
      escortGuardAddon,
      vipCareAddon,
      sparklerConfig: sparklerConfig.enabled || celebrationAddon
        ? { ...sparklerConfig, enabled: true }
        : undefined,
      clubDiscount,
      pointsRedeemed,
      pointsDiscount,
      vipCareEarned,
      preorder: preorderList,
      promoCode: appliedPromo?.code,
      discount,
      paymentMethod,
      notes: notes.trim(),
    });
    if (created) {
      setSelectedTableId(null);
      setCart({});
      setAppliedPromo(null);
      setPromoInput('');
      setNotes('');
      setCelebrationAddon(false);
      onShowPass(created);
    }
  };

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistTable) return;
    onJoinWaitlist({
      venue,
      table: waitlistTable,
      guestName: wlForm.guestName.trim() || 'Guest',
      phone: wlForm.phone.trim(),
      partySize: wlForm.partySize,
      preferredTime: wlForm.preferredTime,
    });
    setWaitlistTable(null);
  };

  // Check if venue has explicit (x, y) coords for spatial canvas
  const hasSpatialCoords = venue.tables.some(
    (tb) => typeof tb.x === 'number' && typeof tb.y === 'number'
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 md:py-8 md:pb-16 lg:px-8">
      <button
        type="button"
        onClick={() => onNavigate({ name: 'discover' })}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-[#B6A7CA] dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {copy.backToVenues}
      </button>

      {/* Hero Banner */}
      <div className="relative rounded-2xl border border-slate-200 dark:border-amber-200/18">
        <div className="overflow-hidden rounded-2xl">
          <VenueArt
            variant={venue.themeVariant}
            imageUrl={getVenuePhoto(venue)}
            aspect="hero"
            className="w-full"
          />
        </div>
        <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <span className="rounded-lg bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              {venue.type}
            </span>

            <div className="flex flex-wrap items-center justify-end gap-2">
              {/* Ambient Lounge Soundscape Toggle */}
              <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/55 px-2 py-1.5 text-white backdrop-blur-sm">
                <button
                  type="button"
                  onClick={handleToggleSoundscape}
                  aria-label={
                    soundPlaying
                      ? `Mute ${soundProfile.label} ambient soundscape`
                      : `Play ${soundProfile.label} ambient soundscape`
                  }
                  aria-pressed={soundPlaying}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                    soundPlaying
                      ? 'bg-[#E5B466] text-[#0B0612]'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {soundPlaying ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  <AudioLines className="hidden h-3.5 w-3.5 sm:inline" />
                  <span className="max-w-[120px] truncate">
                    {soundPlaying ? soundProfile.label : 'Lounge Audio'}
                  </span>
                </button>
                {soundPlaying && (
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={soundVolume}
                    onChange={(e) => setSoundVolume(Number(e.target.value))}
                    aria-label="Ambient lounge volume"
                    className="hidden h-1 w-14 cursor-pointer appearance-none rounded-lg bg-white/30 accent-[#E5B466] sm:block"
                  />
                )}
                <AmbientEqualizerWidget
                  engineRef={soundEngineRef}
                  playing={soundPlaying}
                  moodLabel={soundProfile.label}
                  activeGenre={soundGenre}
                  onSelectGenre={handleSelectGenre}
                />
              </div>

              {/* Quick-select genre mood pills right in the venue header */}
              <div className="hidden items-center gap-1 rounded-xl border border-white/15 bg-black/50 p-1 backdrop-blur-sm xl:flex">
                {GENRE_QUICK_PRESETS.map((g) => {
                  const active = soundGenre === g.id && soundPlaying;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => handleSelectGenre(g.id)}
                      className={`h-8 rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#E5B466] text-[#0B0612]'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {g.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* 3D / AR Table Viewer Trigger */}
              {venue.tables.length > 0 && (
                <button
                  type="button"
                  onClick={() => setArViewerOpen(true)}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-amber-200/35 bg-black/55 px-3.5 text-xs font-semibold text-[#F6D797] backdrop-blur-sm transition-colors hover:bg-black/75"
                >
                  <Move3d className="h-4 w-4 text-[#E5B466]" />
                  <span>3D / AR View</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleFavorite(venue.id)}
                aria-label={isFavorite ? 'Remove from saved' : 'Save venue'}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-black/55 text-white backdrop-blur-sm hover:bg-black/75"
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? 'fill-[#E5B466] text-[#E5B466]' : ''}`}
                />
              </button>
            </div>
          </div>

          <div className="max-w-3xl">
            <h1 className="font-display text-3xl font-extrabold text-white md:text-4xl">
              {venue.name}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {venue.area}, {venue.city}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {venue.hours}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {venue.rating.toFixed(1)} ({venue.reviews} reviews)
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Users className="h-4 w-4" />
                Capacity {venue.capacity}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <div
            className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 dark:border-amber-200/15 dark:bg-[#120A1E]"
            role="tablist"
          >
            {[
              { id: 'floor' as DetailTab, label: copy.tabFloor },
              { id: 'menu' as DetailTab, label: `${copy.tabMenu} (${venue.menus.length})` },
              { id: 'djs' as DetailTab, label: `${copy.tabDjs} (${venue.entertainment.length})` },
              {
                id: 'guestbook' as DetailTab,
                label: `Guestbook (${guestbookEntries.filter((g) => g.venueId === venue.id).length})`,
              },
              { id: 'info' as DetailTab, label: copy.tabDetails },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`h-10 flex-1 shrink-0 whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition-colors ${
                  tab === item.id
                    ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-[#B6A7CA] dark:hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'floor' && (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                    Interactive room map
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                    Tap open tables to reserve, or tap a booked table to join the priority
                    waitlist.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-[#B6A7CA]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                    Booked (Waitlist)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" />
                    Offline
                  </span>
                  {venue.tables.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setArViewerOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-50 px-3 py-1.5 font-semibold text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-200/30 dark:bg-[#E5B466]/15 dark:text-[#F4D594] dark:hover:bg-[#E5B466]/25"
                    >
                      <Move3d className="h-3.5 w-3.5" />
                      3D / AR Booth View
                    </button>
                  )}
                </div>
              </div>

              {hasSpatialCoords ? (
                <div className="relative mt-5 h-[400px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-amber-200/15 dark:bg-[#0B0514]">
                  {/* Stage / Booth anchor */}
                  <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-lg border border-dashed border-slate-300 bg-white/80 px-6 py-1.5 text-[11px] font-bold tracking-wider text-slate-500 dark:border-amber-200/20 dark:bg-[#140B21]/90 dark:text-[#B6A7CA]">
                    DJ BOOTH &amp; MAIN STAGE
                  </div>

                  {/* Bar anchor */}
                  <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-lg border border-slate-200 bg-white/80 px-8 py-1 text-[10px] font-semibold tracking-wider text-slate-400 dark:border-amber-200/15 dark:bg-[#140B21]/80">
                    MAIN BAR &amp; ENTRANCE
                  </div>

                  {venue.tables.map((t) => {
                    const isSelected = selectedTableId === t.id;
                    const x = t.x ?? 50;
                    const y = t.y ?? 50;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={t.status === 'offline'}
                        onClick={() => {
                          if (t.status === 'available') {
                            setSelectedTableId(isSelected ? null : t.id);
                            if (!isSelected) setPartySize(t.capacity);
                          } else if (t.status === 'booked') {
                            setWlForm((prev) => ({
                              ...prev,
                              partySize: t.capacity,
                            }));
                            setWaitlistTable(t);
                          }
                        }}
                        style={{ left: `${x}%`, top: `${y}%` }}
                        className={`absolute flex w-[92px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-xl border p-2 text-center shadow-sm transition-all ${
                          isSelected
                            ? 'z-20 scale-105 border-[#C7721B] bg-[#C7721B]/15 ring-2 ring-[#C7721B]/40 dark:border-[#E5B466] dark:bg-[#E5B466]/20 dark:ring-[#E5B466]/40'
                            : t.status === 'available'
                              ? 'z-10 border-emerald-600/40 bg-emerald-50 text-emerald-900 hover:z-20 hover:scale-105 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-200'
                              : t.status === 'booked'
                                ? 'z-10 border-amber-500/45 bg-amber-50 text-amber-900 hover:z-20 hover:scale-105 dark:border-amber-500/35 dark:bg-amber-950/45 dark:text-amber-200'
                                : 'cursor-not-allowed border-slate-300 bg-slate-200/70 text-slate-500 opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-slate-400'
                        }`}
                      >
                        <span className="font-display text-sm font-bold leading-none">
                          {t.label}
                        </span>
                        <span className="mt-1 text-[10px] font-medium">
                          {t.tier} · {t.capacity}p
                        </span>
                        <span className="mt-0.5 font-mono text-[10px] font-semibold tabular-nums">
                          {t.status === 'booked'
                            ? 'Waitlist'
                            : t.status === 'offline'
                              ? 'Offline'
                              : fmtMoney(t.minSpend).replace('AED ', '')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-[#9386A8]">
                  General bar seating is available for this venue.
                </p>
              )}
            </div>
          )}

          {tab === 'menu' && (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <p className="mb-4 text-xs text-slate-500 dark:text-[#9386A8]">
                Pre-order bottles, cocktails, or bites to have them ready on arrival.
              </p>
              {menuSections.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-[#9386A8]">
                  Menu items will be published shortly.
                </p>
              ) : (
                <div className="space-y-8">
                  {menuSections.map(([section, items]) => (
                    <div key={section}>
                      <h3 className="font-display text-sm font-bold text-[#C7721B] dark:text-[#E5B466]">
                        {section}
                      </h3>
                      <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100 dark:divide-amber-200/10 dark:border-amber-200/10">
                        {items.map((item) => {
                          const qty = cart[item.id] || 0;
                          return (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-4 py-3.5"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 dark:text-[#F4EFFA]">
                                  {item.name}
                                </p>
                                {item.description && (
                                  <p className="mt-0.5 text-xs text-slate-500 dark:text-[#9386A8]">
                                    {item.description}
                                  </p>
                                )}
                              </div>
                              <div className="flex shrink-0 items-center gap-3">
                                <span className="font-mono text-sm font-semibold tabular-nums">
                                  {fmtMoney(item.price)}
                                </span>
                                <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 p-0.5 dark:border-amber-200/15">
                                  <button
                                    type="button"
                                    onClick={() => adjustCart(item.id, -1)}
                                    disabled={qty === 0}
                                    aria-label={`Remove one ${item.name}`}
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:text-[#CBBFDB] dark:hover:bg-white/10"
                                  >
                                    <Minus className="h-3.5 w-3.5" />
                                  </button>
                                  <span className="w-5 text-center font-mono text-xs font-bold tabular-nums">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => adjustCart(item.id, 1)}
                                    aria-label={`Add one ${item.name}`}
                                    className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-white hover:bg-slate-800 dark:bg-[#E5B466] dark:text-[#0B0612]"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'djs' && (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              {venue.entertainment.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-[#9386A8]">
                  No scheduled performances listed yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-amber-200/10">
                  {venue.entertainment.map((ent) => (
                    <div
                      key={ent.id}
                      className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                          {ent.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                          {ent.type} · {ent.genre}
                        </p>
                      </div>
                      <div className="text-sm text-slate-700 dark:text-[#CBBFDB] sm:text-right">
                        <p className="font-semibold">{ent.day}</p>
                        <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                          {ent.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'info' && (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                About {venue.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
                {venue.description}
              </p>

              <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-5 text-sm dark:border-amber-200/10 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-[#9386A8]">Location</dt>
                  <dd className="mt-0.5 font-semibold">
                    {venue.area}, {venue.city}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-[#9386A8]">Hours</dt>
                  <dd className="mt-0.5 font-semibold">{venue.hours}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-[#9386A8]">Dress Code</dt>
                  <dd className="mt-0.5 font-semibold">{venue.dressCode}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-[#9386A8]">Cover Charge</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums">
                    {fmtMoney(venue.cover)} per person
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {tab === 'guestbook' && (
            <VipGuestbookWall
              venue={venue}
              user={user}
              entries={guestbookEntries}
              tableLabel={selectedTable?.label}
              onAddEntry={onAddGuestbookEntry}
              onDeleteEntry={onDeleteGuestbookEntry}
              onNavigate={onNavigate}
            />
          )}
        </div>

        {/* Right Sticky Booking Summary */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
          <form
            onSubmit={handleConfirm}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-amber-200/18 dark:bg-[#120A1E]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-amber-200/12">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4EFFA]">
                {copy.reservationSummary}
              </h2>
              <div className="flex items-center gap-2">
                {selectedTable && (
                  <button
                    type="button"
                    onClick={() => setArViewerOpen(true)}
                    className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 px-2 py-0.5 text-[11px] font-semibold text-[#C7721B] hover:bg-amber-50 dark:border-amber-200/25 dark:text-[#E5B466] dark:hover:bg-[#E5B466]/10"
                  >
                    <Move3d className="h-3 w-3" />
                    3D
                  </button>
                )}
                <span className="text-xs font-semibold text-[#C7721B] dark:text-[#E5B466]">
                  {selectedTable ? `Table ${selectedTable.label}` : 'Bar / General'}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="booking-date"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Arrival Date &amp; Time
                </label>
                <input
                  id="booking-date"
                  type="datetime-local"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                />
              </div>

              <div>
                <label
                  htmlFor="booking-party"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
                >
                  <Users className="h-3.5 w-3.5" />
                  Party Size
                </label>
                <select
                  id="booking-party"
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'guest' : 'guests'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pre-order summary chip */}
              {preorderList.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-amber-200/15 dark:bg-[#0B0514]">
                  <div className="flex items-center justify-between font-semibold">
                    <span>{copy.preorderDrinks}</span>
                    <button
                      type="button"
                      onClick={() => setTab('menu')}
                      className="text-[#C7721B] dark:text-[#E5B466]"
                    >
                      Edit
                    </button>
                  </div>
                  <ul className="mt-2 space-y-1 text-slate-600 dark:text-[#CBBFDB]">
                    {preorderList.map((item) => (
                      <li key={item.menuItemId} className="flex justify-between">
                        <span>
                          {item.qty}× {item.name}
                        </span>
                        <span className="font-mono tabular-nums">
                          {fmtMoney(item.price * item.qty)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Promo Code */}
              <div>
                <label
                  htmlFor="promo-code"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
                >
                  <Tag className="h-3.5 w-3.5" />
                  {copy.promoCode} (try NIGHT10)
                </label>
                <div className="flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="NIGHT10 or VIP500"
                    className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs uppercase text-slate-900 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-10 rounded-xl border border-slate-300 px-3.5 text-xs font-semibold hover:bg-slate-50 dark:border-amber-200/20 dark:hover:bg-white/5"
                  >
                    {copy.apply}
                  </button>
                </div>
                {promoError && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {promoError}
                  </p>
                )}
                {appliedPromo && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Applied {appliedPromo.code} (−{fmtMoney(discount)})
                  </p>
                )}
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
                  Payment Method
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'card' as PaymentMethod, label: 'Card' },
                    { id: 'apple_pay' as PaymentMethod, label: 'Apple Pay' },
                    { id: 'google_pay' as PaymentMethod, label: 'Google Pay' },
                    { id: 'pay_later' as PaymentMethod, label: 'Pay at Venue' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`h-10 rounded-xl border text-xs font-semibold transition-colors ${
                        paymentMethod === pm.id
                          ? 'border-[#C7721B] bg-[#C7721B]/10 text-[#C7721B] dark:border-[#E5B466] dark:bg-[#E5B466]/15 dark:text-[#E5B466]'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-amber-200/12 dark:bg-[#0B0514] dark:text-[#CBBFDB]'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-amber-200/12 dark:bg-[#0B0514]">
                  <input
                    type="checkbox"
                    checked={escortGuardAddon}
                    onChange={(e) => setEscortGuardAddon(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#C7721B]"
                  />
                  <span className="text-xs leading-relaxed">
                    <strong className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-[#F4EFFA]">
                      <Shield className="h-3.5 w-3.5 text-[#C7721B] dark:text-[#E5B466]" />
                      Escort Guard Protection (
                      {user && clubConfig.escortIncluded
                        ? 'Included Free'
                        : `+${fmtMoney(calculateEscortFee(clubTier))}`}
                      )
                    </strong>
                    <span className="text-slate-500 dark:text-[#9386A8]">
                      Licensed car-to-booth personal security escort &amp; discreet exit. +40 VIP Care pts.
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-amber-200/12 dark:bg-[#0B0514]">
                  <input
                    type="checkbox"
                    checked={vipCareAddon}
                    onChange={(e) => setVipCareAddon(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#C7721B]"
                  />
                  <span className="text-xs leading-relaxed">
                    <strong className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-[#F4EFFA]">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      VIP Care Host &amp; Arrival Concierge (
                      {user && clubConfig.vipCareIncluded
                        ? 'Included Free'
                        : `+${fmtMoney(calculateVipCareFee(clubTier))}`}
                      )
                    </strong>
                    <span className="text-slate-500 dark:text-[#9386A8]">
                      Dedicated welcome host, valet coordination &amp; table care. +25 VIP Care pts.
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-amber-200/12 dark:bg-[#0B0514]">
                  <input
                    type="checkbox"
                    checked={celebrationAddon}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setCelebrationAddon(checked);
                      if (checked) {
                        setSparklerConfig((prev) => ({
                          ...prev,
                          enabled: true,
                          message:
                            prev.message.trim() ||
                            (selectedTable ? `VIP TABLE ${selectedTable.label}` : 'VIP CELEBRATION'),
                        }));
                      }
                    }}
                    className="mt-0.5 h-4 w-4 accent-[#C7721B]"
                  />
                  <span className="text-xs leading-relaxed">
                    <strong className="block font-semibold text-slate-900 dark:text-[#F4EFFA]">
                      Celebration package (+AED 450)
                    </strong>
                    <span className="text-slate-500 dark:text-[#9386A8]">
                      Artisan cake, sparklers, and priority host greeting.
                    </span>
                  </span>
                </label>

                {/* Customizable Digital Sparkler & Bottle Parade */}
                <div className="overflow-hidden rounded-xl border border-amber-500/35 bg-[#120A1E] text-white dark:border-amber-200/25">
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#F6D797]">
                      <input
                        type="checkbox"
                        checked={sparklerConfig.enabled}
                        onChange={(e) =>
                          setSparklerConfig((prev) => ({ ...prev, enabled: e.target.checked }))
                        }
                        className="h-3.5 w-3.5 accent-[#E5B466]"
                      />
                      <Flame className="h-3.5 w-3.5 text-[#E5B466]" />
                      Digital Sparkler &amp; Bottle Parade
                    </label>
                    <span className="font-mono text-[10px] font-semibold text-emerald-400 uppercase">
                      Included
                    </span>
                  </div>

                  {sparklerConfig.enabled && (
                    <div className="space-y-3 border-t border-amber-200/15 px-3.5 pt-3 pb-3.5">
                      {/* Live Animated Sparkler Preview */}
                      <div className="relative h-28 overflow-hidden rounded-xl border border-amber-200/20 bg-[#090410]">
                        <SparklerCanvas config={sparklerConfig} compact />
                        <div className="pointer-events-none absolute inset-x-3 top-3 text-center">
                          <p
                            className="truncate font-display text-base font-bold tracking-wider uppercase"
                            style={{
                              color: SPARKLER_THEMES[sparklerConfig.style].core,
                              textShadow: `0 0 14px ${SPARKLER_THEMES[sparklerConfig.style].glow}`,
                            }}
                          >
                            {sparklerConfig.message.trim() || 'VIP BOTTLE SERVICE'}
                          </p>
                          <p className="font-mono text-[9px] tracking-[0.18em] text-[#CBBFDB] uppercase">
                            {sparklerConfig.bottleCount}× {SPARKLER_THEMES[sparklerConfig.style].label}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSparklerOverlayOpen(true)}
                          className="absolute right-2 bottom-2 inline-flex h-7 items-center gap-1 rounded-lg border border-amber-200/35 bg-black/70 px-2.5 text-[10px] font-bold text-[#F6D797] hover:bg-black/90"
                        >
                          <Sparkles className="h-3 w-3" />
                          Full Screen
                        </button>
                      </div>

                      {/* Custom Marquee Text */}
                      <div>
                        <label
                          htmlFor="sparkler-message"
                          className="mb-1 block text-[10px] font-semibold tracking-wider text-[#B6A7CA] uppercase"
                        >
                          LED / Sparkler Marquee Message
                        </label>
                        <input
                          id="sparkler-message"
                          type="text"
                          maxLength={36}
                          value={sparklerConfig.message}
                          onChange={(e) =>
                            setSparklerConfig((prev) => ({
                              ...prev,
                              message: e.target.value,
                            }))
                          }
                          placeholder="e.g. HAPPY BIRTHDAY LAYLA"
                          className="h-9 w-full rounded-lg border border-amber-200/20 bg-[#0A0512] px-2.5 text-xs font-semibold uppercase text-white placeholder:text-[#7E6E94]"
                        />
                      </div>

                      {/* Sparkler Style Swatches */}
                      <div>
                        <span className="mb-1.5 block text-[10px] font-semibold tracking-wider text-[#B6A7CA] uppercase">
                          Flame Palette
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(Object.keys(SPARKLER_THEMES) as SparklerStyle[]).map((styleId) => {
                            const theme = SPARKLER_THEMES[styleId];
                            const active = sparklerConfig.style === styleId;
                            return (
                              <button
                                key={styleId}
                                type="button"
                                onClick={() =>
                                  setSparklerConfig((prev) => ({ ...prev, style: styleId }))
                                }
                                className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                                  active
                                    ? 'border-[#E5B466] bg-[#E5B466]/15 text-white'
                                    : 'border-white/10 bg-[#0A0512] text-[#CBBFDB] hover:border-amber-200/30'
                                }`}
                              >
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: theme.swatch }}
                                />
                                <span className="truncate">{theme.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Intensity & Bottle Fountains */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="mb-1 block text-[10px] font-semibold tracking-wider text-[#B6A7CA] uppercase">
                            Intensity
                          </span>
                          <div className="flex gap-1">
                            {(Object.keys(INTENSITY_PARAMS) as SparklerIntensity[]).map((intId) => (
                              <button
                                key={intId}
                                type="button"
                                onClick={() =>
                                  setSparklerConfig((prev) => ({ ...prev, intensity: intId }))
                                }
                                className={`h-7 flex-1 rounded-md border text-[10px] font-semibold capitalize ${
                                  sparklerConfig.intensity === intId
                                    ? 'border-[#E5B466] bg-[#E5B466] text-[#0B0612]'
                                    : 'border-white/10 bg-[#0A0512] text-[#CBBFDB]'
                                }`}
                              >
                                {intId === 'showstopper' ? 'High' : intId === 'legendary' ? 'Max' : 'Soft'}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="mb-1 block text-[10px] font-semibold tracking-wider text-[#B6A7CA] uppercase">
                            Bottles ({sparklerConfig.bottleCount})
                          </span>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4].map((cnt) => (
                              <button
                                key={cnt}
                                type="button"
                                onClick={() =>
                                  setSparklerConfig((prev) => ({ ...prev, bottleCount: cnt }))
                                }
                                className={`h-7 flex-1 rounded-md border font-mono text-[11px] font-bold ${
                                  sparklerConfig.bottleCount === cnt
                                    ? 'border-[#E5B466] bg-[#E5B466] text-[#0B0612]'
                                    : 'border-white/10 bg-[#0A0512] text-[#CBBFDB]'
                                }`}
                              >
                                {cnt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {user && maxRedeemablePts > 0 && (
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#C7721B]/35 bg-[#C7721B]/5 p-3 dark:border-[#E5B466]/30 dark:bg-[#E5B466]/10">
                    <input
                      type="checkbox"
                      checked={redeemPoints}
                      onChange={(e) => setRedeemPoints(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#C7721B]"
                    />
                    <span className="text-xs leading-relaxed">
                      <strong className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-[#F4EFFA]">
                        <Crown className="h-3.5 w-3.5 text-[#C7721B] dark:text-[#E5B466]" />
                        Redeem {maxRedeemablePts} VIP Care Points (−{fmtMoney(maxRedeemablePts)})
                      </strong>
                      <span className="text-slate-600 dark:text-[#CBBFDB]">
                        Balance: {userVipPoints.toLocaleString()} pts · up to 25% of booking total.
                      </span>
                    </span>
                  </label>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]"
                >
                  Special Request (optional)
                </label>
                <input
                  id="booking-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Birthday note, quiet booth..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-400 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#F4EFFA]"
                />
              </div>
            </div>

            {/* Transparent Price Breakdown */}
            <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-amber-200/12">
              <div className="flex justify-between text-slate-600 dark:text-[#CBBFDB]">
                <span>
                  {selectedTable
                    ? `${selectedTable.tier} minimum (${selectedTable.label})`
                    : `Entry (${partySize} × ${fmtMoney(venue.cover)})`}
                </span>
                <span className="font-mono tabular-nums">{fmtMoney(baseTotal)}</span>
              </div>
              {preorderTotal > 0 && (
                <div className="flex justify-between text-slate-600 dark:text-[#CBBFDB]">
                  <span>Pre-order menu</span>
                  <span className="font-mono tabular-nums">{fmtMoney(preorderTotal)}</span>
                </div>
              )}
              {escortGuardAddon && (
                <div className="flex justify-between text-slate-600 dark:text-[#CBBFDB]">
                  <span>Escort Guard</span>
                  <span className="font-mono tabular-nums">
                    {escortFee === 0 ? 'FREE' : fmtMoney(escortFee)}
                  </span>
                </div>
              )}
              {vipCareAddon && (
                <div className="flex justify-between text-slate-600 dark:text-[#CBBFDB]">
                  <span>VIP Care Host</span>
                  <span className="font-mono tabular-nums">
                    {vipCareFee === 0 ? 'FREE' : fmtMoney(vipCareFee)}
                  </span>
                </div>
              )}
              {celebrationAddon && (
                <div className="flex justify-between text-slate-600 dark:text-[#CBBFDB]">
                  <span>Celebration package</span>
                  <span className="font-mono tabular-nums">{fmtMoney(addonCost)}</span>
                </div>
              )}
              {clubDiscount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>
                    {clubConfig.metal} {clubConfig.name} (−{clubConfig.discountPercent}%)
                  </span>
                  <span className="font-mono tabular-nums">−{fmtMoney(clubDiscount)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>Promo ({appliedPromo?.code})</span>
                  <span className="font-mono tabular-nums">−{fmtMoney(discount)}</span>
                </div>
              )}
              {pointsDiscount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>VIP Care Points ({pointsRedeemed} pts)</span>
                  <span className="font-mono tabular-nums">−{fmtMoney(pointsDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 dark:text-[#CBBFDB]">
                <span>{copy.bookingFee}</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  AED 0
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2.5 text-base font-bold text-slate-900 dark:border-amber-200/10 dark:text-[#F4EFFA]">
                <span>{copy.totalMinimum}</span>
                <span className="font-mono tabular-nums">{fmtMoney(total)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 dark:text-[#9386A8]">
                <span>
                  {copy.splitAcross} {partySize}
                </span>
                <span className="font-mono tabular-nums">{fmtMoney(perGuest)} / guest</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 dark:text-[#9386A8]">
                <span>{copy.depositDueNow}</span>
                <span className="font-mono tabular-nums">{fmtMoney(deposit)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs font-semibold text-[#C7721B] dark:border-amber-200/10 dark:text-[#E5B466]">
                <span>VIP Care Points earned</span>
                <span className="font-mono tabular-nums">+{vipCareEarned} pts</span>
              </div>
              {!user && (
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'club' })}
                  className="mt-1 block w-full text-center text-[11px] font-semibold text-slate-500 underline-offset-2 hover:underline dark:text-[#B6A7CA]"
                >
                  Save up to 20% with Gold Crown Club Card →
                </button>
              )}
            </div>

            <button
              type="submit"
              className="nl-btn-primary mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm"
            >
              {user ? (
                <>
                  <Check className="h-4 w-4" />
                  {copy.confirmReservation}
                </>
              ) : (
                copy.signInToConfirm
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-[#9386A8]">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              Instant QR pass · Group Split-Bill ready
            </p>
          </form>
        </aside>
      </div>

      {/* Live Waitlist Modal */}
      <Modal
        open={!!waitlistTable}
        title={
          waitlistTable
            ? `Join Waitlist — Table ${waitlistTable.label}`
            : 'Join Waitlist'
        }
        onClose={() => setWaitlistTable(null)}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-[#CBBFDB]">
          This table is currently reserved. Join the priority list and the host team
          will notify you immediately if it opens up.
        </p>
        <form onSubmit={handleWaitlistSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold">Full Name</label>
            <input
              required
              value={wlForm.guestName}
              onChange={(e) => setWlForm({ ...wlForm, guestName: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Mobile Number</label>
            <input
              required
              value={wlForm.phone}
              onChange={(e) => setWlForm({ ...wlForm, phone: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Party Size</label>
              <input
                type="number"
                min={1}
                max={20}
                value={wlForm.partySize}
                onChange={(e) =>
                  setWlForm({ ...wlForm, partySize: Number(e.target.value) })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Preferred Time</label>
              <input
                value={wlForm.preferredTime}
                onChange={(e) =>
                  setWlForm({ ...wlForm, preferredTime: e.target.value })
                }
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
              />
            </div>
          </div>
          <button type="submit" className="nl-btn-primary h-11 w-full rounded-xl text-sm">
            {copy.joinWaitlist}
          </button>
        </form>
      </Modal>
      {/* 3D / AR VIP Table Viewer */}
      <VipTableArViewer
        open={arViewerOpen}
        venue={venue}
        initialTable={arDefaultTable}
        onSelectTable={(tbl) => {
          setSelectedTableId(tbl.id);
          setPartySize(tbl.capacity);
        }}
        onRequestWaitlist={(tbl) => {
          setWlForm((prev) => ({
            ...prev,
            partySize: tbl.capacity,
          }));
          setWaitlistTable(tbl);
        }}
        onClose={() => setArViewerOpen(false)}
      />

      {/* Full-Screen Digital Sparkler Parade Celebration */}
      <SparklerOverlay
        open={sparklerOverlayOpen}
        config={sparklerConfig}
        venueName={venue.name}
        tableLabel={selectedTable?.label}
        onClose={() => setSparklerOverlayOpen(false)}
      />
    </div>
  );
}
