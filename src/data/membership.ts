import type { ClubTier, User } from '../types';

export interface ClubTierConfig {
  id: ClubTier;
  metal: string;
  metalAr: string;
  name: string;
  nameAr: string;
  subtitle: string;
  subtitleAr: string;
  monthlyPrice: number;
  annualPrice: number;
  discountPercent: number;
  pointsMultiplier: number;
  welcomeBonusPoints: number;
  escortGuardFee: number;
  escortIncluded: boolean;
  vipCareIncluded: boolean;
  perks: string[];
  perksAr: string[];
}

export const ESCORT_GUARD_BASE_FEE = 600;
export const VIP_CARE_ADDON_FEE = 350;

export const CLUB_TIERS: Record<ClubTier, ClubTierConfig> = {
  brass: {
    id: 'brass',
    metal: 'Brass',
    metalAr: 'نحاسي',
    name: 'Friend',
    nameAr: 'فريند',
    subtitle: 'Starter club membership for regular nights out',
    subtitleAr: 'عضوية البداية للأمسيات المنتظمة',
    monthlyPrice: 0,
    annualPrice: 0,
    discountPercent: 5,
    pointsMultiplier: 1,
    welcomeBonusPoints: 0,
    escortGuardFee: ESCORT_GUARD_BASE_FEE,
    escortIncluded: false,
    vipCareIncluded: false,
    perks: [
      '5% automatic club discount on every table booking',
      '1× VIP Care Points on all bookings & bottle pre-orders',
      'Optional Escort Guard add-on at standard rate (AED 600)',
      'Digital Brass Friend Club Card with QR check-in',
    ],
    perksAr: [
      'خصم تلقائي 5% على جميع حجوزات الطاولات',
      '1× نقاط رعاية VIP على كل حجز وطلب مسبق',
      'إمكانية إضافة الحراسة والمرافقة بالسعر القياسي (600 د.إ)',
      'بطاقة نادي فريند النحاسية الرقمية مع رمز QR',
    ],
  },
  silver: {
    id: 'silver',
    metal: 'Silver',
    metalAr: 'فضي',
    name: 'Luxury',
    nameAr: 'لاكجري',
    subtitle: 'Elevated access, priority hosts, and preferred protection',
    subtitleAr: 'وصول مميز ومضيفين بأولوية وحماية بأسعار تفضيلية',
    monthlyPrice: 299,
    annualPrice: 2990,
    discountPercent: 12,
    pointsMultiplier: 1.5,
    welcomeBonusPoints: 150,
    escortGuardFee: 450,
    escortIncluded: false,
    vipCareIncluded: true,
    perks: [
      '12% automatic club discount on tables & bottle packages',
      '1.5× VIP Care Points + 150 bonus welcome points',
      'Complimentary VIP Care arrival host on every booking',
      'Preferred Escort Guard rate (AED 450 instead of AED 600)',
    ],
    perksAr: [
      'خصم تلقائي 12% على الطاولات وباقات الزجاجات',
      '1.5× نقاط رعاية VIP + 150 نقطة ترحيبية',
      'مضيف رعاية VIP مجاني عند الوصول مع كل حجز',
      'سعر تفضيلي للحراسة والمرافقة (450 د.إ بدلاً من 600 د.إ)',
    ],
  },
  gold: {
    id: 'gold',
    metal: 'Gold',
    metalAr: 'ذهبي',
    name: 'Crown',
    nameAr: 'كراون',
    subtitle: 'Top-tier private security, maximum savings, and priority tables',
    subtitleAr: 'أعلى فئة بحماية خاصة وأقصى خصومات وأولوية الطاولات',
    monthlyPrice: 799,
    annualPrice: 7990,
    discountPercent: 20,
    pointsMultiplier: 2.5,
    welcomeBonusPoints: 400,
    escortGuardFee: 0,
    escortIncluded: true,
    vipCareIncluded: true,
    perks: [
      '20% automatic club discount on tables, menus & VIP booths',
      '2.5× VIP Care Points + 400 bonus welcome points',
      'Complimentary Escort Guard & car-to-table security every night',
      'Complimentary VIP Care host, valet coordination & waitlist jump',
    ],
    perksAr: [
      'خصم تلقائي 20% على الطاولات والقوائم وصالات VIP',
      '2.5× نقاط رعاية VIP + 400 نقطة ترحيبية',
      'حارس مرافقة وحماية مجاني من السيارة إلى الطاولة كل ليلة',
      'مضيف رعاية VIP مجاني وتنسيق الفاليه وأولوية الانتظار',
    ],
  },
};

