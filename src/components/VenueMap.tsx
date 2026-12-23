import { useEffect, useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useMap,
} from '@vis.gl/react-google-maps';
import { ArrowRight, Globe2, MapPin, Star, Store as StoreIcon } from 'lucide-react';
import type { AppRoute, Store, Venue } from '../types';
import {
  GLOBAL_GUIDE_SPOTS,
  STORE_COORDS,
  WORLD_REGIONS,
  getVenueCoords,
  type GeoPoint,
  type GlobalGuideSpot,
} from '../data/geo';
import { getVenuePhoto } from '../data/media';
import { formatMoneyWithCurrency, type CurrencyCode } from '../data/currency';

interface VenueMapProps {
  venues: Venue[];
  stores?: Store[];
  currency?: CurrencyCode;
  selectedVenueId: string | null;
  onSelectVenue: (id: string) => void;
  onNavigate: (route: AppRoute) => void;
}

function MapCameraController({
  center,
  zoom,
}: {
  center: GeoPoint | null;
  zoom: number | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (!map || !center) return;
    map.panTo(center);
    if (typeof zoom === 'number') {
      map.setZoom(zoom);
    }
  }, [map, center?.lat, center?.lng, zoom]);
  return null;
}

export function VenueMap({
  venues,
  stores = [],
  currency = 'AED',
  selectedVenueId,
  onSelectVenue,
  onNavigate,
}: VenueMapProps) {
  const [activeRegion, setActiveRegion] = useState('world');
  const [cameraTarget, setCameraTarget] = useState<{ center: GeoPoint; zoom: number }>({
    center: WORLD_REGIONS[0].center,
    zoom: WORLD_REGIONS[0].zoom,
  });
  const [showGlobal, setShowGlobal] = useState(true);
  const [showStores, setShowStores] = useState(true);
  const [selectedGlobalSpot, setSelectedGlobalSpot] = useState<GlobalGuideSpot | null>(null);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);

  const activeVenue =
    venues.find((v) => v.id === selectedVenueId) || null;

  const handleRegionClick = (regionId: string) => {
    const preset = WORLD_REGIONS.find((r) => r.id === regionId);
    if (!preset) return;
    setActiveRegion(regionId);
    setSelectedGlobalSpot(null);
    setSelectedStore(null);
    setCameraTarget({ center: preset.center, zoom: preset.zoom });
  };

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-[#C79338]/25 bg-[#0D0716] shadow-lg lg:h-[640px]">
      {/* Real-world Region Quick Jump Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/15 bg-white/95 px-3 py-2.5 backdrop-blur-md dark:bg-[#11091C]/95">
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {WORLD_REGIONS.map((reg) => {
            const active = activeRegion === reg.id;
            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => handleRegionClick(reg.id)}
                className={`h-8 shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-[#CBBFDB] dark:hover:bg-white/5'
                }`}
              >
                {reg.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowStores((v) => !v)}
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 font-semibold transition-colors ${
              showStores
                ? 'border-[#C7721B]/50 bg-[#C7721B]/10 text-[#C7721B] dark:border-[#E5B466]/45 dark:bg-[#E5B466]/10 dark:text-[#E5B466]'
                : 'border-slate-200 text-slate-500 dark:border-amber-200/15 dark:text-[#9386A8]'
            }`}
          >
            <StoreIcon className="h-3.5 w-3.5" />
            Shops
          </button>
          <button
            type="button"
            onClick={() => setShowGlobal((v) => !v)}
            className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 font-semibold transition-colors ${
              showGlobal
                ? 'border-emerald-600/45 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:text-emerald-300'
                : 'border-slate-200 text-slate-500 dark:border-amber-200/15 dark:text-[#9386A8]'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" />
            World Guide
          </button>
        </div>
      </div>

      {/* Real Google Maps Canvas */}
      <div className="relative h-full min-h-[380px] flex-1">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={WORLD_REGIONS[0].center}
          defaultZoom={WORLD_REGIONS[0].zoom}
          gestureHandling="greedy"
          streetViewControl
          mapTypeControl
          fullscreenControl
          style={{ width: '100%', height: '100%' }}
        >
          <MapCameraController
            center={cameraTarget.center}
            zoom={cameraTarget.zoom}
          />

          {/* Partner Bookable Venues */}
          {venues.map((venue) => {
            const coords = getVenueCoords(venue.id, venue.city);
            const isSelected = activeVenue?.id === venue.id;
            return (
              <AdvancedMarker
                key={venue.id}
                position={coords}
                zIndex={isSelected ? 40 : 20}
                onClick={() => {
                  onSelectVenue(venue.id);
                  setSelectedGlobalSpot(null);
                  setSelectedStore(null);
                  setCameraTarget({ center: coords, zoom: 13 });
                }}
              >
                <div
                  className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 shadow-md transition-transform ${
                    isSelected
                      ? 'scale-110 border-[#E5B466] bg-[#160C22] text-[#F5DC9F]'
                      : 'border-[#C79338]/70 bg-white text-slate-900 hover:scale-105'
                  }`}
                >
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="whitespace-nowrap font-mono text-[11px] font-bold tabular-nums">
                    {formatMoneyWithCurrency(venue.minSpend, currency)}
                  </span>
                </div>
              </AdvancedMarker>
            );
          })}

          {/* Partner Cigar / Tobacco / Local Stores */}
          {showStores &&
            stores.map((st) => {
              const coords = STORE_COORDS[st.id];
              if (!coords) return null;
              return (
                <AdvancedMarker
                  key={st.id}
                  position={coords}
                  zIndex={15}
                  onClick={() => {
                    setSelectedStore(st);
                    setSelectedGlobalSpot(null);
                    setCameraTarget({ center: coords, zoom: 13 });
                  }}
                >
                  <div className="flex cursor-pointer items-center gap-1 rounded-lg border border-amber-500/80 bg-amber-950 px-2 py-1 text-[10px] font-bold text-[#F5DC9F] shadow-md hover:scale-105">
                    <StoreIcon className="h-3 w-3 shrink-0" />
                    <span className="max-w-[90px] truncate">{st.category}</span>
                  </div>
                </AdvancedMarker>
              );
            })}

          {/* Global Nightlife Guide Destinations */}
          {showGlobal &&
            GLOBAL_GUIDE_SPOTS.map((spot) => (
              <AdvancedMarker
                key={spot.id}
                position={spot.coords}
                zIndex={12}
                onClick={() => {
                  setSelectedGlobalSpot(spot);
                  setSelectedStore(null);
                  setCameraTarget({ center: spot.coords, zoom: 11 });
                }}
              >
                <div className="flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-400/70 bg-emerald-950 px-2 py-1 text-[10px] font-bold text-emerald-100 shadow-md hover:scale-105">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <span className="whitespace-nowrap">{spot.city}</span>
                </div>
              </AdvancedMarker>
            ))}

          {/* Selected Venue InfoWindow */}
          {activeVenue && !selectedGlobalSpot && !selectedStore && (
            <InfoWindow
              position={getVenueCoords(activeVenue.id, activeVenue.city)}
              pixelOffset={[0, -34]}
              onCloseClick={() => onSelectVenue('')}
            >
              <div className="w-56 overflow-hidden rounded-lg bg-white text-slate-900">
                <img
                  src={getVenuePhoto(activeVenue)}
                  alt={activeVenue.name}
                  referrerPolicy="no-referrer"
                  className="h-24 w-full object-cover"
                />
                <div className="p-2.5">
                  <p className="text-[11px] font-semibold text-amber-700">
                    {activeVenue.type} · {activeVenue.area}
                  </p>
                  <p className="text-sm font-bold leading-tight text-slate-900">
                    {activeVenue.name}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                      {activeVenue.rating.toFixed(1)}
                    </span>
                    <span className="font-mono font-bold tabular-nums">
                      {formatMoneyWithCurrency(activeVenue.minSpend, currency)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ name: 'venue', venueId: activeVenue.id })
                    }
                    className="mt-2.5 flex h-8 w-full items-center justify-center gap-1 rounded-md bg-slate-900 text-xs font-semibold text-white"
                  >
                    Reserve Table
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </InfoWindow>
          )}

          {/* Selected Global Spot InfoWindow */}
          {selectedGlobalSpot && (
            <InfoWindow
              position={selectedGlobalSpot.coords}
              pixelOffset={[0, -32]}
              onCloseClick={() => setSelectedGlobalSpot(null)}
            >
              <div className="w-56 bg-white p-2 text-slate-900">
                <p className="text-[11px] font-semibold text-emerald-700">
                  {selectedGlobalSpot.rankLabel}
                </p>
                <p className="text-sm font-bold">{selectedGlobalSpot.name}</p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {selectedGlobalSpot.city}, {selectedGlobalSpot.country} · {selectedGlobalSpot.priceLevel}
                </p>
                <p className="mt-1 text-xs leading-snug text-slate-700">
                  {selectedGlobalSpot.description}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'advisor' })}
                  className="mt-2 h-8 w-full rounded-md bg-slate-900 text-xs font-semibold text-white"
                >
                  Explore Nightlife Advisor
                </button>
              </div>
            </InfoWindow>
          )}

          {/* Selected Partner Store InfoWindow */}
          {selectedStore && STORE_COORDS[selectedStore.id] && (
            <InfoWindow
              position={STORE_COORDS[selectedStore.id]}
              pixelOffset={[0, -32]}
              onCloseClick={() => setSelectedStore(null)}
            >
              <div className="w-52 bg-white p-2 text-slate-900">
                <p className="text-[11px] font-semibold text-amber-700 uppercase">
                  {selectedStore.category} Shop · {selectedStore.etaMinutes}
                </p>
                <p className="text-sm font-bold">{selectedStore.name}</p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  {selectedStore.area}, {selectedStore.city}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ name: 'shop', category: selectedStore.category })
                  }
                  className="mt-2 h-8 w-full rounded-md bg-amber-700 text-xs font-semibold text-white"
                >
                  Order 21+ Delivery
                </button>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>
    </div>
  );
}
