import { useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import type { Booking, RsvpGuest, RsvpStatus, Venue } from '../types';
import { fmtMoney, uid } from '../data/seed';
import { Modal } from './Overlays';

interface GroupSplitModalProps {
  booking: Booking | null;
  venue: Venue | null;
  onClose: () => void;
  onUpdateRsvps: (bookingId: string, rsvps: RsvpGuest[]) => void;
  onCopySuccess: () => void;
}

const RSVP_STATUSES: RsvpStatus[] = ['going', 'paid', 'pending', 'declined'];

export function GroupSplitModal({
  booking,
  venue,
  onClose,
  onUpdateRsvps,
  onCopySuccess,
}: GroupSplitModalProps) {
  const [friendName, setFriendName] = useState('');

  if (!booking || !venue) return null;

  const list: RsvpGuest[] =
    booking.rsvps && booking.rsvps.length > 0
      ? booking.rsvps
      : [
          {
            id: 'host',
            name: 'You (Host)',
            status: 'paid',
            shareAmount: Math.ceil(booking.total / Math.max(booking.partySize, 1)),
          },
        ];

  const activeCount = Math.max(
    list.filter((g) => g.status !== 'declined').length,
    1
  );
  const shareEach = Math.ceil(booking.total / activeCount);
  const paidCount = list.filter((g) => g.status === 'paid').length;
  const collected = list
    .filter((g) => g.status === 'paid')
    .reduce((sum) => sum + shareEach, 0);
  const progressPct = Math.min(100, Math.round((collected / Math.max(booking.total, 1)) * 100));

  const inviteUrl = `${window.location.origin}/?invite=${booking.id.toUpperCase()}`;

  const recomputeShares = (next: RsvpGuest[]) => {
    const count = Math.max(
      next.filter((g) => g.status !== 'declined').length,
      1
    );
    const each = Math.ceil(booking.total / count);
    return next.map((g) => ({
      ...g,
      shareAmount: g.status === 'declined' ? 0 : each,
    }));
  };

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendName.trim()) return;
    const next = recomputeShares([
      ...list,
      { id: uid('r'), name: friendName.trim(), status: 'pending', shareAmount: shareEach },
    ]);
    onUpdateRsvps(booking.id, next);
    setFriendName('');
  };

  const handleChangeStatus = (guestId: string, status: RsvpStatus) => {
    const next = recomputeShares(
      list.map((g) => (g.id === guestId ? { ...g, status } : g))
    );
    onUpdateRsvps(booking.id, next);
  };

  const handleRemove = (guestId: string) => {
    const next = recomputeShares(list.filter((g) => g.id !== guestId));
    onUpdateRsvps(booking.id, next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      // clipboard fallback
    }
    onCopySuccess();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Group Split-Bill & RSVP Tracker"
      maxWidth="max-w-lg"
    >
      <p className="text-xs text-slate-500 dark:text-[#9386A8]">
        {venue.name} · Table {booking.tableLabel} · {fmtMoney(booking.total)} total
      </p>

      {/* Progress summary */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-amber-200/15 dark:bg-[#0B0514]">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold">
            {paidCount} / {activeCount} settled
          </span>
          <span className="font-mono text-sm font-bold tabular-nums text-[#C7721B] dark:text-[#E5B466]">
            {fmtMoney(shareEach)} / guest
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-[#9386A8]">
          {progressPct}% collected ({fmtMoney(Math.min(collected, booking.total))} of{' '}
          {fmtMoney(booking.total)})
        </p>
      </div>

      {/* Shareable Invite Link */}
      <div className="mt-4 flex items-center gap-2">
        <input
          type="text"
          readOnly
          value={inviteUrl}
          className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-600 dark:border-amber-200/15 dark:bg-[#0B0514] dark:text-[#B6A7CA]"
        />
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-[#E5B466] dark:text-[#0B0612]"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy Link
        </button>
      </div>

      {/* Add Guest Form */}
      <form onSubmit={handleAddFriend} className="mt-4 flex gap-2">
        <input
          type="text"
          value={friendName}
          onChange={(e) => setFriendName(e.target.value)}
          placeholder="Add friend's name..."
          className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-amber-200/15 dark:bg-[#0B0514]"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-300 px-3.5 text-xs font-semibold hover:bg-slate-50 dark:border-amber-200/20 dark:hover:bg-white/5"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>

      {/* Roster */}
      <div className="mt-4 max-h-60 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 dark:divide-amber-200/10 dark:border-amber-200/15">
        {list.map((guest) => (
          <div
            key={guest.id}
            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold">{guest.name}</p>
              <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-[#9386A8]">
                {guest.status === 'declined' ? 'AED 0' : fmtMoney(shareEach)}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <select
                value={guest.status}
                onChange={(e) =>
                  handleChangeStatus(guest.id, e.target.value as RsvpStatus)
                }
                aria-label={`RSVP status for ${guest.name}`}
                className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-semibold capitalize dark:border-amber-200/15 dark:bg-[#0B0514]"
              >
                {RSVP_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {guest.id !== 'host' && (
                <button
                  type="button"
                  onClick={() => handleRemove(guest.id)}
                  aria-label={`Remove ${guest.name}`}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="nl-btn-primary mt-5 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl text-sm"
      >
        <Check className="h-4 w-4" />
        Save &amp; Done
      </button>
    </Modal>
  );
}
