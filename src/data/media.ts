import type { StoreCategory, Venue } from '../types';

export const MEDIA_ASSETS = {
  heroNightlife: '/src/assets/images/hero_arabian_nightlife_1797994161028.jpg',
  velvetLounge: '/src/assets/images/venue_velvet_lounge_1797994162005.jpg',
  rooftopSkyline: '/src/assets/images/venue_rooftop_skyline_1797994161853.jpg',
  cigarHumidor: '/src/assets/images/product_cigar_humidor_1797994161707.jpg',
  shishaTobacco: '/src/assets/images/product_shisha_tobacco_1797994162121.jpg',
  localMezze: '/src/assets/images/product_local_mezze_1797994162843.jpg',
} as const;

export function getVenuePhoto(venue: Pick<Venue, 'id' | 'type' | 'themeVariant'>): string {
  if (venue.id === 'v_1' || venue.themeVariant === 'plum') return MEDIA_ASSETS.velvetLounge;
  if (venue.id === 'v_5' || venue.id === 'v_2' || venue.themeVariant === 'indigo') return MEDIA_ASSETS.rooftopSkyline;
  if (venue.id === 'v_3' || venue.id === 'v_6' || venue.themeVariant === 'amber') return MEDIA_ASSETS.heroNightlife;
  if (venue.type === 'Lounge') return MEDIA_ASSETS.velvetLounge;
  if (venue.type === 'Nightclub') return MEDIA_ASSETS.rooftopSkyline;
  return MEDIA_ASSETS.heroNightlife;
}

export function getStoreCategoryPhoto(category: StoreCategory): string {
  if (category === 'cigar') return MEDIA_ASSETS.cigarHumidor;
  if (category === 'tobacco') return MEDIA_ASSETS.shishaTobacco;
  return MEDIA_ASSETS.localMezze;
}
