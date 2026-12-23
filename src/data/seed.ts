import type { AppDatabase, Booking, CountryOption, Venue } from '../types';

export const DB_KEY = 'nightlife_db_v3';
export const SESSION_KEY = 'nightlife_session_v3';
export const FAVORITES_KEY = 'nightlife_favorites_v3';
export const THEME_KEY = 'nightlife_theme';
export const LANG_KEY = 'nightlife_lang';

export const COUNTRIES: CountryOption[] = [
  { code: '+971', name: 'UAE', flag: 'AE', currency: 'AED' },
  { code: '+966', name: 'Saudi Arabia', flag: 'SA', currency: 'SAR' },
  { code: '+974', name: 'Qatar', flag: 'QA', currency: 'QAR' },
  { code: '+973', name: 'Bahrain', flag: 'BH', currency: 'BHD' },
  { code: '+965', name: 'Kuwait', flag: 'KW', currency: 'KWD' },
  { code: '+968', name: 'Oman', flag: 'OM', currency: 'OMR' },
  { code: '+20', name: 'Egypt', flag: 'EG', currency: 'EGP' },
  { code: '+962', name: 'Jordan', flag: 'JO', currency: 'JOD' },
  { code: '+961', name: 'Lebanon', flag: 'LB', currency: 'LBP' },
  { code: '+90', name: 'Turkey', flag: 'TR', currency: 'TRY' },
  { code: '+44', name: 'United Kingdom', flag: 'GB', currency: 'GBP' },
  { code: '+33', name: 'France', flag: 'FR', currency: 'EUR' },
  { code: '+34', name: 'Spain', flag: 'ES', currency: 'EUR' },
  { code: '+39', name: 'Italy', flag: 'IT', currency: 'EUR' },
  { code: '+49', name: 'Germany', flag: 'DE', currency: 'EUR' },
  { code: '+41', name: 'Switzerland', flag: 'CH', currency: 'CHF' },
  { code: '+31', name: 'Netherlands', flag: 'NL', currency: 'EUR' },
  { code: '+46', name: 'Sweden', flag: 'SE', currency: 'SEK' },
  { code: '+1', name: 'United States', flag: 'US', currency: 'USD' },
  { code: '+1-CA', name: 'Canada', flag: 'CA', currency: 'CAD' },
  { code: '+52', name: 'Mexico', flag: 'MX', currency: 'MXN' },
  { code: '+55', name: 'Brazil', flag: 'BR', currency: 'BRL' },
  { code: '+81', name: 'Japan', flag: 'JP', currency: 'JPY' },
  { code: '+65', name: 'Singapore', flag: 'SG', currency: 'SGD' },
  { code: '+82', name: 'South Korea', flag: 'KR', currency: 'KRW' },
  { code: '+86', name: 'China', flag: 'CN', currency: 'CNY' },
  { code: '+852', name: 'Hong Kong', flag: 'HK', currency: 'HKD' },
  { code: '+91', name: 'India', flag: 'IN', currency: 'INR' },
  { code: '+66', name: 'Thailand', flag: 'TH', currency: 'THB' },
  { code: '+60', name: 'Malaysia', flag: 'MY', currency: 'MYR' },
  { code: '+61', name: 'Australia', flag: 'AU', currency: 'AUD' },
  { code: '+64', name: 'New Zealand', flag: 'NZ', currency: 'NZD' },
  { code: '+27', name: 'South Africa', flag: 'ZA', currency: 'ZAR' },
  { code: '+212', name: 'Morocco', flag: 'MA', currency: 'MAD' },
];

export const CITIES = [
  'All Cities',
  'Dubai',
  'Abu Dhabi',
  'Doha',
  'Riyadh',
  'London',
  'Paris',
  'Ibiza',
  'New York',
  'Miami',
  'Tokyo',
] as const;

