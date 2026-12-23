import { useCallback, useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import type {
  AppDatabase,
  AppRoute,
  Booking,
  BookingStatus,
  BroadcastAlert,
  CartItem,
  ClubBilling,
  ClubTier,
  DeliverySpeed,
  GuestbookEntry,
  Language,
  LogisticsOrder,
  LogisticsStatus,
  OrderStatus,
  PaymentMethod,
  PreorderItem,
  ProviderSpecialty,
  RewardClaim,
  RsvpGuest,
  ServiceProvider,
  Session,
  SparklerConfig,
  StoreCategory,
  StoreOrder,
  TableItem,
  TableStatus,
  TableTier,
  ThemeMode,
  ToastMessage,
  User,
  Venue,
  VenueStatus,
  VenueType,
  WaitlistEntry,
} from './types';
import {
  AGE_GATE_KEY,
  CART_KEY,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_PROVIDERS,
  SEED_STORES,
} from './data/commerce';
import { SEED_LOGISTICS_ORDERS } from './data/logistics';
import { SEED_GUESTBOOK_ENTRIES } from './data/guestbook';
import {
  CLUB_TIERS,
  VIP_REWARDS,
  calculateEscortFee,
  calculateVipCareFee,
  getUserClubTier,
  getUserVipCarePoints,
} from './data/membership';
import { CURRENCY_KEY, type CurrencyCode } from './data/currency';
import { SEED_REVIEWS, type AdvisorReview } from './data/reviews';
import {
  DB_KEY,
  FAVORITES_KEY,
  LANG_KEY,
  SESSION_KEY,
  THEME_KEY,
  createSeedDB,
  nowISO,
  uid,
} from './data/seed';
import { SplashScreen } from './components/BrandMark';
import { MobileBottomNav, SiteFooter, TopBar } from './components/Layout';
import { QrPassModal, ToastStack } from './components/Overlays';
import { ConciergeModal } from './components/ConciergeModal';
import { GroupSplitModal } from './components/GroupSplitModal';
import { AgeGateModal } from './components/AgeGateModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminBagDrawer } from './components/AdminBagDrawer';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { LandingView } from './views/LandingView';
import { DiscoverView } from './views/DiscoverView';
import { VenueDetailView } from './views/VenueDetailView';
import { AdvisorView } from './views/AdvisorView';
import { DjsView } from './views/DjsView';
import { ClubView } from './views/ClubView';
import { ShopView } from './views/ShopView';
import { ConciergeLogisticsView } from './views/ConciergeLogisticsView';
import { CheckoutView } from './views/CheckoutView';
import { AuthView } from './views/AuthView';
import { GuestDashboard } from './views/GuestDashboard';
import { OwnerDashboard } from './views/OwnerDashboard';
import { ProviderDashboard } from './views/ProviderDashboard';
import { AdminDashboard } from './views/AdminDashboard';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeDb(raw: Partial<AppDatabase> | null | undefined): AppDatabase {
  const seed = createSeedDB();
  const baseUsers: User[] =
    raw && Array.isArray(raw.users) ? raw.users : seed.users;

  const normalizedUsers: User[] = baseUsers.map((u) => {
    const legacy = (u.loyaltyTier || '').toLowerCase();
    const inferredTier: ClubTier =
      u.clubTier === 'gold' || u.clubTier === 'silver' || u.clubTier === 'brass'
        ? u.clubTier
        : legacy === 'gold' || legacy === 'crown'
          ? 'gold'
          : legacy === 'silver' || legacy === 'luxury'
            ? 'silver'
            : 'brass';
    return {
      ...u,
      dob: u.dob || (u.role === 'admin' ? '1988-03-14' : u.role === 'owner' ? '1989-07-22' : '1996-05-15'),
      adminLevel: u.role === 'admin' ? u.adminLevel || 'Super Admin' : u.adminLevel,
      clubTier: inferredTier,
      vipCarePoints:
        typeof u.vipCarePoints === 'number'
          ? u.vipCarePoints
          : u.loyaltyPoints || 0,
    };
  });

  if (!normalizedUsers.some((u) => u.phone === '+971505551101')) {
    normalizedUsers.push({
      id: 'u_provider',
      phone: '+971505551101',
      name: 'Tariq Al Mansoori',
      role: 'provider',
      dob: '1991-04-12',
      ageVerified: true,
      status: 'active',
      venueId: null,
      loyaltyTier: 'Friend',
      loyaltyPoints: 0,
      clubTier: 'silver',
      clubBilling: 'annual',
      vipCarePoints: 180,
      clubMemberSince: nowISO(),
      createdAt: nowISO(),
    });
  }

  const defaultDisputes = [
    {
      id: 'dsp_1',
      referenceId: 'ord_1001',
      customerName: 'Sarah K.',
      reason: 'Requested chilled pouch verification',
      amount: 295,
      status: 'open' as const,
      createdAt: nowISO(),
    },
  ];

  if (!raw || !Array.isArray(raw.users) || !Array.isArray(raw.venues)) {
    return {
      ...seed,
      users: normalizedUsers,
      stores: SEED_STORES,
      products: SEED_PRODUCTS,
      orders: SEED_ORDERS,
      providers: SEED_PROVIDERS,
      reviews: SEED_REVIEWS,
      broadcastAlerts: [],
      disputes: defaultDisputes,
      providerLogs: [],
    };
  }
  const mergedVenues = raw.venues.map((v) => ({
    ...v,
    mapX: typeof v.mapX === 'number' ? v.mapX : 50,
    mapY: typeof v.mapY === 'number' ? v.mapY : 50,
  }));
  const existingVenueIds = new Set(mergedVenues.map((v) => v.id));
  seed.venues.forEach((sv) => {
    if (!existingVenueIds.has(sv.id)) mergedVenues.push(sv);
  });

  const existingStores =
    Array.isArray(raw.stores) && raw.stores.length ? [...raw.stores] : [...SEED_STORES];
  const existingStoreIds = new Set(existingStores.map((s) => s.id));
  SEED_STORES.forEach((ss) => {
    if (!existingStoreIds.has(ss.id)) existingStores.push(ss);
  });

  return {
    users: normalizedUsers,
    venues: mergedVenues,
    bookings: Array.isArray(raw.bookings) ? raw.bookings : [],
    waitlist: Array.isArray(raw.waitlist) ? raw.waitlist : [],
    promos: Array.isArray(raw.promos) ? raw.promos : seed.promos,
    payments: Array.isArray(raw.payments) ? raw.payments : [],
    moderation: Array.isArray(raw.moderation) ? raw.moderation : [],
    rewardClaims: Array.isArray(raw.rewardClaims) ? raw.rewardClaims : [],
    auditLog: Array.isArray(raw.auditLog) ? raw.auditLog : [],
    stores: existingStores,
    products:
      Array.isArray(raw.products) && raw.products.length
        ? raw.products
        : SEED_PRODUCTS,
    orders: Array.isArray(raw.orders) ? raw.orders : SEED_ORDERS,
    providers:
      Array.isArray(raw.providers) && raw.providers.length
        ? raw.providers
        : SEED_PROVIDERS,
    reviews: Array.isArray(raw.reviews) && raw.reviews.length ? raw.reviews : SEED_REVIEWS,
    broadcastAlerts: Array.isArray(raw.broadcastAlerts) ? raw.broadcastAlerts : [],
    disputes: Array.isArray(raw.disputes) && raw.disputes.length ? raw.disputes : defaultDisputes,
    providerLogs: Array.isArray(raw.providerLogs) ? raw.providerLogs : [],
  };
}

function writeStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [db, setDb] = useState<AppDatabase>(() =>
    normalizeDb(readStorage<Partial<AppDatabase> | null>(DB_KEY, null))
  );
  const [session, setSession] = useState<Session | null>(() =>
    readStorage<Session | null>(SESSION_KEY, null)
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(FAVORITES_KEY, ['v_1', 'v_5'])
  );
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });
  const [route, setRoute] = useState<AppRoute>({ name: 'landing' });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activePass, setActivePass] = useState<Booking | null>(null);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [activeSplit, setActiveSplit] = useState<Booking | null>(null);
  const [ageVerifiedDob, setAgeVerifiedDob] = useState<string>(() => {
    try {
      return localStorage.getItem(AGE_GATE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(CART_KEY, [])
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      return (localStorage.getItem(CURRENCY_KEY) as CurrencyCode) || 'AED';
    } catch {
      return 'AED';
    }
  });
  const [trackingOrder, setTrackingOrder] = useState<StoreOrder | null>(null);
  const [dismissedAlertId, setDismissedAlertId] = useState<string | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, currency);
    } catch {
      // ignore
    }
  }, [currency]);

  // Sync persistence
  useEffect(() => {
    writeStorage(DB_KEY, db);
  }, [db]);

  useEffect(() => {
    writeStorage(CART_KEY, cart);
  }, [cart]);

  useEffect(() => {
    if (session) writeStorage(SESSION_KEY, session);
    else {
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch {
        // ignore
      }
    }
  }, [session]);

  useEffect(() => {
    writeStorage(FAVORITES_KEY, favorites);
  }, [favorites]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const currentUser = session
    ? db.users.find((u) => u.id === session.userId) || null
    : null;

  const pushToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'info', title?: string) => {
      const id = uid('toast');
      setToasts((prev) => [...prev.slice(-3), { id, message, type, title }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const toggleFavorite = (venueId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(venueId);
      pushToast(
        exists ? 'Removed from saved venues' : 'Saved to your shortlist',
        'info'
      );
      return exists ? prev.filter((id) => id !== venueId) : [...prev, venueId];
    });
  };

  const appendAudit = (prev: AppDatabase, action: string, actor: string) => [
    { id: uid('aud'), action, actor, timestamp: nowISO() },
    ...prev.auditLog,
  ];

  // Auth handlers
  const handleSignInUser = (user: User) => {
    setSession({ userId: user.id, phone: user.phone, role: user.role });
    pushToast(`Signed in as ${user.name}`, 'success', 'Welcome');
    if (user.role === 'admin') navigate({ name: 'admin' });
    else if (user.role === 'owner') navigate({ name: 'owner' });
    else navigate({ name: 'dashboard' });
  };

  const handleConfirmAgeGate = (dob: string) => {
    setAgeVerifiedDob(dob);
    try {
      localStorage.setItem(AGE_GATE_KEY, dob);
    } catch {
      // ignore
    }
    pushToast('21+ age verified. Welcome to NIGHTLIFE.', 'success', 'Verified');
  };

  const handleCreateUser = (
    phone: string,
    role: 'guest' | 'owner' | 'provider',
    name: string,
    dob: string
  ): User => {
    const newUser: User = {
      id: uid('u'),
      phone,
      name,
      role,
      dob,
      ageVerified: true,
      status: 'active',
      venueId: null,
      loyaltyTier: 'Friend',
      loyaltyPoints: 0,
      clubTier: 'brass',
      clubBilling: 'monthly',
      vipCarePoints: 50,
      clubMemberSince: nowISO(),
      createdAt: nowISO(),
    };
    const newProvider: ServiceProvider | null =
      role === 'provider'
        ? {
            id: uid('sp'),
            name,
            phone,
            specialty: 'Escort Guard',
            city: 'Dubai',
            hourlyRate: 280,
            rating: 5.0,
            completedJobs: 0,
            status: 'pending',
            available: false,
            licenseId: `NL-${Math.floor(1000 + Math.random() * 9000)}`,
          }
        : null;
    setDb((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      providers: newProvider
        ? [newProvider, ...(prev.providers || [])]
        : prev.providers,
      auditLog: appendAudit(
        prev,
        `New ${role} registered via SMS OTP (${name})`,
        name
      ),
    }));
    return newUser;
  };

  const handleLogout = () => {
    setSession(null);
    pushToast('You have been signed out.', 'info');
    navigate({ name: 'landing' });
  };

  const handleCreateLogisticsOrder = (
    input: Omit<LogisticsOrder, 'id' | 'status' | 'assignedUnit' | 'createdAt'>
  ): LogisticsOrder | null => {
    const unitPool: Record<LogisticsOrder['category'], string> = {
      car_rental: `Concierge Fleet · ${input.city} Hub #${Math.floor(100 + Math.random() * 899)}`,
      pickup_dropoff: `VIP Chauffeur · Unit ${Math.floor(20 + Math.random() * 75)} · Tariq K.`,
      escort_guard: `Licensed CPO Lead · Badge #${Math.floor(40000 + Math.random() * 55000)}`,
      delivery: `Express Courier · Rider #${Math.floor(10 + Math.random() * 89)}`,
    };
    const created: LogisticsOrder = {
      ...input,
      id: uid('lg'),
      status: 'confirmed',
      assignedUnit: unitPool[input.category],
      createdAt: nowISO(),
    };
    setDb((prev) => ({
      ...prev,
      logisticsOrders: [created, ...(prev.logisticsOrders || SEED_LOGISTICS_ORDERS)],
      auditLog: [
        {
          id: uid('aud'),
          actor: input.customerName,
          action: `DISPATCH_${input.category.toUpperCase()}`,
          target: created.title,
          timestamp: nowISO(),
        },
        ...prev.auditLog,
      ],
    }));
    pushToast(
      `${created.title} confirmed (${created.assignedUnit}).`,
      'success',
      'Dispatch Confirmed'
    );
    return created;
  };

  const handleUpdateLogisticsStatus = (orderId: string, status: LogisticsStatus) => {
    setDb((prev) => ({
      ...prev,
      logisticsOrders: (prev.logisticsOrders || SEED_LOGISTICS_ORDERS).map((o) =>
        o.id === orderId ? { ...o, status } : o
      ),
    }));
    pushToast(`Dispatch status updated to ${status.replace('_', ' ')}.`, 'info');
  };

  const handleAddGuestbookEntry = (entry: GuestbookEntry) => {
    setDb((prev) => ({
      ...prev,
      guestbookEntries: [entry, ...(prev.guestbookEntries || SEED_GUESTBOOK_ENTRIES)],
    }));
    pushToast(
      entry.isEncrypted
        ? 'Signature stamped & private note sealed with AES-GCM-256.'
        : 'Signature stamped onto the VIP guestbook wall.',
      'success',
      'Guestbook Signed'
    );
  };

  const handleDeleteGuestbookEntry = (entryId: string) => {
    setDb((prev) => ({
      ...prev,
      guestbookEntries: (prev.guestbookEntries || SEED_GUESTBOOK_ENTRIES).filter(
        (e) => e.id !== entryId
      ),
    }));
    pushToast('Guestbook entry removed.', 'info');
  };

  // Guest / booking handlers
  const handleCreateBooking = (input: {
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
  }): Booking | null => {
    if (!currentUser) return null;
    const tier = getUserClubTier(currentUser);
    const baseTotal = input.table
      ? input.table.minSpend
      : input.venue.cover * input.partySize;
    const preorderTotal = input.preorder.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );
    const escortFee = input.escortGuardAddon ? calculateEscortFee(tier) : 0;
    const vipCareFee = input.vipCareAddon ? calculateVipCareFee(tier) : 0;
    const subtotal =
      baseTotal +
      preorderTotal +
      (input.celebrationAddon ? 450 : 0) +
      escortFee +
      vipCareFee;
    const totalDiscounts = Math.min(
      subtotal,
      Math.max(0, (input.clubDiscount || 0) + (input.discount || 0) + (input.pointsDiscount || 0))
    );
    const total = Math.max(0, subtotal - totalDiscounts);
    const deposit =
      input.paymentMethod === 'pay_later' ? 0 : Math.round(total * 0.35);

    const hostShare = Math.ceil(total / Math.max(input.partySize, 1));
    const booking: Booking = {
      id: uid('b'),
      guestId: currentUser.id,
      venueId: input.venue.id,
      tableId: input.table?.id || null,
      tableLabel: input.table?.label || 'Bar Seat',
      partySize: input.partySize,
      date: input.date,
      status: 'confirmed',
      total,
      deposit,
      discount: input.discount || undefined,
      clubDiscount: input.clubDiscount || undefined,
      pointsRedeemed: input.pointsRedeemed || undefined,
      pointsDiscount: input.pointsDiscount || undefined,
      vipCareEarned: input.vipCareEarned || undefined,
      promoCode: input.promoCode,
      celebrationAddon: input.celebrationAddon,
      escortGuardAddon: input.escortGuardAddon,
      vipCareAddon: input.vipCareAddon,
      sparklerConfig: input.sparklerConfig?.enabled ? input.sparklerConfig : undefined,
      preorder: input.preorder.length ? input.preorder : undefined,
      rsvps: [
        {
          id: 'host',
          name: `${currentUser.name} (Host)`,
          status: 'paid',
          shareAmount: hostShare,
        },
      ],
      notes: input.notes,
      createdAt: nowISO(),
    };

    setDb((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
      promos: input.promoCode
        ? prev.promos.map((p) =>
            p.code.toUpperCase() === input.promoCode?.toUpperCase()
              ? { ...p, uses: p.uses + 1 }
              : p
          )
        : prev.promos,
      payments: [
        {
          id: uid('pay'),
          bookingId: booking.id,
          amount: deposit,
          method: input.paymentMethod,
          status: 'succeeded',
          createdAt: nowISO(),
        },
        ...prev.payments,
      ],
      venues: prev.venues.map((v) =>
        v.id !== input.venue.id || !input.table
          ? v
          : {
              ...v,
              tables: v.tables.map((t) =>
                t.id === input.table?.id ? { ...t, status: 'booked' } : t
              ),
            }
      ),
      users: prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const currentVip = getUserVipCarePoints(u);
        const nextVip = Math.max(0, currentVip - (input.pointsRedeemed || 0) + (input.vipCareEarned || 0));
        return {
          ...u,
          loyaltyPoints: (u.loyaltyPoints || 0) + 25,
          vipCarePoints: nextVip,
        };
      }),
      auditLog: appendAudit(
        prev,
        `Booking ${booking.id} confirmed at ${input.venue.name} (${booking.tableLabel})${
          input.escortGuardAddon ? ' + Escort Guard' : ''
        }${input.vipCareAddon ? ' + VIP Care' : ''}`,
        currentUser.name
      ),
    }));

    pushToast(
      `Reserved ${booking.tableLabel} · +${input.vipCareEarned} VIP Care pts`,
      'success',
      'Booking confirmed'
    );
    return booking;
  };

  const handleSelectClubTier = (tier: ClubTier, billing: ClubBilling) => {
    if (!currentUser) {
      navigate({ name: 'login' });
      return;
    }
    const cfg = CLUB_TIERS[tier];
    const currentTier = getUserClubTier(currentUser);
    const tierOrder = { brass: 0, silver: 1, gold: 2 };
    const isUpgrade = tierOrder[tier] > tierOrder[currentTier];
    const bonusPts = isUpgrade ? cfg.welcomeBonusPoints : 0;

    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id !== currentUser.id
          ? u
          : {
              ...u,
              clubTier: tier,
              clubBilling: billing,
              loyaltyTier: cfg.name,
              clubMemberSince: u.clubMemberSince || nowISO(),
              vipCarePoints: getUserVipCarePoints(u) + bonusPts,
            }
      ),
      auditLog: appendAudit(
        prev,
        `Switched Club Card to ${cfg.metal} ${cfg.name} (${billing})`,
        currentUser.name
      ),
    }));

    pushToast(
      bonusPts > 0
        ? `Activated ${cfg.metal} ${cfg.name} · +${bonusPts} bonus VIP Care pts`
        : `Switched membership to ${cfg.metal} ${cfg.name} (${billing})`,
      'success',
      'Club Card updated'
    );
  };

  const handleClaimReward = (rewardId: string) => {
    if (!currentUser) {
      navigate({ name: 'login' });
      return;
    }
    const reward = VIP_REWARDS.find((r) => r.id === rewardId);
    if (!reward) return;
    const balance = getUserVipCarePoints(currentUser);
    if (balance < reward.pointsCost) {
      pushToast(`You need ${reward.pointsCost - balance} more VIP Care points.`, 'error');
      return;
    }
    const voucherCode = `VIP-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const claim: RewardClaim = {
      id: uid('rc'),
      userId: currentUser.id,
      rewardId: reward.id,
      rewardTitle: reward.title,
      pointsCost: reward.pointsCost,
      voucherCode,
      createdAt: nowISO(),
    };
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id !== currentUser.id
          ? u
          : { ...u, vipCarePoints: Math.max(0, getUserVipCarePoints(u) - reward.pointsCost) }
      ),
      rewardClaims: [claim, ...(prev.rewardClaims || [])],
      auditLog: appendAudit(
        prev,
        `Redeemed ${reward.title} (${reward.pointsCost} VIP Care pts)`,
        currentUser.name
      ),
    }));
    pushToast(`Voucher ready: ${voucherCode}`, 'success', 'Reward claimed');
  };

  const handleUpdateBookingRsvps = (bookingId: string, rsvps: RsvpGuest[]) => {
    setDb((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, rsvps } : b
      ),
    }));
    setActiveSplit((prev) =>
      prev && prev.id === bookingId ? { ...prev, rsvps } : prev
    );
  };

  const handleJoinWaitlist = (input: {
    venue: Venue;
    table: TableItem;
    guestName: string;
    phone: string;
    partySize: number;
    preferredTime: string;
  }) => {
    const entry: WaitlistEntry = {
      id: uid('wl'),
      venueId: input.venue.id,
      tableId: input.table.id,
      tableLabel: input.table.label,
      guestId: currentUser?.id || 'guest_anon',
      guestName: input.guestName,
      phone: input.phone,
      partySize: input.partySize,
      preferredTime: input.preferredTime,
      status: 'waiting',
      createdAt: nowISO(),
    };
    setDb((prev) => ({
      ...prev,
      waitlist: [entry, ...prev.waitlist],
      auditLog: appendAudit(
        prev,
        `${input.guestName} joined waitlist for ${input.table.label} at ${input.venue.name}`,
        input.guestName
      ),
    }));
    pushToast(
      `Added to priority waitlist for ${input.table.label}.`,
      'success',
      'Waitlist joined'
    );
  };

  const handleOfferWaitlist = (entryId: string) => {
    setDb((prev) => ({
      ...prev,
      waitlist: prev.waitlist.map((w) =>
        w.id === entryId ? { ...w, status: 'offered' } : w
      ),
      auditLog: appendAudit(
        prev,
        `Table offered to waitlist entry ${entryId}`,
        currentUser?.name || 'Owner'
      ),
    }));
    pushToast('Guest notified with a table offer.', 'success');
  };

  const handleRemoveWaitlist = (entryId: string) => {
    setDb((prev) => ({
      ...prev,
      waitlist: prev.waitlist.map((w) =>
        w.id === entryId ? { ...w, status: 'removed' } : w
      ),
    }));
    pushToast('Removed from waitlist.', 'info');
  };

  const handleCancelBooking = (bookingId: string) => {
    const target = db.bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setDb((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'cancelled' } : b
      ),
      venues: prev.venues.map((v) =>
        v.id !== target.venueId || !target.tableId
          ? v
          : {
              ...v,
              tables: v.tables.map((t) =>
                t.id === target.tableId ? { ...t, status: 'available' } : t
              ),
            }
      ),
      auditLog: appendAudit(
        prev,
        `Booking ${bookingId} cancelled`,
        currentUser?.name || 'System'
      ),
    }));
    pushToast('Reservation cancelled and table released.', 'info');
  };

  const handleVerifyAge = () => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, ageVerified: true } : u
      ),
      auditLog: appendAudit(prev, 'Completed 21+ age verification', currentUser.name),
    }));
    pushToast('Your account is now verified (21+).', 'success', 'Verified');
  };

  // Owner handlers
  const handleRegisterVenue = (data: {
    name: string;
    type: VenueType;
    city: string;
    area: string;
  }) => {
    if (!currentUser) return;
    const venue: Venue = {
      id: uid('v'),
      ownerId: currentUser.id,
      name: data.name.trim(),
      type: data.type,
      city: data.city.trim(),
      area: data.area.trim() || 'Downtown',
      status: 'pending',
      cover: 150,
      minSpend: 1200,
      rating: 0,
      reviews: 0,
      description: 'New venue awaiting editorial description and review.',
      capacity: 150,
      tableCount: 2,
      hours: '7:00 PM – 2:00 AM',
      dressCode: 'Smart Elegant',
      themeVariant: 'plum',
      mapX: 48,
      mapY: 52,
      tables: [
        { id: uid('t'), label: 'T1', capacity: 4, tier: 'Premium', minSpend: 1200, status: 'available', x: 35, y: 48 },
        { id: uid('t'), label: 'V1', capacity: 6, tier: 'VIP', minSpend: 2800, status: 'available', x: 65, y: 38 },
      ],
      menus: [],
      entertainment: [],
    };
    setDb((prev) => ({
      ...prev,
      venues: [venue, ...prev.venues],
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, venueId: venue.id } : u
      ),
      auditLog: appendAudit(
        prev,
        `Venue ${venue.name} submitted for approval`,
        currentUser.name
      ),
    }));
    pushToast('Venue submitted for admin review.', 'success', 'Submitted');
  };

  const handleUpdateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setDb((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status } : b
      ),
      auditLog: appendAudit(
        prev,
        `Booking ${bookingId} marked ${status}`,
        currentUser?.name || 'Owner'
      ),
    }));
    pushToast(`Booking marked as ${status}.`, 'success');
  };

  const handleToggleTableStatus = (venueId: string, tableId: string) => {
    const cycle: Record<TableStatus, TableStatus> = {
      available: 'booked',
      booked: 'offline',
      offline: 'available',
    };
    setDb((prev) => ({
      ...prev,
      venues: prev.venues.map((v) =>
        v.id !== venueId
          ? v
          : {
              ...v,
              tables: v.tables.map((t) =>
                t.id === tableId ? { ...t, status: cycle[t.status] } : t
              ),
            }
      ),
    }));
  };

  const handleMoveTable = (
    venueId: string,
    tableId: string,
    x: number,
    y: number
  ) => {
    setDb((prev) => ({
      ...prev,
      venues: prev.venues.map((v) =>
        v.id !== venueId
          ? v
          : {
              ...v,
              tables: v.tables.map((t) =>
                t.id === tableId ? { ...t, x, y } : t
              ),
            }
      ),
    }));
  };

  const handleAddTable = (
    venueId: string,
    data: { label: string; capacity: number; tier: TableTier; minSpend: number }
  ) => {
    setDb((prev) => ({
      ...prev,
      venues: prev.venues.map((v) => {
        if (v.id !== venueId) return v;
        const offset = (v.tables.length % 5) * 14;
        const nextTables = [
          ...v.tables,
          {
            id: uid('t'),
            ...data,
            status: 'available' as TableStatus,
            x: 22 + offset,
            y: 28 + Math.floor(v.tables.length / 5) * 20,
          },
        ];
        return { ...v, tables: nextTables, tableCount: nextTables.length };
      }),
      auditLog: appendAudit(
        prev,
        `Table ${data.label} added to floor plan`,
        currentUser?.name || 'Owner'
      ),
    }));
    pushToast(`Table ${data.label} added.`, 'success');
  };

  const handleAddPromo = (data: {
    code: string;
    venueId: string;
    discountType: 'percent' | 'fixed';
    value: number;
    minSpend: number;
  }) => {
    const cleanCode = data.code.trim().toUpperCase();
    if (!cleanCode) return;
    setDb((prev) => ({
      ...prev,
      promos: [
        {
          id: uid('pr'),
          code: cleanCode,
          venueId: data.venueId,
          discountType: data.discountType,
          value: data.value,
          minSpend: data.minSpend,
          active: true,
          uses: 0,
        },
        ...prev.promos,
      ],
      auditLog: appendAudit(
        prev,
        `Created promo code ${cleanCode}`,
        currentUser?.name || 'Owner'
      ),
    }));
    pushToast(`Promo code ${cleanCode} created.`, 'success');
  };

  const handleTogglePromo = (promoId: string) => {
    setDb((prev) => ({
      ...prev,
      promos: prev.promos.map((p) =>
        p.id === promoId ? { ...p, active: !p.active } : p
      ),
    }));
    pushToast('Promo code updated.', 'info');
  };

  const handleDeletePromo = (promoId: string) => {
    setDb((prev) => ({
      ...prev,
      promos: prev.promos.filter((p) => p.id !== promoId),
    }));
    pushToast('Promo code deleted.', 'info');
  };

  const handleAddMenuItem = (
    venueId: string,
    data: { section: string; name: string; price: number; description: string }
  ) => {
    setDb((prev) => ({
      ...prev,
      venues: prev.venues.map((v) =>
        v.id !== venueId
          ? v
          : { ...v, menus: [...v.menus, { id: uid('m'), ...data }] }
      ),
    }));
    pushToast(`Added ${data.name} to menu.`, 'success');
  };

  const handleRemoveMenuItem = (venueId: string, itemId: string) => {
    setDb((prev) => ({
      ...prev,
      venues: prev.venues.map((v) =>
        v.id !== venueId
          ? v
          : { ...v, menus: v.menus.filter((m) => m.id !== itemId) }
      ),
    }));
    pushToast('Menu item removed.', 'info');
  };

  const handleAddEntertainment = (
    venueId: string,
    data: {
      name: string;
      type: 'DJ' | 'Live Band' | 'Host';
      genre: string;
      day: string;
      time: string;
      featured: boolean;
    }
  ) => {
    setDb((prev) => ({
      ...prev,
      venues: prev.venues.map((v) =>
        v.id !== venueId
          ? v
          : {
              ...v,
              entertainment: [...v.entertainment, { id: uid('e'), ...data }],
            }
      ),
    }));
    pushToast(`${data.name} added to lineup.`, 'success');
  };

  const handleRemoveEntertainment = (venueId: string, itemId: string) => {
    setDb((prev) => ({
      ...prev,
      venues: prev.venues.map((v) =>
        v.id !== venueId
          ? v
          : {
              ...v,
              entertainment: v.entertainment.filter((e) => e.id !== itemId),
            }
      ),
    }));
    pushToast('Performer removed.', 'info');
  };

  const handleUpdateVenueSettings = (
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
  ) => {
    setDb((prev) => ({
      ...prev,
      venues: prev.venues.map((v) => (v.id === venueId ? { ...v, ...patch } : v)),
      auditLog: appendAudit(
        prev,
        `Updated settings for ${patch.name || 'venue'}`,
        currentUser?.name || 'Owner'
      ),
    }));
    pushToast('Venue settings saved.', 'success');
  };

  // Admin handlers
  const handleToggleUserStatus = (userId: string) => {
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
          : u
      ),
      auditLog: appendAudit(
        prev,
        `Toggled status for user ${userId}`,
        currentUser?.name || 'Admin'
      ),
    }));
    pushToast('User status updated.', 'success');
  };

  const handleSetVenueStatus = (venueId: string, status: VenueStatus) => {
    setDb((prev) => ({
      ...prev,
      venues: prev.venues.map((v) =>
        v.id === venueId ? { ...v, status } : v
      ),
      auditLog: appendAudit(
        prev,
        `Venue ${venueId} set to ${status}`,
        currentUser?.name || 'Admin'
      ),
    }));
    pushToast(`Venue status updated to ${status}.`, 'success');
  };

  const handleResolveModeration = (
    id: string,
    status: 'resolved' | 'dismissed'
  ) => {
    setDb((prev) => ({
      ...prev,
      moderation: prev.moderation.map((m) =>
        m.id === id ? { ...m, status } : m
      ),
      auditLog: appendAudit(
        prev,
        `Moderation item ${id} ${status}`,
        currentUser?.name || 'Admin'
      ),
    }));
    pushToast(`Flag marked ${status}.`, 'success');
  };

  const handleImportDb = (next: AppDatabase) => {
    const normalized = normalizeDb(next);
    setDb(normalized);
    pushToast('Backup restored successfully.', 'success', 'Imported');
  };

  const handleResetDb = () => {
    const fresh = normalizeDb(createSeedDB());
    setDb(fresh);
    setFavorites(['v_1', 'v_5']);
    setCart([]);
    pushToast('Demo dataset restored to defaults.', 'info', 'Reset complete');
  };

  // E-commerce / Shop handlers
  const handleAddToCart = (productId: string) => {
    const product = (db.products || []).find((p) => p.id === productId);
    if (!product) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId
            ? { ...i, qty: Math.min(product.stock, i.qty + 1) }
            : i
        );
      }
      return [...prev, { productId, qty: 1 }];
    });
    pushToast(`Added ${product.name} to bag.`, 'success');
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    const product = (db.products || []).find((p) => p.id === productId);
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.productId !== productId) return i;
          const maxStock = product ? product.stock : 99;
          return { ...i, qty: Math.min(maxStock, i.qty + delta) };
        })
        .filter((i) => i.qty > 0)
    );
  };

  const handleClearCart = () => {
    setCart([]);
    pushToast('Shopping bag cleared.', 'info');
  };

  const handlePlaceOrder = (input: {
    address: string;
    city: string;
    phone: string;
    instructions: string;
    deliverySpeed: DeliverySpeed;
    paymentMethod: PaymentMethod;
    promoCode?: string;
    promoDiscount: number;
    clubDiscount: number;
    pointsRedeemed: number;
    pointsDiscount: number;
    deliveryFee: number;
    vipCareEarned: number;
    idVerified21: boolean;
  }): StoreOrder | null => {
    if (!currentUser || cart.length === 0) return null;
    const products = db.products || [];
    const stores = db.stores || [];
    const items = cart
      .map((ci) => {
        const p = products.find((prod) => prod.id === ci.productId);
        if (!p) return null;
        const st = stores.find((s) => s.id === p.storeId);
        return {
          productId: p.id,
          name: p.name,
          storeName: st?.name || p.brand,
          category: p.category,
          price: p.price,
          qty: ci.qty,
        };
      })
      .filter(Boolean) as StoreOrder['items'];
    if (items.length === 0) return null;

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const total = Math.max(
      0,
      subtotal -
        input.clubDiscount -
        input.promoDiscount -
        input.pointsDiscount +
        input.deliveryFee
    );
    const order: StoreOrder = {
      id: `ord_${Math.floor(1000 + Math.random() * 9000)}`,
      customerId: currentUser.id,
      customerName: currentUser.name,
      phone: input.phone,
      items,
      subtotal,
      deliveryFee: input.deliveryFee,
      clubDiscount: input.clubDiscount,
      promoDiscount: input.promoDiscount,
      promoCode: input.promoCode,
      pointsRedeemed: input.pointsRedeemed,
      pointsDiscount: input.pointsDiscount,
      total,
      paymentMethod: input.paymentMethod,
      deliverySpeed: input.deliverySpeed,
      address: input.address,
      city: input.city,
      instructions: input.instructions || undefined,
      status: 'placed',
      vipCareEarned: input.vipCareEarned,
      idVerified21: input.idVerified21,
      createdAt: nowISO(),
    };

    const qtyMap = new Map(cart.map((c) => [c.productId, c.qty]));
    setDb((prev) => ({
      ...prev,
      orders: [order, ...(prev.orders || [])],
      products: (prev.products || []).map((p) => {
        const bought = qtyMap.get(p.id) || 0;
        return bought ? { ...p, stock: Math.max(0, p.stock - bought) } : p;
      }),
      promos: input.promoCode
        ? prev.promos.map((pr) =>
            pr.code.toUpperCase() === input.promoCode?.toUpperCase()
              ? { ...pr, uses: pr.uses + 1 }
              : pr
          )
        : prev.promos,
      users: prev.users.map((u) =>
        u.id !== currentUser.id
          ? u
          : {
              ...u,
              vipCarePoints: Math.max(
                0,
                getUserVipCarePoints(u) - input.pointsRedeemed + input.vipCareEarned
              ),
            }
      ),
      auditLog: appendAudit(
        prev,
        `Store order ${order.id} placed (${items.length} items · ${total} AED)`,
        currentUser.name
      ),
    }));
    setCart([]);
    pushToast(
      `Order ${order.id} confirmed · +${input.vipCareEarned} VIP Care pts`,
      'success',
      'Order placed'
    );
    return order;
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setDb((prev) => ({
      ...prev,
      orders: (prev.orders || []).map((o) =>
        o.id === orderId ? { ...o, status } : o
      ),
      auditLog: appendAudit(
        prev,
        `Order ${orderId} marked ${status.replace(/_/g, ' ')}`,
        currentUser?.name || 'Admin'
      ),
    }));
    pushToast(`Order ${orderId} updated to ${status.replace(/_/g, ' ')}.`, 'success');
  };

  const handleAddProduct = (data: {
    storeId: string;
    category: StoreCategory;
    name: string;
    brand: string;
    price: number;
    unit: string;
    stock: number;
    description: string;
    ageRestricted: boolean;
  }) => {
    setDb((prev) => ({
      ...prev,
      products: [{ id: uid('pr'), ...data }, ...(prev.products || [])],
      auditLog: appendAudit(
        prev,
        `Added product ${data.name} (${data.category})`,
        currentUser?.name || 'Admin'
      ),
    }));
    pushToast(`Added ${data.name} to store catalog.`, 'success');
  };

  const handleAddProvider = (data: {
    name: string;
    phone: string;
    specialty: ProviderSpecialty;
    city: string;
    hourlyRate: number;
    licenseId: string;
  }) => {
    const provider: ServiceProvider = {
      id: uid('sp'),
      ...data,
      rating: 5.0,
      completedJobs: 0,
      status: 'active',
      available: true,
    };
    setDb((prev) => ({
      ...prev,
      providers: [provider, ...(prev.providers || [])],
      auditLog: appendAudit(
        prev,
        `Added service provider ${data.name} (${data.specialty})`,
        currentUser?.name || 'Admin'
      ),
    }));
    pushToast(`Added service provider ${data.name}.`, 'success');
  };

  const handleToggleProviderStatus = (providerId: string) => {
    setDb((prev) => ({
      ...prev,
      providers: (prev.providers || []).map((p) =>
        p.id === providerId
          ? {
              ...p,
              status: p.status === 'active' ? 'suspended' : 'active',
              available: p.status !== 'active',
            }
          : p
      ),
      auditLog: appendAudit(
        prev,
        `Toggled status for service provider ${providerId}`,
        currentUser?.name || 'Admin'
      ),
    }));
    pushToast('Service provider status updated.', 'success');
  };

  const handleToggleProviderAvailability = (providerId: string) => {
    setDb((prev) => ({
      ...prev,
      providers: (prev.providers || []).map((p) =>
        p.id === providerId ? { ...p, available: !p.available } : p
      ),
    }));
    pushToast('Duty status updated.', 'info');
  };

  const handleAddAdmin = (data: {
    name: string;
    phone: string;
    dob: string;
    adminLevel: 'Super Admin' | 'Operations' | 'Compliance';
  }) => {
    const newAdmin: User = {
      id: uid('adm'),
      name: data.name,
      phone: data.phone,
      dob: data.dob,
      role: 'admin',
      adminLevel: data.adminLevel,
      ageVerified: true,
      status: 'active',
      venueId: null,
      loyaltyTier: 'Crown',
      loyaltyPoints: 0,
      clubTier: 'gold',
      clubBilling: 'annual',
      vipCarePoints: 500,
      clubMemberSince: nowISO(),
      createdAt: nowISO(),
    };
    setDb((prev) => ({
      ...prev,
      users: [...prev.users, newAdmin],
      auditLog: appendAudit(
        prev,
        `Granted ${data.adminLevel} access to ${data.name}`,
        currentUser?.name || 'Admin'
      ),
    }));
    pushToast(`${data.name} added as ${data.adminLevel}.`, 'success');
  };

  // Turn 5 Advisor, Reorder, Field Safety, Broadcasts & Disputes handlers
  const handleAddReview = (
    data: Omit<AdvisorReview, 'id' | 'helpfulCount' | 'createdAt' | 'verifiedBooking'>
  ) => {
    const review: AdvisorReview = {
      id: uid('rev'),
      ...data,
      verifiedBooking: Boolean(currentUser),
      helpfulCount: 0,
      createdAt: nowISO(),
    };
    setDb((prev) => ({
      ...prev,
      reviews: [review, ...(prev.reviews || SEED_REVIEWS)],
      venues: prev.venues.map((v) =>
        v.id !== data.venueId
          ? v
          : {
              ...v,
              reviews: v.reviews + 1,
              rating: Number(((v.rating * v.reviews + data.rating) / (v.reviews + 1)).toFixed(1)),
            }
      ),
      auditLog: appendAudit(
        prev,
        `Published Nightlife Advisor review for ${
          prev.venues.find((v) => v.id === data.venueId)?.name || data.venueId
        } (${data.rating}★)`,
        data.authorName
      ),
    }));
    pushToast('Your review is live on Nightlife Advisor.', 'success', 'Published');
  };

  const handleVoteHelpful = (reviewId: string) => {
    setDb((prev) => ({
      ...prev,
      reviews: (prev.reviews || SEED_REVIEWS).map((r) =>
        r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
      ),
    }));
    pushToast('Marked review as helpful.', 'info');
  };

  const handleReorder = (order: StoreOrder) => {
    setCart((prev) => {
      const next = [...prev];
      order.items.forEach((item) => {
        const idx = next.findIndex((c) => c.productId === item.productId);
        if (idx >= 0) next[idx] = { ...next[idx], qty: next[idx].qty + item.qty };
        else next.push({ productId: item.productId, qty: item.qty });
      });
      return next;
    });
    setCartOpen(true);
    pushToast(`Added items from ${order.id} to your bag.`, 'success');
  };

  const handleLogShiftEvent = (event: string, severity: 'normal' | 'sos') => {
    const entry = {
      id: uid('log'),
      providerName: currentUser?.name || 'Provider',
      event,
      severity,
      createdAt: nowISO(),
    };
    setDb((prev) => ({
      ...prev,
      providerLogs: [entry, ...(prev.providerLogs || [])],
      auditLog: appendAudit(
        prev,
        severity === 'sos' ? `SOS ALERT: ${event}` : `Field Log: ${event}`,
        entry.providerName
      ),
    }));
    pushToast(
      severity === 'sos'
        ? 'SOS alert dispatched to Admin Operations.'
        : 'Field check-in recorded.',
      severity === 'sos' ? 'error' : 'success',
      severity === 'sos' ? 'SOS Sent' : 'Logged'
    );
  };

  const handleCreateBroadcast = (data: {
    title: string;
    message: string;
    severity: BroadcastAlert['severity'];
  }) => {
    const alert: BroadcastAlert = {
      id: uid('brd'),
      ...data,
      active: true,
      createdAt: nowISO(),
    };
    setDb((prev) => ({
      ...prev,
      broadcastAlerts: [alert, ...(prev.broadcastAlerts || [])],
      auditLog: appendAudit(
        prev,
        `Broadcast banner published: ${data.title}`,
        currentUser?.name || 'Admin'
      ),
    }));
    setDismissedAlertId(null);
    pushToast('Broadcast banner published live.', 'success');
  };

  const handleToggleBroadcast = (id: string) => {
    setDb((prev) => ({
      ...prev,
      broadcastAlerts: (prev.broadcastAlerts || []).map((a) =>
        a.id === id ? { ...a, active: !a.active } : a
      ),
    }));
    pushToast('Broadcast alert updated.', 'info');
  };

  const handleResolveDispute = (id: string, status: 'refunded' | 'resolved') => {
    setDb((prev) => ({
      ...prev,
      disputes: (prev.disputes || []).map((d) =>
        d.id === id ? { ...d, status } : d
      ),
      auditLog: appendAudit(
        prev,
        `Dispute ${id} marked ${status}`,
        currentUser?.name || 'Admin'
      ),
    }));
    pushToast(`Ticket marked ${status}.`, 'success');
  };

  // Active venue for detail, pass, or split modal
  const detailVenue =
    route.name === 'venue'
      ? db.venues.find((v) => v.id === route.venueId) || db.venues[0]
      : null;

  const passVenue = activePass
    ? db.venues.find((v) => v.id === activePass.venueId) || null
    : null;

  const splitVenue = activeSplit
    ? db.venues.find((v) => v.id === activeSplit.venueId) || null
    : null;

  const isDashboardView =
    route.name === 'dashboard' || route.name === 'owner' || route.name === 'admin';

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const currentProvider = currentUser
    ? (db.providers || []).find(
        (p) => p.phone === currentUser.phone || p.name === currentUser.name
      )
    : undefined;

  const activeBroadcast = (db.broadcastAlerts || []).find(
    (a) => a.active && a.id !== dismissedAlertId
  );

  return (
    <APIProvider
      apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}
      language={lang}
      region="AE"
    >
      <div className="nl-arabian-canvas flex min-h-screen flex-col bg-[#F7F5FA] text-[#171024] transition-colors dark:bg-[#08040E] dark:text-[#F4EFFA]">
        {gmpQuotaExceeded && (
          <div className="sticky top-0 z-50 border-b border-amber-400 bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-950">
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noreferrer"
              className="font-bold underline"
            >
              https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors
            </a>{' '}
            for instructions to update your account.
          </div>
        )}

        {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}

        <TopBar
          route={route}
          user={currentUser}
          theme={theme}
          lang={lang}
          currency={currency}
          onChangeCurrency={setCurrency}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          onToggleTheme={toggleTheme}
          onToggleLang={toggleLang}
          onNavigate={navigate}
        />

        {activeBroadcast && (
          <div
            className={`flex items-center justify-between gap-4 border-b px-4 py-2 text-xs sm:px-6 ${
              activeBroadcast.severity === 'urgent'
                ? 'border-rose-500/40 bg-rose-600 text-white'
                : activeBroadcast.severity === 'gold'
                  ? 'border-[#C79338]/40 bg-[#C79338]/15 text-[#6D470F] dark:text-[#F5DC9F]'
                  : 'border-slate-300 bg-slate-100 text-slate-800 dark:border-amber-200/15 dark:bg-[#140B21] dark:text-[#E5D9F2]'
            }`}
          >
            <p className="mx-auto text-center">
              <strong className="font-bold">{activeBroadcast.title}:</strong> {activeBroadcast.message}
            </p>
            <button
              type="button"
              onClick={() => setDismissedAlertId(activeBroadcast.id)}
              className="shrink-0 font-bold opacity-80 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        <main className="flex-1">
          {route.name === 'landing' && (
            <LandingView
              venues={db.venues}
              lang={lang}
              currency={currency}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onOpenConcierge={() => setConciergeOpen(true)}
              onNavigate={navigate}
            />
          )}

          {route.name === 'discover' && (
            <DiscoverView
              key={`${route.type || 'All'}-${route.city || 'All'}-${route.layout || 'grid'}`}
              venues={db.venues}
              stores={db.stores || SEED_STORES}
              currency={currency}
              lang={lang}
              initialType={route.type}
              initialCity={route.city}
              initialLayout={route.layout}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onOpenConcierge={() => setConciergeOpen(true)}
              onNavigate={navigate}
            />
          )}

        {route.name === 'venue' && detailVenue && (
          <VenueDetailView
            key={`${detailVenue.id}-${route.preselectTableId || ''}`}
            venue={detailVenue}
            lang={lang}
            promos={db.promos}
            user={currentUser}
            preselectTableId={route.preselectTableId}
            isFavorite={favorites.includes(detailVenue.id)}
            onToggleFavorite={toggleFavorite}
            onCreateBooking={handleCreateBooking}
            onJoinWaitlist={handleJoinWaitlist}
            onShowPass={setActivePass}
            guestbookEntries={db.guestbookEntries || SEED_GUESTBOOK_ENTRIES}
            onAddGuestbookEntry={handleAddGuestbookEntry}
            onDeleteGuestbookEntry={handleDeleteGuestbookEntry}
            onNavigate={navigate}
          />
        )}

        {route.name === 'advisor' && (
          <AdvisorView
            venues={db.venues}
            reviews={db.reviews || SEED_REVIEWS}
            user={currentUser}
            currency={currency}
            lang={lang}
            onAddReview={handleAddReview}
            onVoteHelpful={handleVoteHelpful}
            onNavigate={navigate}
          />
        )}

        {route.name === 'djs' && (
          <DjsView venues={db.venues} onNavigate={navigate} />
        )}

        {route.name === 'club' && (
          <ClubView
            user={currentUser}
            lang={lang}
            rewardClaims={db.rewardClaims || []}
            onSelectTier={handleSelectClubTier}
            onClaimReward={handleClaimReward}
            onNavigate={navigate}
          />
        )}

        {route.name === 'shop' && (
          <ShopView
            stores={db.stores || SEED_STORES}
            products={db.products || SEED_PRODUCTS}
            cart={cart}
            currency={currency}
            lang={lang}
            initialCategory={route.category}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onOpenCart={() => setCartOpen(true)}
          />
        )}

        {route.name === 'concierge' && (
          <ConciergeLogisticsView
            initialTab={route.tab}
            lang={lang}
            currency={currency}
            user={currentUser}
            venues={db.venues}
            orders={db.logisticsOrders || SEED_LOGISTICS_ORDERS}
            onCreateOrder={handleCreateLogisticsOrder}
            onUpdateStatus={handleUpdateLogisticsStatus}
            onNavigate={navigate}
          />
        )}

        {route.name === 'checkout' && (
          <CheckoutView
            cart={cart}
            products={db.products || SEED_PRODUCTS}
            stores={db.stores || SEED_STORES}
            promos={db.promos}
            user={currentUser}
            lang={lang}
            currency={currency}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={navigate}
          />
        )}

        {route.name === 'login' && (
          <AuthView
            users={db.users}
            defaultDob={ageVerifiedDob || '1998-05-15'}
            onSignInUser={handleSignInUser}
            onCreateUser={handleCreateUser}
            onToast={pushToast}
          />
        )}

        {route.name === 'dashboard' &&
          (currentUser ? (
            currentUser.role === 'provider' ? (
              <ProviderDashboard
                user={currentUser}
                provider={currentProvider}
                bookings={db.bookings}
                venues={db.venues}
                orders={db.orders || []}
                providerLogs={db.providerLogs || []}
                currency={currency}
                onToggleAvailability={handleToggleProviderAvailability}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onLogShiftEvent={handleLogShiftEvent}
                onLogout={handleLogout}
              />
            ) : (
              <GuestDashboard
                user={currentUser}
                venues={db.venues}
                bookings={db.bookings}
                waitlist={db.waitlist}
                orders={db.orders || []}
                currency={currency}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                onShowPass={setActivePass}
                onOpenSplit={setActiveSplit}
                onCancelBooking={handleCancelBooking}
                onRemoveWaitlist={handleRemoveWaitlist}
                onTrackOrder={setTrackingOrder}
                onReorder={handleReorder}
                onSelectClubTier={handleSelectClubTier}
                onVerifyAge={handleVerifyAge}
                onLogout={handleLogout}
                onNavigate={navigate}
              />
            )
          ) : (
            <AuthView
              users={db.users}
              defaultDob={ageVerifiedDob || '1998-05-15'}
              onSignInUser={handleSignInUser}
              onCreateUser={handleCreateUser}
              onToast={pushToast}
            />
          ))}

        {route.name === 'owner' &&
          (currentUser ? (
            <OwnerDashboard
              user={currentUser}
              venues={db.venues}
              users={db.users}
              bookings={db.bookings}
              waitlist={db.waitlist}
              promos={db.promos}
              onRegisterVenue={handleRegisterVenue}
              onUpdateBookingStatus={handleUpdateBookingStatus}
              onToggleTableStatus={handleToggleTableStatus}
              onMoveTable={handleMoveTable}
              onAddTable={handleAddTable}
              onAddMenuItem={handleAddMenuItem}
              onRemoveMenuItem={handleRemoveMenuItem}
              onAddEntertainment={handleAddEntertainment}
              onRemoveEntertainment={handleRemoveEntertainment}
              onAddPromo={handleAddPromo}
              onTogglePromo={handleTogglePromo}
              onDeletePromo={handleDeletePromo}
              onOfferWaitlist={handleOfferWaitlist}
              onRemoveWaitlist={handleRemoveWaitlist}
              onUpdateVenueSettings={handleUpdateVenueSettings}
              onLogout={handleLogout}
            />
          ) : (
            <AuthView
              users={db.users}
              defaultDob={ageVerifiedDob || '1998-05-15'}
              onSignInUser={handleSignInUser}
              onCreateUser={handleCreateUser}
              onToast={pushToast}
            />
          ))}

        {route.name === 'admin' &&
          (currentUser ? (
            <AdminDashboard
              user={currentUser}
              db={db}
              initialTab={route.tab}
              onToggleUserStatus={handleToggleUserStatus}
              onSetVenueStatus={handleSetVenueStatus}
              onResolveModeration={handleResolveModeration}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onAddProduct={handleAddProduct}
              onAddProvider={handleAddProvider}
              onToggleProviderStatus={handleToggleProviderStatus}
              onAddAdmin={handleAddAdmin}
              onCreateBroadcast={handleCreateBroadcast}
              onToggleBroadcast={handleToggleBroadcast}
              onResolveDispute={handleResolveDispute}
              onImportDb={handleImportDb}
              onResetDb={handleResetDb}
              onLogout={handleLogout}
            />
          ) : (
            <AuthView
              users={db.users}
              defaultDob={ageVerifiedDob || '1998-05-15'}
              onSignInUser={handleSignInUser}
              onCreateUser={handleCreateUser}
              onToast={pushToast}
            />
          ))}
      </main>

      {!isDashboardView && (
        <SiteFooter
          lang={lang}
          currency={currency}
          onChangeCurrency={setCurrency}
          onNavigate={navigate}
        />
      )}

      <MobileBottomNav
        route={route}
        user={currentUser}
        lang={lang}
        onNavigate={navigate}
      />

      <ConciergeModal
        open={conciergeOpen}
        onClose={() => setConciergeOpen(false)}
        venues={db.venues}
        onNavigate={navigate}
      />

      <GroupSplitModal
        booking={activeSplit}
        venue={splitVenue}
        onClose={() => setActiveSplit(null)}
        onUpdateRsvps={handleUpdateBookingRsvps}
        onCopySuccess={() =>
          pushToast('Group invite link copied.', 'success', 'Link copied')
        }
      />

      <QrPassModal
        booking={activePass}
        venue={passVenue}
        onClose={() => setActivePass(null)}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        products={db.products || SEED_PRODUCTS}
        stores={db.stores || SEED_STORES}
        user={currentUser}
        lang={lang}
        currency={currency}
        onUpdateQty={handleUpdateCartQty}
        onClearCart={handleClearCart}
        onNavigate={navigate}
      />

      {currentUser?.role === 'admin' && (
        <AdminBagDrawer db={db} onNavigate={navigate} />
      )}

      <AgeGateModal
        open={!showSplash && !ageVerifiedDob}
        lang={lang}
        onConfirm={handleConfirmAgeGate}
      />

      <OrderTrackingModal
        order={trackingOrder}
        currency={currency}
        onClose={() => setTrackingOrder(null)}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) =>
          setToasts((prev) => prev.filter((t) => t.id !== id))
        }
      />
      </div>
    </APIProvider>
  );
}
