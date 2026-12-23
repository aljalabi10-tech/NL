import { useMemo, useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import type { AppRoute, Venue, VenueType } from '../types';
import { CITIES, fmtMoney } from '../data/seed';
import { Modal } from './Overlays';

interface ConciergeModalProps {
  open: boolean;
  onClose: () => void;
  venues: Venue[];
  onNavigate: (route: AppRoute) => void;
}

export function ConciergeModal({
  open,
  onClose,
  venues,
  onNavigate,
}: ConciergeModalProps) {
  const [city, setCity] = useState<string>('All Cities');
  const [vibe, setVibe] = useState<VenueType | 'All'>('All');
  const [budget, setBudget] = useState(2500);
  const [partySize, setPartySize] = useState(4);
  const [music, setMusic] = useState('Any');

  const matches = useMemo(() => {
    const live = venues.filter((v) => v.status === 'live');
    return live
      .map((venue) => {
        let score = 0;
        const reasons: string[] = [];

        if (city === 'All Cities' || venue.city === city) {
          score += 30;
          if (city !== 'All Cities') reasons.push(`In ${venue.city}`);
        }
        if (vibe === 'All' || venue.type === vibe) {
          score += 30;
          if (vibe !== 'All') reasons.push(`${venue.type} match`);
        }

        const suitableOpenTables = venue.tables.filter(
          (t) => t.status === 'available' && t.capacity >= partySize
        );
        const bestTable =
          suitableOpenTables
            .filter((t) => t.minSpend <= budget)
            .sort((a, b) => a.minSpend - b.minSpend)[0] ||
          suitableOpenTables.sort((a, b) => a.minSpend - b.minSpend)[0] ||
          venue.tables.find((t) => t.status === 'available') ||
          null;

        const targetCost = bestTable ? bestTable.minSpend : venue.cover * partySize;
        if (targetCost <= budget) {
          score += 25;
          reasons.push(`Within ${fmtMoney(budget)} budget`);
        } else {
          score += Math.max(0, 12 - Math.round((targetCost - budget) / 500));
        }

        if (music !== 'Any') {
          const hit = venue.entertainment.find((e) =>
            e.genre.toLowerCase().includes(music.toLowerCase())
          );
          if (hit) {
            score += 20;
            reasons.push(`${hit.name} (${hit.day})`);
          }
        }

        if (suitableOpenTables.length > 0) {
          score += 10;
          reasons.push(`${suitableOpenTables.length} open tables fit ${partySize}`);
        }

        return { venue, bestTable, score, targetCost, reasons };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [venues, city, vibe, budget, partySize, music]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Smart Night Concierge"
      maxWidth="max-w-2xl"
    >
      <p className="text-sm text-slate-600 dark:text-[#CBBFDB]">
        Tell us your vibe, group size, and total budget to find the best available
        tables instantly.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
            City
          </label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
            Vibe
          </label>
          <select
            value={vibe}
            onChange={(e) => setVibe(e.target.value as VenueType | 'All')}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          >
            <option value="All">Any Vibe</option>
            <option value="Lounge">Rooftop / Cocktail Lounge</option>
            <option value="Nightclub">High-Energy Nightclub</option>
            <option value="Bar">Vinyl / Craft Bar</option>
            <option value="Sports">Sports &amp; Fight Night</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
            Party Size
          </label>
          <select
            value={partySize}
            onChange={(e) => setPartySize(Number(e.target.value))}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          >
            {[2, 4, 6, 8, 10].map((n) => (
              <option key={n} value={n}>
                {n} guests
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-[#B6A7CA]">
            Music Style
          </label>
          <select
            value={music}
            onChange={(e) => setMusic(e.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
          >
            <option value="Any">Any Music</option>
            <option value="House">Afro / Deep / Melodic House</option>
            <option value="Hip-Hop">Hip-Hop / R&amp;B / Amapiano</option>
            <option value="Jazz">Jazz / Soul / Acoustic</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-[#B6A7CA]">Total Table Budget</span>
            <span className="font-mono text-sm text-[#C7721B] tabular-nums dark:text-[#E5B466]">
              {fmtMoney(budget)} ({fmtMoney(Math.ceil(budget / partySize))} / guest)
            </span>
          </div>
          <input
            type="range"
            min={300}
            max={10000}
            step={100}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="mt-2 w-full accent-[#C7721B]"
          />
        </div>
      </div>

      <div className="mt-6 space-y-3 border-t border-slate-200 pt-5 dark:border-amber-200/12">
        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-[#F4EFFA]">
          Top Recommendations
        </h4>
        {matches.map(({ venue, bestTable, targetCost, reasons }, idx) => (
          <div
            key={venue.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center dark:border-amber-200/15 dark:bg-[#0B0514]"
          >
            <div>
              <p className="text-xs text-slate-500 dark:text-[#9386A8]">
                #{idx + 1} Pick · {venue.city}, {venue.area} ·{' '}
                <span className="inline-flex items-center gap-0.5 tabular-nums">
                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                  {venue.rating.toFixed(1)}
                </span>
              </p>
              <h5 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-[#F4EFFA]">
                {venue.name}
                {bestTable && (
                  <span className="ml-2 text-xs font-medium text-[#C7721B] dark:text-[#E5B466]">
                    Table {bestTable.label} ({bestTable.tier})
                  </span>
                )}
              </h5>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#CBBFDB]">
                {reasons.slice(0, 3).join(' · ')}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="text-left sm:text-right">
                <p className="font-mono text-sm font-bold tabular-nums">
                  {fmtMoney(targetCost)}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums dark:text-[#9386A8]">
                  {fmtMoney(Math.ceil(targetCost / partySize))} / guest
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({
                    name: 'venue',
                    venueId: venue.id,
                    preselectTableId: bestTable?.id,
                  });
                }}
                className="nl-btn-primary inline-flex h-10 items-center gap-1 rounded-xl px-4 text-xs"
              >
                Pick Seat
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
