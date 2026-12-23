export interface AdvisorReview {
  id: string;
  venueId: string;
  authorName: string;
  authorTier: 'Gold Crown' | 'Silver Luxury' | 'Brass Friend';
  rating: number;
  atmosphere: number;
  music: number;
  service: number;
  value: number;
  title: string;
  comment: string;
  visitType: 'VIP Table' | 'Couple' | 'Friends' | 'Solo';
  helpfulCount: number;
  verifiedBooking: boolean;
  createdAt: string;
}

export const SEED_REVIEWS: AdvisorReview[] = [
  {
    id: 'rev_1',
    venueId: 'v_1',
    authorName: 'Sarah K.',
    authorTier: 'Gold Crown',
    rating: 5,
    atmosphere: 5,
    music: 5,
    service: 5,
    value: 4,
    title: 'Unmatched skyline terrace and effortless Escort Guard arrival',
    comment:
      'Booked V7 for a birthday dinner and used our Gold Crown card. The brass mashrabiya lighting, DJ Octavation set, and table host attentiveness felt like a private palace.',
    visitType: 'VIP Table',
    helpfulCount: 38,
    verifiedBooking: true,
    createdAt: '2026-12-18T22:10:00Z',
  },
  {
    id: 'rev_2',
    venueId: 'v_2',
    authorName: 'Ahmed Al Farsi',
    authorTier: 'Silver Luxury',
    rating: 5,
    atmosphere: 5,
    music: 5,
    service: 4,
    value: 4,
    title: 'Best sound system in Business Bay on Saturdays',
    comment:
      'The acoustic tuning is crystal clear even right by the main booth. Pre-ordering our bottle package saved 20 minutes at the table.',
    visitType: 'Friends',
    helpfulCount: 24,
    verifiedBooking: true,
    createdAt: '2026-12-14T01:30:00Z',
  },
  {
    id: 'rev_3',
    venueId: 'v_5',
    authorName: 'Nadia B.',
    authorTier: 'Gold Crown',
    rating: 5,
    atmosphere: 5,
    music: 5,
    service: 5,
    value: 5,
    title: 'Lantern-lit perfection overlooking West Bay',
    comment:
      'Every detail from the welcome mocktails to the mezze delivery was flawless. Easily the #1 rooftop lounge in Doha right now.',
    visitType: 'Couple',
    helpfulCount: 31,
    verifiedBooking: true,
    createdAt: '2026-12-10T20:45:00Z',
  },
  {
    id: 'rev_4',
    venueId: 'v_6',
    authorName: 'Khalid Al Saud',
    authorTier: 'Silver Luxury',
    rating: 5,
    atmosphere: 5,
    music: 4,
    service: 5,
    value: 4,
    title: 'Refined KAFD supper club with genuine hospitality',
    comment:
      'Zero-proof pairings are inventive and the dinner plates arrive piping hot. Our VIP Care host made seating our group of eight seamless.',
    visitType: 'VIP Table',
    helpfulCount: 19,
    verifiedBooking: true,
    createdAt: '2026-12-08T21:15:00Z',
  },
  {
    id: 'rev_5',
    venueId: 'v_3',
    authorName: 'Omar H.',
    authorTier: 'Brass Friend',
    rating: 4,
    atmosphere: 5,
    music: 5,
    service: 4,
    value: 4,
    title: 'Warm vinyl acoustics and rare Japanese pours',
    comment:
      'Quiet enough for a real conversation, rich leather booths, and knowledgeable bartenders. Great pairing with an evening cigar order.',
    visitType: 'Solo',
    helpfulCount: 14,
    verifiedBooking: true,
    createdAt: '2026-12-02T23:05:00Z',
  },
];
