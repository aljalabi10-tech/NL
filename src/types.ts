export type UserRole = 'guest' | 'owner' | 'provider' | 'admin';
export type UserStatus = 'active' | 'suspended';
export type VenueStatus = 'live' | 'pending' | 'rejected' | 'suspended';
export type VenueType = 'Nightclub' | 'Lounge' | 'Bar' | 'Sports';
export type TableStatus = 'available' | 'booked' | 'offline';
export type TableTier = 'Bar' | 'Premium' | 'VIP';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
export type PaymentMethod = 'card' | 'apple_pay' | 'google_pay' | 'pay_later';
export type PaymentStatus = 'succeeded' | 'failed' | 'refunded';
export type ThemeMode = 'dark' | 'light';
export type Language = 'en' | 'ar';
export type RsvpStatus = 'going' | 'paid' | 'pending' | 'declined';
export type ClubTier = 'brass' | 'silver' | 'gold';
export type ClubBilling = 'monthly' | 'annual';
export type StoreCategory = 'cigar' | 'tobacco' | 'local';
export type OrderStatus = 'placed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
export type DeliverySpeed = 'express' | 'scheduled' | 'venue_table';
export type ProviderSpecialty = 'Escort Guard' | 'VIP Chauffeur' | 'Delivery Courier' | 'Cigar Sommelier' | 'Event Host';

export type AppRoute =
  | { name: 'landing' }
  | { name: 'discover'; type?: VenueType | 'All'; city?: string; layout?: 'grid' | 'list' | 'compact' | 'map' }
  | { name: 'venue'; venueId: string; preselectTableId?: string }
  | { name: 'advisor' }
  | { name: 'djs' }
  | { name: 'club' }
  | { name: 'shop'; category?: StoreCategory | 'all' }
  | { name: 'concierge'; tab?: LogisticsCategory }
  | { name: 'checkout' }
  | { name: 'login' }
  | { name: 'dashboard' }
  | { name: 'owner' }
  | { name: 'admin'; tab?: string };

export interface CountryOption {
  code: string;
  name: string;
  flag: string;
  currency: string;
}

export interface User {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  dob?: string;
  ageVerified: boolean;
  status: UserStatus;
  venueId?: string | null;
  loyaltyTier?: string;
  loyaltyPoints?: number;
  clubTier?: ClubTier;
  clubBilling?: ClubBilling;
  vipCarePoints?: number;
  clubMemberSince?: string;
  adminLevel?: 'Super Admin' | 'Operations' | 'Compliance';
  createdAt: string;
}

export interface TableItem {
  id: string;
  label: string;
  capacity: number;
  tier: TableTier;
  minSpend: number;
  status: TableStatus;
  /** Percentage coordinates (8..92) on the visual floor-plan canvas */
  x?: number;
  y?: number;
}

export interface MenuItem {
  id: string;
  section: string;
  name: string;
  price: number;
  description: string;
}

export interface PreorderItem {
  menuItemId: string;
  name: string;
  price: number;
  qty: number;
}

export interface EntertainmentItem {
  id: string;
  name: string;
  type: 'DJ' | 'Live Band' | 'Host';
  genre: string;
  day: string;
  time: string;
  featured: boolean;
}

export interface Venue {
  id: string;
  ownerId: string | null;
  name: string;
  type: VenueType;
  city: string;
  area: string;
  status: VenueStatus;
  cover: number;
  minSpend: number;
  rating: number;
  reviews: number;
  description: string;
  capacity: number;
  tableCount: number;
  hours: string;
  dressCode: string;
  themeVariant: 'plum' | 'emerald' | 'amber' | 'indigo';
  /** Relative map coordinates (0..100) within city view */
  mapX: number;
  mapY: number;
  tables: TableItem[];
  menus: MenuItem[];
  entertainment: EntertainmentItem[];
}

export interface RsvpGuest {
  id: string;
  name: string;
  status: RsvpStatus;
  shareAmount: number;
}

export type SparklerStyle =
  | 'gold_fountain'
  | 'rose_champagne'
  | 'emerald_oasis'
  | 'royal_violet';

export type SparklerIntensity = 'elegant' | 'showstopper' | 'legendary';

export interface SparklerConfig {
  enabled: boolean;
  message: string;
  style: SparklerStyle;
  intensity: SparklerIntensity;
  bottleCount: number;
}

export interface Booking {
  id: string;
  guestId: string;
  venueId: string;
  tableId: string | null;
  tableLabel: string;
  partySize: number;
  date: string;
  status: BookingStatus;
  total: number;
  deposit: number;
  discount?: number;
  clubDiscount?: number;
  pointsRedeemed?: number;
  pointsDiscount?: number;
  vipCareEarned?: number;
  promoCode?: string;
  celebrationAddon?: boolean;
  escortGuardAddon?: boolean;
  vipCareAddon?: boolean;
  sparklerConfig?: SparklerConfig;
  preorder?: PreorderItem[];
  rsvps?: RsvpGuest[];
  notes?: string;
  createdAt: string;
}

export interface WaitlistEntry {
  id: string;
  venueId: string;
  tableId: string;
  tableLabel: string;
  guestId: string;
  guestName: string;
  phone: string;
  partySize: number;
  preferredTime: string;
  status: 'waiting' | 'offered' | 'removed';
  createdAt: string;
}

export interface PromoCode {
  id: string;
  code: string;
  venueId: string | 'all';
  discountType: 'percent' | 'fixed';
  value: number;
  minSpend: number;
  active: boolean;
  uses: number;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  createdAt: string;
}

