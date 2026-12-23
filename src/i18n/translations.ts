import type { Language } from '../types';

const EN = {
  // Nav
  navHome: 'Home',
  navDiscover: 'Discover',
  navDjs: 'DJs',
  navPricing: 'Pricing',
  navDashboard: 'Dashboard',
  navSignIn: 'Sign In',
  navConcierge: 'Concierge',
  navAccount: 'Account',

  // Hero
  heroKicker: 'GCC Venue Booking Platform',
  heroTitle: 'Book the night with clear prices and instant seats.',
  heroSubtitle:
    'Reserve tables, bar seats, and VIP booths at clubs, lounges, bars, and sports venues across Dubai, Abu Dhabi, Doha, and Riyadh. Every minimum spend is shown before you confirm.',
  heroExplore: 'Explore Venues',
  heroMatch: 'Smart Match',
  heroHow: 'How It Works',
  findTable: 'Find a table',
  instantConfirm: 'Instant confirmation',
  cityLabel: 'City',
  venueTypeLabel: 'Venue Type',
  partySizeLabel: 'Party Size',
  dateTimeLabel: 'Date & Time',
  searchTables: 'Search Available Tables',
  heroNote: '21+ verified · Transparent pricing · Free cancellation options',

  // Stats
  statVenues: 'Curated venues across 4 GCC cities',
  statBookings: 'Confirmed table bookings in 2026',
  statRating: 'Average verified guest rating',
  statFees: 'Hidden booking or service fees',

  // Discover
  discoverKicker: 'Discover Venues',
  searchPlaceholder: 'Search venue, area, or vibe...',
  allCities: 'All Cities',
  allTypes: 'All Types',
  saved: 'Saved',
  layoutGrid: 'Grid',
  layoutList: 'List',
  layoutCompact: 'Compact',
  layoutMap: 'Map',
  reserve: 'Reserve',
  viewFloorPlan: 'View Floor Plan',
  openTables: 'tables open',
  minSpend: 'Min spend',
  resetFilters: 'Reset Filters',
  noVenuesMatch: 'No venues match your filters',

  // Venue Detail
  backToVenues: 'Back to venues',
  tabFloor: 'Floor Plan',
  tabMenu: 'Menu & Bottles',
  tabDjs: 'DJs',
  tabDetails: 'Details',
  reservationSummary: 'Reservation Summary',
  preorderDrinks: 'Pre-order Drinks & Bottles',
  promoCode: 'Promo Code',
  apply: 'Apply',
  confirmReservation: 'Confirm Reservation',
  signInToConfirm: 'Sign In to Confirm',
  joinWaitlist: 'Join Waitlist',
  bookingFee: 'Booking fee',
  totalMinimum: 'Total minimum',
  splitAcross: 'Split across',
  depositDueNow: 'Deposit due now',
  groupSplitBtn: 'Split & RSVP',

  // Dashboards
  signOut: 'Sign Out',
  overview: 'Overview',
  bookings: 'Bookings',
  floorPlan: 'Floor Plan',
  menus: 'Menus',
  lineup: 'DJs & Lineup',
  analytics: 'Analytics',
  promos: 'Promo Codes',
  waitlist: 'Waitlist',
  settings: 'Settings',
  proMode: 'Compact Pro Mode',
  normalMode: 'Standard Mode',
  exportCsv: 'Export CSV',

  // Footer
  footerTagline:
    "The GCC's venue-booking platform for tables, private celebrations, and VIP experiences across clubs, lounges, bars, and sports venues.",
  footerNote: 'Transparent pricing · Instant confirmation · No hidden fees',
};

