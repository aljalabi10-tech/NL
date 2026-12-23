import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock, MapPin } from 'lucide-react';
import type { AppRoute, Venue } from '../types';
import { VenueArt } from '../components/VenueArt';

interface DjsViewProps {
  venues: Venue[];
  onNavigate: (route: AppRoute) => void;
}

const DAYS = ['All Days', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function DjsView({ venues, onNavigate }: DjsViewProps) {
  const [selectedDay, setSelectedDay] = useState('All Days');

  const schedule = useMemo(() => {
    const items = venues
      .filter((v) => v.status === 'live')
      .flatMap((venue) =>
        venue.entertainment.map((ent) => ({
          ...ent,
          venue,
        }))
      );
    if (selectedDay === 'All Days') return items;
    return items.filter((item) =>
      item.day.toLowerCase().includes(selectedDay.toLowerCase())
    );
  }, [venues, selectedDay]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 md:py-10 md:pb-16 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.16em] text-[#C7721B] dark:text-[#E5B466]">
          Live Lineup & Residents
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-900 dark:text-[#F4EFFA]">
          DJs & weekly sets across the GCC
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-[#CBBFDB]">
          Filter upcoming residencies by night and jump straight to the hosting venue's
          table map.
        </p>
      </div>

      {/* Day Filter */}
      <div className="mt-6 flex flex-wrap gap-2">
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setSelectedDay(day)}
            className={`h-10 shrink-0 rounded-xl px-4 text-xs font-semibold transition-colors ${
              selectedDay === day
                ? 'bg-slate-900 text-white dark:bg-[#E5B466] dark:text-[#0B0612]'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-amber-200/15 dark:bg-[#120A1E] dark:text-[#CBBFDB] dark:hover:bg-white/5'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Schedule Grid */}
      {schedule.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-amber-200/15 dark:bg-[#120A1E]">
          <p className="font-display text-lg font-bold">No sets scheduled for {selectedDay}</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-[#9386A8]">
            Choose another evening to view upcoming DJ appearances.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {schedule.map((item) => (
            <article
              key={`${item.venue.id}-${item.id}`}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-amber-200/15 dark:bg-[#120A1E]"
            >
              <div className="relative">
                <VenueArt variant={item.venue.themeVariant} className="h-44" aspect="card" />
                <div className="absolute inset-0 flex flex-col justify-end p-5">
                  <p className="text-xs font-medium text-white/80">
                    {item.featured ? 'Featured Resident' : item.type}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-extrabold text-white">
                    {item.name}
                  </h2>
                  <p className="text-xs text-white/80">{item.genre}</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-2 text-sm text-slate-600 dark:text-[#CBBFDB]">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    {item.day}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-400" />
                    {item.time}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {item.venue.name}, {item.venue.city}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate({ name: 'venue', venueId: item.venue.id })}
                  className="nl-btn-primary mt-5 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs"
                >
                  Reserve at {item.venue.name}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