export interface ModerationItem {
  id: string;
  type: 'photo' | 'review' | 'listing';
  content: string;
  reporterId: string;
  targetVenueId: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
}

export interface RewardClaim {
  id: string;
  userId: string;
  rewardId: string;
  rewardTitle: string;
  pointsCost: number;
  voucherCode: string;
  createdAt: string;
}

export interface Store {
  id: string;
  name: string;
  category: StoreCategory;
  city: string;
  area: string;
  description: string;
  rating: number;
  etaMinutes: string;
  deliveryFee: number;
  themeVariant: 'amber' | 'plum' | 'emerald' | 'indigo';
}

export interface StoreProduct {
  id: string;
  storeId: string;
  category: StoreCategory;
  name: string;
  brand: string;
  price: number;
  unit: string;
  stock: number;
  description: string;
  badge?: string;
  ageRestricted: boolean;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  storeName: string;
  category: StoreCategory;
  price: number;
  qty: number;
}

export interface StoreOrder {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  clubDiscount: number;
  promoDiscount: number;
  pointsRedeemed: number;
  pointsDiscount: number;
  promoCode?: string;
  total: number;
  paymentMethod: PaymentMethod;
  deliverySpeed: DeliverySpeed;
  address: string;
  city: string;
  instructions?: string;
  status: OrderStatus;
  vipCareEarned: number;
  idVerified21: boolean;
  createdAt: string;
}

export interface ServiceProvider {
  id: string;
  userId?: string;
  name: string;
  phone: string;
  specialty: ProviderSpecialty;
  city: string;
  hourlyRate: number;
  rating: number;
  completedJobs: number;
  status: 'active' | 'pending' | 'suspended';
  available: boolean;
  licenseId: string;
}

export interface BroadcastAlert {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'gold' | 'urgent';
  createdAt: string;
  active: boolean;
}

export interface DisputeTicket {
  id: string;
  referenceId: string;
  customerName: string;
  reason: string;
  amount: number;
  status: 'open' | 'refunded' | 'resolved';
  createdAt: string;
}

export interface ProviderShiftLog {
  id: string;
  providerName: string;
  event: string;
  severity: 'normal' | 'sos';
  createdAt: string;
}

export type LogisticsCategory =
  | 'car_rental'
  | 'pickup_dropoff'
  | 'escort_guard'
  | 'delivery';

export type LogisticsStatus =
  | 'requested'
  | 'confirmed'
  | 'dispatched'
  | 'en_route'
  | 'completed'
  | 'cancelled';

export interface LuxuryCarItem {
  id: string;
  name: string;
  brand: string;
  category: 'Chauffeur Limo' | 'Supercar' | 'Armored SUV' | 'Grand Tourer';
  city: string;
  seats: number;
  luggage: number;
  hourlyRate: number;
  dailyRate: number;
  chauffeurIncluded: boolean;
  features: string[];
  accentTag: string;
}

export interface SecurityPackageItem {
  id: string;
  title: string;
  tier: 'Executive' | 'Armored Team' | 'Diplomatic' | 'Host Escort';
  hourlyRate: number;
  minHours: number;
  agentsIncluded: number;
  licenseBadge: string;
  languages: string[];
  summary: string;
}

export interface LogisticsOrder {
  id: string;
  customerId: string;
  customerName: string;
  phone: string;
  category: LogisticsCategory;
  title: string;
  subtitle: string;
  city: string;
  pickupLocation: string;
  dropoffLocation?: string;
  scheduledFor: string;
  durationLabel: string;
  partyOrCount: number;
  extras: string[];
  total: number;
  paymentMethod: PaymentMethod;
  status: LogisticsStatus;
  assignedUnit: string;
  notes?: string;
  createdAt: string;
}

export type GuestbookStampId =
  | 'gold_crown'
  | 'arabian_crescent'
  | 'velvet_rose'
  | 'vip_diamond'
  | 'midnight_flame'
  | 'oud_crest';

export interface GuestbookEntry {
  id: string;
  venueId: string;
  authorId: string;
  authorName: string;
  verifiedTier?: ClubTier;
  tableLabel?: string;
  publicTitle: string;
  publicNote?: string;
  stampId: GuestbookStampId;
  signatureDataUrl: string;
  inkColor: string;
  isEncrypted: boolean;
  encryptedPayload?: {
    cipherTextB64: string;
    ivB64: string;
    saltB64: string;
    algorithm: 'AES-GCM-256';
  };
  sealFingerprint: string;
  createdAt: string;
}

export interface AppDatabase {
  users: User[];
  venues: Venue[];
  bookings: Booking[];
  waitlist: WaitlistEntry[];
  promos: PromoCode[];
  payments: Payment[];
  moderation: ModerationItem[];
  rewardClaims?: RewardClaim[];
  stores?: Store[];
  products?: StoreProduct[];
  orders?: StoreOrder[];
  providers?: ServiceProvider[];
  logisticsOrders?: LogisticsOrder[];
  guestbookEntries?: GuestbookEntry[];
  reviews?: import('./data/reviews').AdvisorReview[];
  broadcastAlerts?: BroadcastAlert[];
  disputes?: DisputeTicket[];
  providerLogs?: ProviderShiftLog[];
  auditLog: AuditEvent[];
}

export interface Session {
  userId: string;
  phone: string;
  role: UserRole;
}

export interface ToastMessage {
  id: string;
  title?: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
