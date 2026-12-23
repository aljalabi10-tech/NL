import type { GuestbookEntry, GuestbookStampId } from '../types';

export interface GuestbookStampMeta {
  id: GuestbookStampId;
  label: string;
  arLabel: string;
  color: string;
  bgTint: string;
  ringColor: string;
}

export const GUESTBOOK_STAMPS: GuestbookStampMeta[] = [
  {
    id: 'gold_crown',
    label: 'Gold Crown',
    arLabel: 'التاج الذهبي',
    color: '#E5B466',
    bgTint: 'rgba(229,180,102,0.16)',
    ringColor: 'rgba(229,180,102,0.55)',
  },
  {
    id: 'arabian_crescent',
    label: 'Arabian Crescent',
    arLabel: 'الهلال الملكي',
    color: '#F6D797',
    bgTint: 'rgba(246,215,151,0.14)',
    ringColor: 'rgba(246,215,151,0.5)',
  },
  {
    id: 'velvet_rose',
    label: 'Velvet Rose',
    arLabel: 'وردة المخمل',
    color: '#F472B6',
    bgTint: 'rgba(244,114,182,0.14)',
    ringColor: 'rgba(244,114,182,0.5)',
  },
  {
    id: 'vip_diamond',
    label: 'VIP Diamond',
    arLabel: 'الماسة الخاصة',
    color: '#C084FC',
    bgTint: 'rgba(192,132,252,0.14)',
    ringColor: 'rgba(192,132,252,0.5)',
  },
  {
    id: 'midnight_flame',
    label: 'Midnight Flame',
    arLabel: 'شعلة الليل',
    color: '#FB923C',
    bgTint: 'rgba(251,146,60,0.14)',
    ringColor: 'rgba(251,146,60,0.5)',
  },
  {
    id: 'oud_crest',
    label: 'Emerald Crest',
    arLabel: 'ختم الزمرد',
    color: '#34D399',
    bgTint: 'rgba(52,211,153,0.14)',
    ringColor: 'rgba(52,211,153,0.5)',
  },
];

export const SIGNATURE_INKS = [
  { id: 'gold', label: 'Champagne Gold', hex: '#E5B466' },
  { id: 'ivory', label: 'Ivory Pearl', hex: '#F6F1E7' },
  { id: 'rose', label: 'Velvet Rose', hex: '#F472B6' },
  { id: 'jade', label: 'Emerald Jade', hex: '#34D399' },
];

function makeCalligraphyDataUrl(pathD: string, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 110" fill="none"><path d="${pathD}" stroke="${color}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const SEED_GUESTBOOK_ENTRIES: GuestbookEntry[] = [
  {
    id: 'gb_seed_1',
    venueId: 'v1',
    authorId: 'u_guest_1',
    authorName: 'Amira Al Mansoori',
    verifiedTier: 'gold',
    tableLabel: 'V1',
    publicTitle: 'Unforgettable skyline sunset & Oud night',
    publicNote: 'Impeccable host care from valet to the sparkler parade. Saving this booth for New Year’s Eve.',
    stampId: 'gold_crown',
    signatureDataUrl: makeCalligraphyDataUrl(
      'M32 76 C52 28, 72 20, 74 68 C76 48, 96 42, 108 64 C118 46, 134 48, 140 66 C158 58, 178 44, 198 62 C214 54, 240 48, 268 58 C286 64, 306 54, 326 48',
      '#E5B466'
    ),
    inkColor: '#E5B466',
    isEncrypted: false,
    sealFingerprint: 'C84F2A19E07B',
    createdAt: '2026-12-19T22:40:00.000Z',
  },
  {
    id: 'gb_seed_2',
    venueId: 'v1',
    authorId: 'u_guest_2',
    authorName: 'Tariq Haddad',
    verifiedTier: 'silver',
    tableLabel: 'P2',
    publicTitle: 'Private gratitude note sealed for the host',
    publicNote: 'Sealed with our evening VIP key for the venue manager.',
    stampId: 'arabian_crescent',
    signatureDataUrl: makeCalligraphyDataUrl(
      'M42 42 L106 34 M72 38 C64 62, 58 84, 72 86 C86 88, 110 56, 132 58 C144 60, 148 76, 166 64 C182 52, 206 72, 232 54 C258 46, 286 66, 314 56',
      '#F6F1E7'
    ),
    inkColor: '#F6F1E7',
    isEncrypted: false,
    sealFingerprint: '7B1D90F432AC',
    createdAt: '2026-12-20T01:15:00.000Z',
  },
  {
    id: 'gb_seed_3',
    venueId: 'v2',
    authorId: 'u_guest_3',
    authorName: 'Sofia Benali',
    verifiedTier: 'gold',
    tableLabel: 'V2',
    publicTitle: 'Pure Arabian elegance & midnight energy',
    publicNote: 'Best velvet lounge hospitality in the city. Thank you to the entire floor team.',
    stampId: 'velvet_rose',
    signatureDataUrl: makeCalligraphyDataUrl(
      'M62 32 C34 40, 96 64, 66 84 C48 96, 38 78, 56 68 C88 54, 124 62, 152 50 C176 42, 198 76, 224 58 C246 42, 284 62, 318 46',
      '#F472B6'
    ),
    inkColor: '#F472B6',
    isEncrypted: false,
    sealFingerprint: 'E29A5C8814FD',
    createdAt: '2026-12-21T00:05:00.000Z',
  },
];