const AR: Record<keyof typeof EN, string> = {
  // Nav
  navHome: 'الرئيسية',
  navDiscover: 'اكتشف',
  navDjs: 'الدي جي',
  navPricing: 'الأسعار',
  navDashboard: 'لوحة التحكم',
  navSignIn: 'دخول',
  navConcierge: 'المساعد',
  navAccount: 'حسابي',

  // Hero
  heroKicker: 'منصة حجز السهرات في الخليج',
  heroTitle: 'احجز ليلتك بأسعار واضحة وتأكيد فوري.',
  heroSubtitle:
    'احجز الطاولات ومقاعد البار وصالات كبار الشخصيات في أفضل النوادي واللاونجات والبارات وأماكن الرياضة في دبي وأبوظبي والدوحة والرياض.',
  heroExplore: 'تصفح الأماكن',
  heroMatch: 'اقتراح ذكي',
  heroHow: 'كيف تعمل المنصة',
  findTable: 'ابحث عن طاولة',
  instantConfirm: 'تأكيد فوري',
  cityLabel: 'المدينة',
  venueTypeLabel: 'نوع المكان',
  partySizeLabel: 'عدد الضيوف',
  dateTimeLabel: 'التاريخ والوقت',
  searchTables: 'عرض الطاولات المتاحة',
  heroNote: 'فوق 21 سنة · أسعار شفافة · خيارات إلغاء مجانية',

  // Stats
  statVenues: 'مكان مختار في 4 مدن خليجية',
  statBookings: 'حجز طاولة مؤكد في 2026',
  statRating: 'متوسط تقييم الضيوف الموثقين',
  statFees: 'رسوم حجز أو خدمة مخفية',

  // Discover
  discoverKicker: 'استكشف الأماكن',
  searchPlaceholder: 'ابحث عن مكان أو منطقة أو أجواء...',
  allCities: 'كل المدن',
  allTypes: 'كل الأنواع',
  saved: 'المحفوظة',
  layoutGrid: 'شبكة',
  layoutList: 'قائمة',
  layoutCompact: 'مضغوط',
  layoutMap: 'خريطة',
  reserve: 'احجز',
  viewFloorPlan: 'عرض المخطط',
  openTables: 'طاولات متاحة',
  minSpend: 'الحد الأدنى',
  resetFilters: 'إعادة الضبط',
  noVenuesMatch: 'لا توجد أماكن مطابقة لخيارات البحث',

  // Venue Detail
  backToVenues: 'العودة إلى الأماكن',
  tabFloor: 'مخطط الطاولات',
  tabMenu: 'القائمة والمشروبات',
  tabDjs: 'الدي جي',
  tabDetails: 'التفاصيل',
  reservationSummary: 'ملخص الحجز',
  preorderDrinks: 'طلب مسبق للمشروبات والزجاجات',
  promoCode: 'رمز الخصم',
  apply: 'تطبيق',
  confirmReservation: 'تأكيد الحجز',
  signInToConfirm: 'سجل دخولك للتأكيد',
  joinWaitlist: 'الانضمام لقائمة الانتظار',
  bookingFee: 'رسوم الحجز',
  totalMinimum: 'الإجمالي الأدنى',
  splitAcross: 'التقسيم على',
  depositDueNow: 'العربون المطلوب الآن',
  groupSplitBtn: 'التقسيم والحضور',

  // Dashboards
  signOut: 'تسجيل الخروج',
  overview: 'نظرة عامة',
  bookings: 'الحجوزات',
  floorPlan: 'مخطط الطاولات',
  menus: 'القوائم',
  lineup: 'الدي جي والفعاليات',
  analytics: 'التحليلات',
  promos: 'أكواد الخصم',
  waitlist: 'قائمة الانتظار',
  settings: 'الإعدادات',
  proMode: 'الوضع الاحترافي المكثف',
  normalMode: 'الوضع القياسي',
  exportCsv: 'تصدير CSV',

  // Footer
  footerTagline:
    'منصة الخليج لحجز الطاولات والاحتفالات الخاصة وتجارب كبار الشخصيات في أرقى النوادي واللاونجات والبارات وأماكن الرياضة.',
  footerNote: 'أسعار شفافة · تأكيد فوري · بدون رسوم مخفية',
};

export type TranslationKey = keyof typeof EN;

export function getCopy(lang: Language) {
  return lang === 'ar' ? AR : EN;
}