export const CLUB_TIER_ORDER: ClubTier[] = ['brass', 'silver', 'gold'];

export function getUserClubTier(user: User | null | undefined): ClubTier {
  if (!user) return 'brass';
  if (user.clubTier === 'gold' || user.clubTier === 'silver' || user.clubTier === 'brass') {
    return user.clubTier;
  }
  const legacy = (user.loyaltyTier || '').toLowerCase();
  if (legacy === 'gold' || legacy === 'crown') return 'gold';
  if (legacy === 'silver' || legacy === 'luxury') return 'silver';
  return 'brass';
}

export function getUserVipCarePoints(user: User | null | undefined): number {
  if (!user) return 0;
  return user.vipCarePoints ?? user.loyaltyPoints ?? 0;
}

export function calculateEscortFee(tier: ClubTier): number {
  return CLUB_TIERS[tier].escortGuardFee;
}

export function calculateVipCareFee(tier: ClubTier): number {
  return CLUB_TIERS[tier].vipCareIncluded ? 0 : VIP_CARE_ADDON_FEE;
}

export function calculateVipCarePointsEarned(
  netTotal: number,
  tier: ClubTier,
  hasEscortGuard: boolean,
  hasVipCare: boolean
): number {
  const base = Math.max(20, Math.round(netTotal / 25));
  const multiplier = CLUB_TIERS[tier].pointsMultiplier;
  const escortBonus = hasEscortGuard ? 40 : 0;
  const careBonus = hasVipCare ? 25 : 0;
  return Math.round(base * multiplier) + escortBonus + careBonus;
}

export interface VipRewardItem {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  pointsCost: number;
  category: 'Escort & Security' | 'VIP Care' | 'Savings';
}

export const VIP_REWARDS: VipRewardItem[] = [
  {
    id: 'rw_valet',
    title: 'Priority Valet & Fast Door',
    titleAr: 'فاليه سريع ودخول بأولوية',
    description: 'Skip the main arrival queue with reserved front valet drop-off.',
    descriptionAr: 'تجاوز طابور الدخول مع خدمة صف سيارات أمامية محجوزة.',
    pointsCost: 150,
    category: 'VIP Care',
  },
  {
    id: 'rw_waitlist',
    title: 'VIP Waitlist Jump Pass',
    titleAr: 'بطاقة تجاوز قائمة الانتظار',
    description: 'Move to #1 on any fully booked VIP table waitlist for 30 days.',
    descriptionAr: 'تقدم للمركز الأول في قائمة انتظار أي طاولة VIP لمدة 30 يوماً.',
    pointsCost: 220,
    category: 'VIP Care',
  },
  {
    id: 'rw_escort',
    title: 'One-Night Escort Guard Pass',
    titleAr: 'حارس مرافقة مجاني لليلة واحدة',
    description: 'Licensed personal security escort from arrival car to booth & return.',
    descriptionAr: 'حارس أمن خاص مرخص لمرافقتك من السيارة إلى الطاولة والعودة.',
    pointsCost: 350,
    category: 'Escort & Security',
  },
  {
    id: 'rw_credit',
    title: 'AED 400 Table Credit Voucher',
    titleAr: 'قسيمة رصيد طاولة بقيمة 400 د.إ',
    description: 'Instant credit applied toward bottle service or VIP minimum spend.',
    descriptionAr: 'رصيد فوري يخصم من خدمة الزجاجات أو الحد الأدنى للطاولة.',
    pointsCost: 500,
    category: 'Savings',
  },
];
