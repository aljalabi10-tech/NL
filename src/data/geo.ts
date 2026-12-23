export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface WorldRegionPreset {
  id: string;
  label: string;
  center: GeoPoint;
  zoom: number;
}

export const WORLD_REGIONS: WorldRegionPreset[] = [
  { id: 'world', label: 'World', center: { lat: 27.5, lng: 18.0 }, zoom: 2 },
  { id: 'gcc', label: 'GCC', center: { lat: 25.15, lng: 51.9 }, zoom: 6 },
  { id: 'dubai', label: 'Dubai', center: { lat: 25.1972, lng: 55.2744 }, zoom: 12 },
  { id: 'europe', label: 'Europe', center: { lat: 46.2, lng: 4.5 }, zoom: 4 },
  { id: 'americas', label: 'Americas', center: { lat: 33.5, lng: -77.5 }, zoom: 4 },
  { id: 'asia', label: 'Asia', center: { lat: 26.5, lng: 118.0 }, zoom: 3 },
  { id: 'london', label: 'London', center: { lat: 51.5095, lng: -0.1456 }, zoom: 12 },
  { id: 'paris', label: 'Paris', center: { lat: 48.8712, lng: 2.3042 }, zoom: 12 },
  { id: 'ibiza', label: 'Ibiza', center: { lat: 38.9128, lng: 1.4452 }, zoom: 12 },
  { id: 'nyc', label: 'New York', center: { lat: 40.7229, lng: -74.0005 }, zoom: 12 },
  { id: 'tokyo', label: 'Tokyo', center: { lat: 35.6627, lng: 139.7314 }, zoom: 12 },
];

export const VENUE_COORDS: Record<string, GeoPoint> = {
  v_1: { lat: 25.2116, lng: 55.2818 }, // Velvet Lounge, DIFC Dubai
  v_2: { lat: 25.1869, lng: 55.2662 }, // Octave Club, Business Bay Dubai
  v_3: { lat: 24.5356, lng: 54.4392 }, // The Oak Room, Saadiyat Island Abu Dhabi
  v_4: { lat: 25.0772, lng: 55.1333 }, // Fight Night Sports Bar, JBR Dubai
  v_5: { lat: 25.3215, lng: 51.5298 }, // Zara Garden Terrace, West Bay Doha
  v_6: { lat: 24.7648, lng: 46.6416 }, // Mirage Supper Club, KAFD Riyadh
  v_7: { lat: 24.4672, lng: 54.6095 }, // Apex Arena Lounge, Yas Marina Abu Dhabi
  v_8: { lat: 25.118, lng: 55.139 }, // Glasshouse Vinyl Bar, Palm Jumeirah Dubai
  v_9: { lat: 51.5095, lng: -0.1456 }, // Mayfair Velvet Club, London
  v_10: { lat: 48.8712, lng: 2.3042 }, // Arc Lumière Rooftop, Paris
  v_11: { lat: 38.9128, lng: 1.4452 }, // Solstice Marina Ibiza
  v_12: { lat: 40.7229, lng: -74.0005 }, // Mercer Crown Lounge, New York
  v_13: { lat: 25.7617, lng: -80.1918 }, // Bayfront Gold Terrace, Miami
  v_14: { lat: 35.6627, lng: 139.7314 }, // Roppongi Obsidian Salon, Tokyo
};

export const STORE_COORDS: Record<string, GeoPoint> = {
  st_cigar_1: { lat: 25.2134, lng: 55.2804 },
  st_cigar_2: { lat: 24.5015, lng: 54.3894 },
  st_tobacco_1: { lat: 25.2285, lng: 55.2602 },
  st_tobacco_2: { lat: 25.2867, lng: 51.5333 },
  st_local_1: { lat: 25.1952, lng: 55.2796 },
  st_local_2: { lat: 24.7136, lng: 46.6753 },
  st_global_lon: { lat: 51.5112, lng: -0.1425 },
  st_global_nyc: { lat: 40.7245, lng: -73.9982 },
  st_global_tyo: { lat: 35.6612, lng: 139.7345 },
};

export interface GlobalGuideSpot {
  id: string;
  name: string;
  city: string;
  country: string;
  type: 'Nightclub' | 'Rooftop Lounge' | 'Cigar Salon' | 'Cocktail Bar';
  rating: number;
  reviews: number;
  rankLabel: string;
  priceLevel: '$$' | '$$$' | '$$$$';
  coords: GeoPoint;
  description: string;
}