export const uid = (prefix = 'id') =>
  `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

export const nowISO = () => new Date().toISOString();

export const fmtMoney = (n: number) => `AED ${Math.round(Number(n) || 0).toLocaleString()}`;

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

export const maskPhone = (phone: string) => {
  if (!phone) return '';
  const m = phone.match(/^(\+\d{1,3})(\d{2})(\d+)(\d{3})$/);
  return m ? `${m[1]} ${m[2]} XXX ${m[4]}` : phone;
};

export const initials = (name: string) =>
  (name || '?')
    .split(' ')
    .filter(Boolean)
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export function downloadBookingsCsv(
  bookings: Booking[],
  venues: Venue[],
  users: AppDatabase['users'],
  filename = 'nightlife-revenue-report.csv'
) {
  const header = [
    'Booking ID',
    'Venue',
    'Guest',
    'Table',
    'Date',
    'Party Size',
    'Promo Code',
    'Discount (AED)',
    'Total (AED)',
    'Deposit (AED)',
    'Status',
  ];
  const rows = bookings.map((b) => {
    const venue = venues.find((v) => v.id === b.venueId)?.name || b.venueId;
    const guest = users.find((u) => u.id === b.guestId)?.name || 'Guest';
    return [
      b.id,
      venue,
      guest,
      b.tableLabel,
      fmtDateTime(b.date),
      String(b.partySize),
      b.promoCode || '',
      String(b.discount || 0),
      String(b.total),
      String(b.deposit),
      b.status,
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });

  const csv = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function createSeedDB(): AppDatabase {
  const users: AppDatabase['users'] = [
    {
      id: 'u_admin',
      phone: '+971500000000',
      name: 'Platform Admin',
      role: 'admin',
      ageVerified: true,
      status: 'active',
      createdAt: '2025-01-15T10:00:00Z',
    },
    {
      id: 'u_owner',
      phone: '+971501111111',
      name: 'Rashid Al Maktoum',
      role: 'owner',
      ageVerified: true,
      status: 'active',
      venueId: 'v_1',
      createdAt: '2025-02-20T10:00:00Z',
    },
    {
      id: 'u_guest',
      phone: '+971502222222',
      name: 'Sarah K.',
      role: 'guest',
      ageVerified: true,
      status: 'active',
      loyaltyTier: 'Crown',
      loyaltyPoints: 240,
      clubTier: 'gold',
      clubBilling: 'annual',
      vipCarePoints: 480,
      clubMemberSince: '2025-03-10T10:00:00Z',
      createdAt: '2025-03-10T10:00:00Z',
    },
    {
      id: 'u_guest2',
      phone: '+971503333333',
      name: 'Ahmed Al Farsi',
      role: 'guest',
      ageVerified: true,
      status: 'active',
      loyaltyTier: 'Luxury',
      loyaltyPoints: 85,
      clubTier: 'silver',
      clubBilling: 'monthly',
      vipCarePoints: 210,
      clubMemberSince: '2025-04-12T10:00:00Z',
      createdAt: '2025-04-12T10:00:00Z',
    },
    {
      id: 'u_guest3',
      phone: '+971504444444',
      name: 'Maya Hassan',
      role: 'guest',
      ageVerified: false,
      status: 'active',
      loyaltyTier: 'Friend',
      loyaltyPoints: 10,
      clubTier: 'brass',
      clubBilling: 'monthly',
      vipCarePoints: 60,
      clubMemberSince: '2025-05-01T10:00:00Z',
      createdAt: '2025-05-01T10:00:00Z',
    },
  ];

  const venues: AppDatabase['venues'] = [
    {
      id: 'v_1',
      ownerId: 'u_owner',
      name: 'Velvet Lounge',
      type: 'Lounge',
      city: 'Dubai',
      area: 'DIFC',
      status: 'live',
      cover: 150,
      minSpend: 1500,
      rating: 4.9,
      reviews: 284,
      description:
        'An intimate rooftop cocktail lounge pairing a rotating resident DJ lineup with unobstructed views of the Dubai skyline.',
      capacity: 180,
      tableCount: 8,
      hours: '6:00 PM – 3:00 AM',
      dressCode: 'Smart Elegant',
      themeVariant: 'plum',
      mapX: 64,
      mapY: 42,
      tables: [
        { id: 't_1_1', label: 'B1', capacity: 2, tier: 'Bar', minSpend: 150, status: 'available', x: 18, y: 78 },
        { id: 't_1_2', label: 'B2', capacity: 2, tier: 'Bar', minSpend: 150, status: 'available', x: 38, y: 78 },
        { id: 't_1_3', label: 'T3', capacity: 4, tier: 'Premium', minSpend: 1500, status: 'booked', x: 24, y: 48 },
        { id: 't_1_4', label: 'T4', capacity: 4, tier: 'Premium', minSpend: 1500, status: 'available', x: 50, y: 48 },
        { id: 't_1_5', label: 'T5', capacity: 6, tier: 'Premium', minSpend: 2200, status: 'available', x: 76, y: 48 },
        { id: 't_1_6', label: 'V6', capacity: 6, tier: 'VIP', minSpend: 3500, status: 'booked', x: 28, y: 24 },
        { id: 't_1_7', label: 'V7', capacity: 8, tier: 'VIP', minSpend: 5000, status: 'available', x: 72, y: 24 },
        { id: 't_1_8', label: 'B8', capacity: 2, tier: 'Bar', minSpend: 150, status: 'offline', x: 76, y: 78 },
      ],
      menus: [
        { id: 'm_1_1', section: 'Signature Cocktails', name: 'Velvet Noir', price: 75, description: 'Bourbon, blackberry reduction, gold leaf' },
        { id: 'm_1_2', section: 'Signature Cocktails', name: 'Dubai Sunset', price: 65, description: 'Aperol, passionfruit, dry prosecco' },
        { id: 'm_1_3', section: 'Signature Cocktails', name: 'Saffron Highball', price: 70, description: 'Botanical gin, cardamom, citrus tonic' },
        { id: 'm_1_4', section: 'Champagne & Bottles', name: 'Dom Pérignon 2013', price: 3500, description: 'Chilled bottle service with mixers' },
        { id: 'm_1_5', section: 'Champagne & Bottles', name: 'Clase Azul Reposado', price: 4200, description: 'Hand-painted decanter, table ritual' },
        { id: 'm_1_6', section: 'Small Plates', name: 'Wagyu Sliders', price: 120, description: 'Truffle aioli, toasted brioche' },
        { id: 'm_1_7', section: 'Small Plates', name: 'Crispy Spicy Tuna', price: 95, description: 'Aged soy, pickled chili, sesame rice' },
      ],
      entertainment: [
        { id: 'e_1_1', name: 'DJ Octavation', type: 'DJ', genre: 'Afro House', day: 'Friday', time: '10 PM – 2 AM', featured: true },
        { id: 'e_1_2', name: 'DJ Evens', type: 'DJ', genre: 'Hip-Hop', day: 'Saturday', time: '11 PM – 3 AM', featured: true },
        { id: 'e_1_3', name: 'Nadia Sol', type: 'Live Band', genre: 'Acoustic Soul', day: 'Thursday', time: '8 PM – 11 PM', featured: false },
      ],
    },
    {
      id: 'v_2',
      ownerId: null,
      name: 'Octave Club',
      type: 'Nightclub',
      city: 'Dubai',
      area: 'Business Bay',
      status: 'live',
      cover: 200,
      minSpend: 2000,
      rating: 4.8,
      reviews: 512,
      description:
        'A high-energy main room built around custom line-array acoustics, theatrical lighting, and late-night Saturday residencies.',
      capacity: 420,
      tableCount: 6,
      hours: '10:00 PM – 4:00 AM',
      dressCode: 'Upscale Nightlife',
      themeVariant: 'indigo',
      mapX: 54,
      mapY: 56,
      tables: [
        { id: 't_2_1', label: 'B1', capacity: 2, tier: 'Bar', minSpend: 200, status: 'available', x: 50, y: 80 },
        { id: 't_2_2', label: 'M2', capacity: 4, tier: 'Premium', minSpend: 2000, status: 'available', x: 26, y: 54 },
        { id: 't_2_3', label: 'M3', capacity: 6, tier: 'Premium', minSpend: 2800, status: 'booked', x: 74, y: 54 },
        { id: 't_2_4', label: 'V1', capacity: 8, tier: 'VIP', minSpend: 5500, status: 'available', x: 24, y: 26 },
        { id: 't_2_5', label: 'V2', capacity: 10, tier: 'VIP', minSpend: 7500, status: 'available', x: 50, y: 22 },
        { id: 't_2_6', label: 'V3', capacity: 6, tier: 'VIP', minSpend: 4500, status: 'booked', x: 76, y: 26 },
      ],
      menus: [
        { id: 'm_2_1', section: 'Bottle Packages', name: 'Main Room Trio', price: 4800, description: 'Two spirits, one brut champagne, mixers' },
        { id: 'm_2_2', section: 'Cocktails', name: 'Midnight Pulse', price: 80, description: 'Espresso, dark rum, smoked vanilla' },
      ],
      entertainment: [
        { id: 'e_2_1', name: 'DJ Evens', type: 'DJ', genre: 'Hip-Hop · Amapiano', day: 'Saturday', time: '11 PM – 3 AM', featured: true },
        { id: 'e_2_2', name: 'Kareem B', type: 'DJ', genre: 'Deep Tech', day: 'Friday', time: '12 AM – 4 AM', featured: false },
      ],
    },
    {
      id: 'v_3',
      ownerId: null,
      name: 'The Oak Room',
      type: 'Bar',
      city: 'Abu Dhabi',
      area: 'Saadiyat Island',
      status: 'live',
      cover: 100,
      minSpend: 800,
      rating: 4.7,
      reviews: 198,
      description:
        'A refined whiskey and vinyl listening bar featuring over 200 rare labels, leather booths, and low-lit acoustic sets.',
      capacity: 90,
      tableCount: 6,
      hours: '5:00 PM – 2:00 AM',
      dressCode: 'Smart Casual',
      themeVariant: 'amber',
      mapX: 30,
      mapY: 36,
      tables: [
        { id: 't_3_1', label: 'S1', capacity: 2, tier: 'Bar', minSpend: 100, status: 'available', x: 26, y: 78 },
        { id: 't_3_2', label: 'S2', capacity: 2, tier: 'Bar', minSpend: 100, status: 'available', x: 74, y: 78 },
        { id: 't_3_3', label: 'L1', capacity: 4, tier: 'Premium', minSpend: 800, status: 'available', x: 28, y: 50 },
        { id: 't_3_4', label: 'L2', capacity: 4, tier: 'Premium', minSpend: 950, status: 'booked', x: 72, y: 50 },
        { id: 't_3_5', label: 'C1', capacity: 6, tier: 'VIP', minSpend: 2200, status: 'available', x: 30, y: 24 },
        { id: 't_3_6', label: 'C2', capacity: 6, tier: 'VIP', minSpend: 2200, status: 'offline', x: 70, y: 24 },
      ],
      menus: [
        { id: 'm_3_1', section: 'Rare Pours', name: 'Japanese Flight', price: 240, description: 'Three curated single-malt tastings' },
        { id: 'm_3_2', section: 'Classic Cocktails', name: 'Smoked Old Fashioned', price: 72, description: 'Rye, cedar smoke, orange peel' },
      ],
      entertainment: [
        { id: 'e_3_1', name: 'Tariq Vinyl Set', type: 'DJ', genre: 'Nu-Jazz · Soul', day: 'Thursday', time: '8 PM – 12 AM', featured: false },
      ],
    },
    {
      id: 'v_4',
      ownerId: null,
      name: 'Fight Night Sports Bar',
      type: 'Sports',
      city: 'Dubai',
      area: 'JBR Walk',
      status: 'pending',
      cover: 80,
      minSpend: 500,
      rating: 4.5,
      reviews: 64,
      description:
        'Ultra-wide LED screens, surround commentary, and reserved ringside booths built for UFC main cards, football, and F1 race days.',
      capacity: 200,
      tableCount: 4,
      hours: '12:00 PM – 2:00 AM',
      dressCode: 'Casual',
      themeVariant: 'emerald',
      mapX: 28,
      mapY: 70,
      tables: [
        { id: 't_4_1', label: 'R1', capacity: 4, tier: 'Premium', minSpend: 500, status: 'available', x: 30, y: 46 },
        { id: 't_4_2', label: 'R2', capacity: 6, tier: 'Premium', minSpend: 750, status: 'available', x: 70, y: 46 },
        { id: 't_4_3', label: 'V1', capacity: 8, tier: 'VIP', minSpend: 1600, status: 'available', x: 50, y: 24 },
        { id: 't_4_4', label: 'B1', capacity: 2, tier: 'Bar', minSpend: 80, status: 'available', x: 50, y: 78 },
      ],
      menus: [
        { id: 'm_4_1', section: 'Game Day Plates', name: 'Loaded Brisket Fries', price: 78, description: 'Smoked cheddar, jalapeño crema' },
      ],
      entertainment: [],
    },
    {
      id: 'v_5',
      ownerId: null,
      name: 'Zara Garden Terrace',
      type: 'Lounge',
      city: 'Doha',
      area: 'West Bay',
      status: 'live',
      cover: 120,
      minSpend: 1200,
      rating: 4.9,
      reviews: 173,
      description:
        'An open-air botanical terrace framed by lantern light, coastal breezes, and deep melodic house sets every weekend.',
      capacity: 150,
      tableCount: 6,
      hours: '7:00 PM – 2:30 AM',
      dressCode: 'Smart Elegant',
      themeVariant: 'emerald',
      mapX: 46,
      mapY: 32,
      tables: [
        { id: 't_5_1', label: 'G1', capacity: 2, tier: 'Bar', minSpend: 120, status: 'available', x: 50, y: 80 },
        { id: 't_5_2', label: 'G2', capacity: 4, tier: 'Premium', minSpend: 1200, status: 'available', x: 24, y: 52 },
        { id: 't_5_3', label: 'G3', capacity: 4, tier: 'Premium', minSpend: 1200, status: 'booked', x: 50, y: 52 },
        { id: 't_5_4', label: 'G4', capacity: 6, tier: 'Premium', minSpend: 1800, status: 'available', x: 76, y: 52 },
        { id: 't_5_5', label: 'GV1', capacity: 8, tier: 'VIP', minSpend: 3800, status: 'available', x: 30, y: 24 },
        { id: 't_5_6', label: 'GV2', capacity: 6, tier: 'VIP', minSpend: 3200, status: 'available', x: 70, y: 24 },
      ],
      menus: [
        { id: 'm_5_1', section: 'Botanical Mocktails & Drinks', name: 'Emerald Spritz', price: 58, description: 'Cucumber, basil, yuzu sparkle' },
        { id: 'm_5_2', section: 'Mezze', name: 'Truffle Burrata', price: 110, description: 'Heirloom figs, pistachio oil' },
      ],
      entertainment: [
        { id: 'e_5_1', name: 'DJ Octavation', type: 'DJ', genre: 'Melodic House', day: 'Sunday', time: '9 PM – 1 AM', featured: true },
      ],
    },
    {
      id: 'v_6',
      ownerId: null,
      name: 'Mirage Supper Club',
      type: 'Nightclub',
      city: 'Riyadh',
      area: 'KAFD District',
      status: 'live',
      cover: 180,
      minSpend: 1800,
      rating: 4.8,
      reviews: 129,
      description:
        'A sleek late-evening supper club blending fine-dining small plates, sculpted warm lighting, and international guest selectors.',
      capacity: 260,
      tableCount: 6,
      hours: '8:00 PM – 3:00 AM',
      dressCode: 'Upscale Contemporary',
      themeVariant: 'amber',
      mapX: 74,
      mapY: 62,
      tables: [
        { id: 't_6_1', label: 'B1', capacity: 2, tier: 'Bar', minSpend: 180, status: 'available', x: 50, y: 80 },
        { id: 't_6_2', label: 'S1', capacity: 4, tier: 'Premium', minSpend: 1800, status: 'available', x: 25, y: 52 },
        { id: 't_6_3', label: 'S2', capacity: 4, tier: 'Premium', minSpend: 1800, status: 'booked', x: 50, y: 52 },
        { id: 't_6_4', label: 'S3', capacity: 6, tier: 'Premium', minSpend: 2600, status: 'available', x: 75, y: 52 },
        { id: 't_6_5', label: 'SV1', capacity: 8, tier: 'VIP', minSpend: 4500, status: 'available', x: 30, y: 24 },
        { id: 't_6_6', label: 'SV2', capacity: 10, tier: 'VIP', minSpend: 6000, status: 'available', x: 70, y: 24 },
      ],
      menus: [
        { id: 'm_6_1', section: 'Zero-Proof Elixirs', name: 'Desert Amber', price: 55, description: 'Blood orange, smoked rosemary, ginger' },
        { id: 'm_6_2', section: 'Dinner Sharing', name: 'Black Cod Skewers', price: 165, description: 'Miso glaze, charred lime' },
      ],
      entertainment: [
        { id: 'e_6_1', name: 'Maya V', type: 'DJ', genre: 'Organic House', day: 'Friday', time: '10 PM – 2 AM', featured: true },
      ],
    },
    {
      id: 'v_7',
      ownerId: null,
      name: 'Apex Arena Lounge',
      type: 'Sports',
      city: 'Abu Dhabi',
      area: 'Yas Marina',
      status: 'live',
      cover: 120,
      minSpend: 900,
      rating: 4.7,
      reviews: 146,
      description:
        'Trackside viewing booths with panoramic waterfront decks, live match broadcasts, and elevated comfort menus.',
      capacity: 240,
      tableCount: 4,
      hours: '1:00 PM – 2:00 AM',
      dressCode: 'Smart Casual',
      themeVariant: 'indigo',
      mapX: 40,
      mapY: 72,
      tables: [
        { id: 't_7_1', label: 'A1', capacity: 4, tier: 'Premium', minSpend: 900, status: 'available', x: 30, y: 48 },
        { id: 't_7_2', label: 'A2', capacity: 6, tier: 'Premium', minSpend: 1300, status: 'booked', x: 70, y: 48 },
        { id: 't_7_3', label: 'AV1', capacity: 8, tier: 'VIP', minSpend: 2800, status: 'available', x: 50, y: 24 },
        { id: 't_7_4', label: 'AB1', capacity: 2, tier: 'Bar', minSpend: 120, status: 'available', x: 50, y: 78 },
      ],
      menus: [
        { id: 'm_7_1', section: 'Race Day Specials', name: 'Short Rib Bao', price: 92, description: 'Hoisin glaze, pickled daikon' },
      ],
      entertainment: [
        { id: 'e_7_1', name: 'Samir Live', type: 'Host', genre: 'Match Day Trivia & Sets', day: 'Sunday', time: '6 PM – 10 PM', featured: false },
      ],
    },
    {
      id: 'v_8',
      ownerId: null,
      name: 'Glasshouse Vinyl Bar',
      type: 'Bar',
      city: 'Dubai',
      area: 'Palm Jumeirah',
      status: 'live',
      cover: 90,
      minSpend: 700,
      rating: 4.9,
      reviews: 215,
      description:
        'An intimate candle-lit speakeasy behind velvet curtains serving low-ABV classics, craft bites, and all-vinyl selectors.',
      capacity: 75,
      tableCount: 4,
      hours: '6:00 PM – 2:00 AM',
      dressCode: 'Smart Casual',
      themeVariant: 'plum',
      mapX: 20,
      mapY: 48,
      tables: [
        { id: 't_8_1', label: 'V1', capacity: 2, tier: 'Bar', minSpend: 90, status: 'available', x: 50, y: 80 },
        { id: 't_8_2', label: 'V2', capacity: 4, tier: 'Premium', minSpend: 700, status: 'available', x: 30, y: 50 },
        { id: 't_8_3', label: 'V3', capacity: 4, tier: 'Premium', minSpend: 850, status: 'available', x: 70, y: 50 },
        { id: 't_8_4', label: 'VP1', capacity: 6, tier: 'VIP', minSpend: 2000, status: 'available', x: 50, y: 24 },
      ],
      menus: [
        { id: 'm_8_1', section: 'Vinyl Classics', name: 'Fig Negroni', price: 68, description: 'Roasted fig, sweet vermouth, bitter aperitivo' },
      ],
      entertainment: [
        { id: 'e_8_1', name: 'DJ Leila', type: 'DJ', genre: 'Disco · House', day: 'Friday', time: '9 PM – 1 AM', featured: true },
      ],
    },
    {
      id: 'v_9',
      ownerId: null,
      name: 'Mayfair Velvet Club',
      type: 'Nightclub',
      city: 'London',
      area: 'Mayfair',
      status: 'live',
      cover: 260,
      minSpend: 3800,
      rating: 4.9,
      reviews: 642,
      description:
        'An iconic London members room uniting deep house residencies, private champagne vaults, and bespoke table service until dawn.',
      capacity: 320,
      tableCount: 5,
      hours: '10:30 PM – 4:30 AM',
      dressCode: 'Black Tie Optional',
      themeVariant: 'indigo',
      mapX: 48,
      mapY: 32,
      tables: [
        { id: 't_9_1', label: 'M1', capacity: 2, tier: 'Bar', minSpend: 260, status: 'available', x: 50, y: 80 },
        { id: 't_9_2', label: 'M2', capacity: 4, tier: 'Premium', minSpend: 3200, status: 'available', x: 26, y: 52 },
        { id: 't_9_3', label: 'M3', capacity: 6, tier: 'Premium', minSpend: 4600, status: 'booked', x: 74, y: 52 },
        { id: 't_9_4', label: 'MV1', capacity: 8, tier: 'VIP', minSpend: 8800, status: 'available', x: 30, y: 24 },
        { id: 't_9_5', label: 'MV2', capacity: 10, tier: 'VIP', minSpend: 12000, status: 'available', x: 70, y: 24 },
      ],
      menus: [
        { id: 'm_9_1', section: 'Vintage Cellar', name: 'Krug Grande Cuvée', price: 3200, description: 'Chilled magnum presentation' },
        { id: 'm_9_2', section: 'Cocktails', name: 'Mayfair Gold Martini', price: 110, description: 'Botanical gin, dry vermouth, olive oil mist' },
      ],
      entertainment: [
        { id: 'e_9_1', name: 'Sébastien K', type: 'DJ', genre: 'Melodic House', day: 'Saturday', time: '11 PM – 4 AM', featured: true },
      ],
    },
    {
      id: 'v_10',
      ownerId: null,
      name: 'Arc Lumière Rooftop',
      type: 'Lounge',
      city: 'Paris',
      area: 'Champs-Élysées',
      status: 'live',
      cover: 220,
      minSpend: 2900,
      rating: 4.9,
      reviews: 518,
      description:
        'Panoramic Parisian rooftop framing golden-hour skyline views with live jazz trios, fine champagnes, and sculpted velvet salons.',
      capacity: 190,
      tableCount: 4,
      hours: '6:00 PM – 2:30 AM',
      dressCode: 'Parisian Chic',
      themeVariant: 'amber',
      mapX: 52,
      mapY: 38,
      tables: [
        { id: 't_10_1', label: 'P1', capacity: 2, tier: 'Bar', minSpend: 220, status: 'available', x: 50, y: 80 },
        { id: 't_10_2', label: 'P2', capacity: 4, tier: 'Premium', minSpend: 2900, status: 'available', x: 30, y: 50 },
        { id: 't_10_3', label: 'PV1', capacity: 6, tier: 'VIP', minSpend: 5600, status: 'available', x: 70, y: 40 },
        { id: 't_10_4', label: 'PV2', capacity: 8, tier: 'VIP', minSpend: 7800, status: 'booked', x: 50, y: 22 },
      ],
      menus: [
        { id: 'm_10_1', section: 'Signature Pours', name: 'Lumière Royale', price: 115, description: 'Champagne, white peach, elderflower' },
      ],
      entertainment: [
        { id: 'e_10_1', name: 'Atelier Jazz Trio', type: 'Live Band', genre: 'Modern Jazz', day: 'Thursday', time: '8 PM – 12 AM', featured: true },
      ],
    },
    {
      id: 'v_11',
      ownerId: null,
      name: 'Solstice Marina Ibiza',
      type: 'Nightclub',
      city: 'Ibiza',
      area: 'Marina Botafoch',
      status: 'live',
      cover: 280,
      minSpend: 4200,
      rating: 4.9,
      reviews: 1204,
      description:
        'Open-air Mediterranean superclub overlooking superyachts, hosting sunrise sets from the world’s top electronic selectors.',
      capacity: 650,
      tableCount: 4,
      hours: '11:00 PM – 6:00 AM',
      dressCode: 'Resort Glam',
      themeVariant: 'emerald',
      mapX: 46,
      mapY: 54,
      tables: [
        { id: 't_11_1', label: 'IB1', capacity: 4, tier: 'Premium', minSpend: 4200, status: 'available', x: 28, y: 52 },
        { id: 't_11_2', label: 'IB2', capacity: 6, tier: 'VIP', minSpend: 7600, status: 'available', x: 72, y: 52 },
        { id: 't_11_3', label: 'DB1', capacity: 10, tier: 'VIP', minSpend: 14500, status: 'available', x: 50, y: 24 },
        { id: 't_11_4', label: 'SB1', capacity: 2, tier: 'Bar', minSpend: 280, status: 'available', x: 50, y: 80 },
      ],
      menus: [
        { id: 'm_11_1', section: 'Cabana Service', name: 'Ibiza Sunset Magnum Trio', price: 9200, description: 'Two rosé magnums, reserve tequila, fruit tower' },
      ],
      entertainment: [
        { id: 'e_11_1', name: 'Elena & Sol', type: 'DJ', genre: 'Balearic · Afro House', day: 'Sunday', time: '12 AM – 6 AM', featured: true },
      ],
    },
    {
      id: 'v_12',
      ownerId: null,
      name: 'Mercer Crown Lounge',
      type: 'Bar',
      city: 'New York',
      area: 'SoHo',
      status: 'live',
      cover: 160,
      minSpend: 2400,
      rating: 4.8,
      reviews: 889,
      description:
        'Velvet-draped Manhattan listening salon combining rare Japanese vinyl sessions, bespoke cocktails, and discreet midnight dining.',
      capacity: 140,
      tableCount: 4,
      hours: '7:00 PM – 4:00 AM',
      dressCode: 'Downtown Sharp',
      themeVariant: 'plum',
      mapX: 25,
      mapY: 42,
      tables: [
        { id: 't_12_1', label: 'NY1', capacity: 2, tier: 'Bar', minSpend: 160, status: 'available', x: 50, y: 80 },
        { id: 't_12_2', label: 'NY2', capacity: 4, tier: 'Premium', minSpend: 2400, status: 'available', x: 30, y: 50 },
        { id: 't_12_3', label: 'NV1', capacity: 6, tier: 'VIP', minSpend: 4800, status: 'available', x: 70, y: 34 },
        { id: 't_12_4', label: 'NV2', capacity: 8, tier: 'VIP', minSpend: 6800, status: 'booked', x: 40, y: 22 },
      ],
      menus: [
        { id: 'm_12_1', section: 'SoHo Classics', name: 'Smoked Maple Boulevardier', price: 95, description: 'Small-batch rye, campari, Vermont maple smoke' },
      ],
      entertainment: [
        { id: 'e_12_1', name: 'Marcus Sterling', type: 'DJ', genre: 'House · Funk', day: 'Friday', time: '10 PM – 3 AM', featured: true },
      ],
    },
    {
      id: 'v_13',
      ownerId: null,
      name: 'Bayfront Gold Terrace',
      type: 'Lounge',
      city: 'Miami',
      area: 'Brickell',
      status: 'live',
      cover: 190,
      minSpend: 3100,
      rating: 4.8,
      reviews: 734,
      description:
        'Sweeping Biscayne Bay waterfront terrace with private cabanas, Latin-house nights, and late-night raw bar platters.',
      capacity: 280,
      tableCount: 4,
      hours: '6:00 PM – 4:00 AM',
      dressCode: 'Miami Chic',
      themeVariant: 'amber',
      mapX: 22,
      mapY: 58,
      tables: [
        { id: 't_13_1', label: 'MI1', capacity: 4, tier: 'Premium', minSpend: 3100, status: 'available', x: 30, y: 52 },
        { id: 't_13_2', label: 'MI2', capacity: 6, tier: 'VIP', minSpend: 5400, status: 'available', x: 70, y: 40 },
        { id: 't_13_3', label: 'MV1', capacity: 10, tier: 'VIP', minSpend: 9800, status: 'available', x: 50, y: 22 },
        { id: 't_13_4', label: 'MB1', capacity: 2, tier: 'Bar', minSpend: 190, status: 'available', x: 50, y: 80 },
      ],
      menus: [
        { id: 'm_13_1', section: 'Bay Specials', name: 'Passionfruit Mezcal Spritz', price: 88, description: 'Artisanal mezcal, fresh maracuya, citrus salt' },
      ],
      entertainment: [
        { id: 'e_13_1', name: 'Mateo Rivera', type: 'DJ', genre: 'Latin House', day: 'Saturday', time: '10 PM – 3 AM', featured: true },
      ],
    },
    {
      id: 'v_14',
      ownerId: null,
      name: 'Roppongi Obsidian Salon',
      type: 'Bar',
      city: 'Tokyo',
      area: 'Minato',
      status: 'live',
      cover: 240,
      minSpend: 3600,
      rating: 4.9,
      reviews: 412,
      description:
        'A sanctuary of rare Japanese single malts, climate-controlled cedar humidors, and high-fidelity analog acoustics above Tokyo.',
      capacity: 110,
      tableCount: 4,
      hours: '6:00 PM – 3:00 AM',
      dressCode: 'Tailored Evening',
      themeVariant: 'indigo',
      mapX: 82,
      mapY: 44,
      tables: [
        { id: 't_14_1', label: 'TY1', capacity: 2, tier: 'Bar', minSpend: 240, status: 'available', x: 50, y: 80 },
        { id: 't_14_2', label: 'TY2', capacity: 4, tier: 'Premium', minSpend: 3600, status: 'available', x: 30, y: 50 },
        { id: 't_14_3', label: 'TV1', capacity: 6, tier: 'VIP', minSpend: 6500, status: 'available', x: 70, y: 30 },
        { id: 't_14_4', label: 'TV2', capacity: 8, tier: 'VIP', minSpend: 8900, status: 'available', x: 40, y: 22 },
      ],
      menus: [
        { id: 'm_14_1', section: 'Rare Whisky', name: 'Yamazaki 18 Flight', price: 1150, description: 'Curated tasting with hand-carved clear ice' },
      ],
      entertainment: [
        { id: 'e_14_1', name: 'Kenji Sato', type: 'DJ', genre: 'Nu-Jazz · Ambient', day: 'Friday', time: '9 PM – 2 AM', featured: true },
      ],
    },
  ];

  const bookings: AppDatabase['bookings'] = [
    {
      id: 'b_101',
      guestId: 'u_guest',
      venueId: 'v_1',
      tableId: 't_1_6',
      tableLabel: 'V6',
      partySize: 6,
      date: '2026-12-26T22:00:00Z',
      status: 'confirmed',
      total: 3500,
      deposit: 1500,
      celebrationAddon: true,
      rsvps: [
        { id: 'r_1', name: 'Sarah K. (Host)', status: 'paid', shareAmount: 584 },
        { id: 'r_2', name: 'Rami A.', status: 'paid', shareAmount: 584 },
        { id: 'r_3', name: 'Dana M.', status: 'going', shareAmount: 584 },
        { id: 'r_4', name: 'Omar H.', status: 'pending', shareAmount: 584 },
        { id: 'r_5', name: 'Lina S.', status: 'going', shareAmount: 584 },
        { id: 'r_6', name: 'Yousef K.', status: 'pending', shareAmount: 580 },
      ],
      createdAt: '2026-12-18T10:00:00Z',
    },
    {
      id: 'b_102',
      guestId: 'u_guest',
      venueId: 'v_2',
      tableId: null,
      tableLabel: 'Bar Seat',
      partySize: 2,
      date: '2026-12-29T21:30:00Z',
      status: 'confirmed',
      total: 400,
      deposit: 400,
      rsvps: [
        { id: 'r_7', name: 'Sarah K. (Host)', status: 'paid', shareAmount: 200 },
        { id: 'r_8', name: 'Noor Z.', status: 'going', shareAmount: 200 },
      ],
      createdAt: '2026-12-19T14:20:00Z',
    },
    {
      id: 'b_103',
      guestId: 'u_guest2',
      venueId: 'v_1',
      tableId: 't_1_3',
      tableLabel: 'T3',
      partySize: 4,
      date: '2026-12-25T22:00:00Z',
      status: 'confirmed',
      total: 1500,
      deposit: 500,
      createdAt: '2026-12-16T09:15:00Z',
    },
    {
      id: 'b_104',
      guestId: 'u_guest2',
      venueId: 'v_1',
      tableId: 't_1_4',
      tableLabel: 'T4',
      partySize: 4,
      date: '2026-11-15T22:00:00Z',
      status: 'completed',
      total: 1500,
      deposit: 500,
      createdAt: '2026-11-01T10:00:00Z',
    },
    {
      id: 'b_105',
      guestId: 'u_guest3',
      venueId: 'v_1',
      tableId: 't_1_5',
      tableLabel: 'T5',
      partySize: 6,
      date: '2026-12-27T22:00:00Z',
      status: 'pending',
      total: 2200,
      deposit: 0,
      createdAt: '2026-12-20T18:40:00Z',
    },
  ];

  const waitlist: AppDatabase['waitlist'] = [
    {
      id: 'wl_1',
      venueId: 'v_1',
      tableId: 't_1_6',
      tableLabel: 'V6',
      guestId: 'u_guest2',
      guestName: 'Ahmed Al Farsi',
      phone: '+971503333333',
      partySize: 6,
      preferredTime: '10:30 PM',
      status: 'waiting',
      createdAt: '2026-12-21T16:15:00Z',
    },
  ];

  const promos: AppDatabase['promos'] = [
    {
      id: 'pr_1',
      code: 'NIGHT10',
      venueId: 'all',
      discountType: 'percent',
      value: 10,
      minSpend: 500,
      active: true,
      uses: 42,
    },
    {
      id: 'pr_2',
      code: 'VIP500',
      venueId: 'all',
      discountType: 'fixed',
      value: 500,
      minSpend: 3000,
      active: true,
      uses: 18,
    },
    {
      id: 'pr_3',
      code: 'VELVET15',
      venueId: 'v_1',
      discountType: 'percent',
      value: 15,
      minSpend: 1000,
      active: true,
      uses: 9,
    },
  ];

  const payments: AppDatabase['payments'] = [
    { id: 'pay_1', bookingId: 'b_101', amount: 1500, method: 'apple_pay', status: 'succeeded', createdAt: '2026-12-18T10:00:00Z' },
    { id: 'pay_2', bookingId: 'b_102', amount: 400, method: 'card', status: 'succeeded', createdAt: '2026-12-19T14:20:00Z' },
    { id: 'pay_3', bookingId: 'b_103', amount: 500, method: 'card', status: 'succeeded', createdAt: '2026-12-16T09:15:00Z' },
    { id: 'pay_4', bookingId: 'b_104', amount: 500, method: 'google_pay', status: 'succeeded', createdAt: '2026-11-01T10:00:00Z' },
    { id: 'pay_5', bookingId: 'b_105', amount: 0, method: 'pay_later', status: 'succeeded', createdAt: '2026-12-20T18:40:00Z' },
  ];

  const moderation: AppDatabase['moderation'] = [
    {
      id: 'mod_1',
      type: 'photo',
      content: 'Terrace photo flagged for outdated lighting watermark',
      reporterId: 'u_guest',
      targetVenueId: 'v_2',
      status: 'pending',
      createdAt: '2026-12-19T10:00:00Z',
    },
    {
      id: 'mod_2',
      type: 'review',
      content: 'Review flagged for promotional spam link',
      reporterId: 'u_guest2',
      targetVenueId: 'v_1',
      status: 'pending',
      createdAt: '2026-12-20T12:30:00Z',
    },
  ];

  const auditLog: AppDatabase['auditLog'] = [
    { id: 'aud_1', action: 'Venue Velvet Lounge published live', actor: 'Platform Admin', timestamp: '2026-12-14T09:00:00Z' },
    { id: 'aud_2', action: 'Booking b_101 confirmed (Table V6, 6 guests)', actor: 'Sarah K.', timestamp: '2026-12-18T10:00:00Z' },
    { id: 'aud_3', action: 'Promo code NIGHT10 activated across GCC', actor: 'Platform Admin', timestamp: '2026-12-19T15:00:00Z' },
    { id: 'aud_4', action: 'Venue Fight Night Sports Bar submitted for review', actor: 'System', timestamp: '2026-12-20T11:10:00Z' },
  ];

  return { users, venues, bookings, waitlist, promos, payments, moderation, auditLog };
}