/** Curated global destination reference markers for the worldwide explorer */
export const GLOBAL_GUIDE_SPOTS: GlobalGuideSpot[] = [
  {
    id: 'g_lon',
    name: 'Mayfair Velvet Club',
    city: 'London',
    country: 'UK',
    type: 'Nightclub',
    rating: 4.8,
    reviews: 642,
    rankLabel: '#1 Nightlife in Mayfair',
    priceLevel: '$$$$',
    coords: { lat: 51.5095, lng: -0.1456 },
    description: 'Late-night members club with deep house residencies and vintage champagne cellars.',
  },
  {
    id: 'g_par',
    name: 'Arc Lumière Rooftop',
    city: 'Paris',
    country: 'France',
    type: 'Rooftop Lounge',
    rating: 4.9,
    reviews: 518,
    rankLabel: '#1 Rooftop in Champs-Élysées',
    priceLevel: '$$$$',
    coords: { lat: 48.8712, lng: 2.3042 },
    description: 'Golden-hour skyline terrace featuring live jazz trios and signature French cocktails.',
  },
  {
    id: 'g_ibz',
    name: 'Solstice Marina Ibiza',
    city: 'Ibiza',
    country: 'Spain',
    type: 'Nightclub',
    rating: 4.9,
    reviews: 1204,
    rankLabel: '#1 Summer Residency',
    priceLevel: '$$$$',
    coords: { lat: 38.9128, lng: 1.4452 },
    description: 'Open-air coastal superclub hosting international selectors until sunrise.',
  },
  {
    id: 'g_nyc',
    name: 'Mercer Crown Lounge',
    city: 'New York',
    country: 'USA',
    type: 'Cocktail Bar',
    rating: 4.7,
    reviews: 889,
    rankLabel: '#2 Cocktail Lounge in SoHo',
    priceLevel: '$$$',
    coords: { lat: 40.7229, lng: -74.0005 },
    description: 'Intimate velvet-lined listening bar with vinyl DJs and craft small plates.',
  },
  {
    id: 'g_mia',
    name: 'Bayfront Gold Terrace',
    city: 'Miami',
    country: 'USA',
    type: 'Rooftop Lounge',
    rating: 4.8,
    reviews: 734,
    rankLabel: '#1 Late-Night in Brickell',
    priceLevel: '$$$$',
    coords: { lat: 25.7617, lng: -80.1918 },
    description: 'Biscayne Bay panorama, private cabanas, and midnight Latin-house sets.',
  },
  {
    id: 'g_tyo',
    name: 'Roppongi Obsidian Salon',
    city: 'Tokyo',
    country: 'Japan',
    type: 'Cigar Salon',
    rating: 4.9,
    reviews: 412,
    rankLabel: '#1 Cigar & Whisky Bar in Minato',
    priceLevel: '$$$$',
    coords: { lat: 35.6627, lng: 139.7314 },
    description: 'Rare Japanese single malts, climate-controlled humidors, and acoustic jazz.',
  },
];

export function getVenueCoords(venueId: string, city?: string): GeoPoint {
  if (VENUE_COORDS[venueId]) return VENUE_COORDS[venueId];
  return getCityCenter(city || 'Dubai');
}

export function getCityCenter(city: string): GeoPoint {
  const c = city.toLowerCase();
  if (c.includes('abu dhabi')) return { lat: 24.4876, lng: 54.4773 };
  if (c.includes('doha')) return { lat: 25.3212, lng: 51.531 };
  if (c.includes('riyadh')) return { lat: 24.7648, lng: 46.6416 };
  if (c.includes('london')) return { lat: 51.5095, lng: -0.1456 };
  if (c.includes('paris')) return { lat: 48.8712, lng: 2.3042 };
  if (c.includes('ibiza')) return { lat: 38.9128, lng: 1.4452 };
  if (c.includes('new york')) return { lat: 40.7229, lng: -74.0005 };
  if (c.includes('miami')) return { lat: 25.7617, lng: -80.1918 };
  if (c.includes('tokyo')) return { lat: 35.6627, lng: 139.7314 };
  return { lat: 25.1972, lng: 55.2744 };
}
