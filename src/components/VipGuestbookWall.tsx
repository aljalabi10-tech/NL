import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Diamond,
  Eraser,
  Flame,
  Flower2,
  KeyRound,
  Lock,
  LockOpen,
  MoonStar,
  PenTool,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  AppRoute,
  GuestbookEntry,
  GuestbookStampId,
  User,
  Venue,
} from '../types';
import { getUserClubTier } from '../data/membership';
import { GUESTBOOK_STAMPS, SIGNATURE_INKS } from '../data/guestbook';
import {
  computeSealFingerprint,
  decryptPrivateNote,
  encryptPrivateNote,
  generateHostPassphrase,
} from '../utils/guestbookCrypto';

interface VipGuestbookWallProps {
  venue: Venue;
  user: User | null;
  entries: GuestbookEntry[];
  tableLabel?: string;
  onAddEntry: (entry: GuestbookEntry) => void;
  onDeleteEntry: (entryId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

const STAMP_ICONS: Record<
  GuestbookStampId,
  React.FC<{ className?: string; style?: React.CSSProperties }>
> = {
  gold_crown: Crown,
  arabian_crescent: MoonStar,
  velvet_rose: Flower2,
  vip_diamond: Diamond,
  midnight_flame: Flame,
  oud_crest: Sparkles,
};

function renderStampBadge(stampId: GuestbookStampId, size: 'sm' | 'lg' = 'sm') {
  const meta = GUESTBOOK_STAMPS.find((s) => s.id === stampId) || GUESTBOOK_STAMPS[0];
  const Icon = STAMP_ICONS[stampId] || Crown;
  const dim = size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const iconDim = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border-2 shadow-inner ${dim}`}
      style={{
        backgroundColor: meta.bgTint,
        borderColor: meta.ringColor,
        color: meta.color,
      }}
      title={meta.label}
    >
      <Icon className={iconDim} />
    </div>
  );
}

export const VipGuestbookWall: React.FC<VipGuestbookWallProps> = ({
  venue,
  user,
  entries,
  tableLabel,
  onAddEntry,
  onDeleteEntry,
  onNavigate,
}) => {
  const venueEntries = useMemo(
    () =>
      entries
        .filter((e) => e.venueId === venue.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [entries, venue.id]
  );

  // Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [publicTitle, setPublicTitle] = useState('');
  const [publicNote, setPublicNote] = useState('');
  const [stampId, setStampId] = useState<GuestbookStampId>('gold_crown');
  const [inkColor, setInkColor] = useState<string>(SIGNATURE_INKS[0].hex);
  const [hasSignature, setHasSignature] = useState(false);

  // Real AES-GCM-256 encrypted private note state
  const [enablePrivate, setEnablePrivate] = useState(true);
  const [privateNote, setPrivateNote] = useState('');
  const [passphrase, setPassphrase] = useState(() => generateHostPassphrase());
  const [copiedKey, setCopiedKey] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Per-entry decryption UI state
  const [unlockOpenId, setUnlockOpenId] = useState<string | null>(null);
  const [unlockKeyInput, setUnlockKeyInput] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [decryptedMap, setDecryptedMap] = useState<Record<string, string>>({});

  // Calligraphic Signature Pad ref & pointer state
  const padRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!composerOpen) return;
    const canvas = padRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 480;
    const h = canvas.clientHeight || 132;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, [composerOpen]);

  const getPadPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePadDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastPtRef.current = getPadPoint(e);
    setHasSignature(true);
  };

  const handlePadMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || !lastPtRef.current) return;

    const pt = getPadPoint(e);
    const midX = (lastPtRef.current.x + pt.x) / 2;
    const midY = (lastPtRef.current.y + pt.y) / 2;

    ctx.strokeStyle = inkColor;
    ctx.lineWidth = e.pointerType === 'pen' ? 3.2 : 2.8;
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.quadraticCurveTo(lastPtRef.current.x, lastPtRef.current.y, midX, midY);
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const handlePadUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const clearPad = () => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleCopyKey = async () => {
    try {
      await navigator.clipboard.writeText(passphrase);
      setCopiedKey(true);
      window.setTimeout(() => setCopiedKey(false), 1800);
    } catch {
      setCopiedKey(false);
    }
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNavigate({ name: 'login' });
      return;
    }
    if (!hasSignature) {
      setFormError('Please sign your name inside the calligraphic signature box.');
      return;
    }
    if (enablePrivate && privateNote.trim() && passphrase.trim().length < 4) {
      setFormError('Passphrase must be at least 4 characters to encrypt your private host note.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      const signatureDataUrl = padRef.current?.toDataURL('image/png') || '';
      const isEncrypted = !!(enablePrivate && privateNote.trim());
      const encryptedPayload = isEncrypted
        ? await encryptPrivateNote(privateNote.trim(), passphrase.trim())
        : undefined;

      const fingerprint = await computeSealFingerprint(
        `${venue.id}:${user.id}:${stampId}:${Date.now()}:${publicTitle}`
      );

      const newEntry: GuestbookEntry = {
        id: `gb_${Date.now().toString(36)}`,
        venueId: venue.id,
        authorId: user.id,
        authorName: user.name,
        verifiedTier: getUserClubTier(user),
        tableLabel: tableLabel || 'VIP',
        publicTitle: publicTitle.trim() || `Evening at ${venue.name}`,
        publicNote: publicNote.trim() || undefined,
        stampId,
        signatureDataUrl,
        inkColor,
        isEncrypted,
        encryptedPayload,
        sealFingerprint: fingerprint,
        createdAt: new Date().toISOString(),
      };

      onAddEntry(newEntry);

      // Immediately unlock for the author in this session so they see confirmation cleanly
      if (isEncrypted) {
        setDecryptedMap((prev) => ({ ...prev, [newEntry.id]: privateNote.trim() }));
      }

      setPublicTitle('');
      setPublicNote('');
      setPrivateNote('');
      setHasSignature(false);
      setPassphrase(generateHostPassphrase());
      setComposerOpen(false);
    } catch {
      setFormError('Unable to seal guestbook signature. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecrypt = async (entry: GuestbookEntry) => {
    if (!entry.encryptedPayload) return;
    setUnlockError('');
    const plain = await decryptPrivateNote(entry.encryptedPayload, unlockKeyInput.trim());
    if (plain === null) {
      setUnlockError('Invalid host passphrase — ciphertext remains locked.');
      return;
    }
    setDecryptedMap((prev) => ({ ...prev, [entry.id]: plain }));
    setUnlockOpenId(null);
    setUnlockKeyInput('');
  };

  return (
    <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-amber-200/15 dark:bg-[#120A1E]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-amber-200/12">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.2em] text-[#C7721B] uppercase dark:text-[#E5B466]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Guest Signatures · AES-GCM-256 Sealed Notes
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-[#F4EFFA]">
            VIP Guestbook &amp; Stamp Wall
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#9386A8]">
            Leave your calligraphic signature, stamp the wall with an embossed wax seal, and seal a private encrypted note exclusively for the host.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!user) {
              onNavigate({ name: 'login' });
              return;
            }
            setComposerOpen((prev) => !prev);
          }}
          className="nl-btn-primary inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs font-bold"
        >
          <PenTool className="h-3.5 w-3.5" />
          {composerOpen ? 'Close Composer' : user ? 'Sign Guestbook' : 'Sign In to Sign'}
        </button>
      </div>

      {/* Signature Composer */}
      {composerOpen && (
        <form
          onSubmit={handleSaveEntry}
          className="mt-5 space-y-4 rounded-2xl border border-amber-500/35 bg-[#0F081A] p-5 text-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#F6D797]">
                Seal Your Signature at {venue.name}
              </h3>
              <p className="text-[11px] text-[#B6A7CA]">
                Signing as <strong>{user?.name}</strong>
                {tableLabel ? ` · Table ${tableLabel}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {SIGNATURE_INKS.map((ink) => (
                <button
                  key={ink.id}
                  type="button"
                  onClick={() => setInkColor(ink.hex)}
                  title={ink.label}
                  className={`h-6 w-6 rounded-full border-2 transition-transform ${
                    inkColor === ink.hex ? 'scale-110 border-white' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: ink.hex }}
                />
              ))}
            </div>
          </div>

          {/* Calligraphic Signature Pad */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#B6A7CA]">
              <span className="font-semibold uppercase tracking-wider">
                Draw Signature (Touch or Mouse)
              </span>
              <button
                type="button"
                onClick={clearPad}
                className="inline-flex items-center gap-1 font-semibold text-[#E5B466] hover:underline"
              >
                <Eraser className="h-3 w-3" /> Clear
              </button>
            </div>
            <div className="relative overflow-hidden rounded-xl border border-amber-200/30 bg-[#08040E]">
              <canvas
                ref={padRef}
                onPointerDown={handlePadDown}
                onPointerMove={handlePadMove}
                onPointerUp={handlePadUp}
                onPointerLeave={handlePadUp}
                className="block h-[132px] w-full cursor-crosshair touch-none"
              />
              {!hasSignature && (
                <p className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-lg text-white/20 italic">
                  Sign gracefully here…
                </p>
              )}
              <div className="pointer-events-none absolute right-6 bottom-5 left-6 border-b border-dashed border-amber-200/20" />
            </div>
          </div>

          {/* Digital Stamp Selector */}
          <div>
            <span className="mb-2 block text-[11px] font-semibold tracking-wider text-[#B6A7CA] uppercase">
              Choose Embossed Digital Stamp
            </span>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {GUESTBOOK_STAMPS.map((st) => {
                const Icon = STAMP_ICONS[st.id];
                const active = stampId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStampId(st.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-center transition-all ${
                      active
                        ? 'border-[#E5B466] bg-[#E5B466]/15 text-white'
                        : 'border-white/10 bg-[#08040E] text-[#B6A7CA] hover:border-amber-200/30'
                    }`}
                  >
                    <Icon className="h-4 w-4" style={{ color: st.color }} />
                    <span className="text-[9px] font-semibold leading-tight">{st.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Public Wall Headline + Optional Public Note */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#B6A7CA]">
                Wall Headline
              </label>
              <input
                value={publicTitle}
                onChange={(e) => setPublicTitle(e.target.value)}
                maxLength={64}
                placeholder="e.g. Iconic midnight celebration"
                className="h-10 w-full rounded-xl border border-amber-200/20 bg-[#08040E] px-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#B6A7CA]">
                Public Tribute (Optional)
              </label>
              <input
                value={publicNote}
                onChange={(e) => setPublicNote(e.target.value)}
                maxLength={140}
                placeholder="Visible on the venue signature wall"
                className="h-10 w-full rounded-xl border border-amber-200/20 bg-[#08040E] px-3 text-xs text-white"
              />
            </div>
          </div>

          {/* AES-GCM-256 Encrypted Private Note for Venue Host */}
          <div className="rounded-xl border border-emerald-400/25 bg-emerald-950/25 p-3.5">
            <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-bold text-emerald-200">
              <span className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={enablePrivate}
                  onChange={(e) => setEnablePrivate(e.target.checked)}
                  className="h-4 w-4 accent-emerald-400"
                />
                <Lock className="h-3.5 w-3.5" />
                Attach Private Encrypted Note for Venue Host
              </span>
              <span className="font-mono text-[9px] tracking-wider text-emerald-400 uppercase">
                AES-GCM-256
              </span>
            </label>

            {enablePrivate && (
              <div className="mt-3 space-y-2.5">
                <textarea
                  rows={2}
                  value={privateNote}
                  onChange={(e) => setPrivateNote(e.target.value)}
                  maxLength={320}
                  placeholder="Private message, VIP table request, birthday surprise note, or thank-you encrypted strictly with your host key..."
                  className="w-full rounded-xl border border-emerald-400/20 bg-[#070B0E] px-3 py-2 text-xs text-white placeholder:text-slate-500"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-lg border border-emerald-400/25 bg-[#070B0E] px-2.5 py-1.5">
                    <KeyRound className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <input
                      value={passphrase}
                      onChange={(e) => setPassphrase(e.target.value)}
                      aria-label="Encryption passphrase for private note"
                      className="w-full bg-transparent font-mono text-xs font-bold text-emerald-200 outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyKey}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-950/60 px-2.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/60"
                  >
                    {copiedKey ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey ? 'Copied' : 'Copy Key'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPassphrase(generateHostPassphrase())}
                    className="h-8 rounded-lg border border-white/15 px-2.5 text-[11px] font-semibold text-[#CBBFDB] hover:bg-white/10"
                  >
                    New Key
                  </button>
                </div>
                <p className="text-[10px] leading-snug text-emerald-200/75">
                  Share this key directly with your venue host so only they can decrypt and read your private note.
                </p>
              </div>
            )}
          </div>

          {formError && (
            <p className="text-xs font-semibold text-rose-400">{formError}</p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="h-10 rounded-xl border border-white/15 px-4 text-xs font-semibold text-[#CBBFDB]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 rounded-xl bg-[#E5B466] px-5 text-xs font-bold text-[#0B0612] hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? 'Encrypting & Sealing…' : 'Stamp & Seal Entry'}
            </button>
          </div>
        </form>
      )}

      {/* Signature Wall Gallery */}
      {venueEntries.length === 0 ? (
        <div className="py-12 text-center">
          <Crown className="mx-auto h-8 w-8 text-amber-400/50" />
          <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-[#CBBFDB]">
            Be the first verified guest to sign {venue.name}’s VIP wall.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {venueEntries.map((entry) => {
            const stampMeta =
              GUESTBOOK_STAMPS.find((s) => s.id === entry.stampId) || GUESTBOOK_STAMPS[0];
            const decryptedText = decryptedMap[entry.id];
            const canDelete = user && (user.id === entry.authorId || user.role === 'admin');

            return (
              <article
                key={entry.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAF8F4] p-4 shadow-sm dark:border-amber-200/18 dark:bg-[#0B0514]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {renderStampBadge(entry.stampId)}
                      <div className="min-w-0">
                        <p className="truncate font-display text-base font-bold text-slate-900 dark:text-[#F6F1E7]">
                          {entry.authorName}
                        </p>
                        <p className="truncate text-[11px] font-medium text-slate-500 dark:text-[#9E8FB5]">
                          {entry.verifiedTier ? `${entry.verifiedTier.toUpperCase()} MEMBER` : 'VERIFIED GUEST'}
                          {entry.tableLabel ? ` · Table ${entry.tableLabel}` : ''}
                        </p>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="Delete guestbook signature"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Calligraphic Signature Canvas Display */}
                  <div className="my-3 flex h-[86px] items-center justify-center rounded-xl border border-dashed border-amber-500/25 bg-[#0F081A] px-3">
                    <img
                      src={entry.signatureDataUrl}
                      alt={`${entry.authorName}'s signature`}
                      className="max-h-[76px] w-full object-contain"
                    />
                  </div>

                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-[#F6D797]">
                    {entry.publicTitle}
                  </h4>
                  {entry.publicNote && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#CBBFDB]">
                      {entry.publicNote}
                    </p>
                  )}

                  {/* Encrypted Private Host Vault Box */}
                  {entry.isEncrypted && entry.encryptedPayload && (
                    <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-50/70 p-3 dark:border-emerald-400/25 dark:bg-emerald-950/30">
                      {decryptedText ? (
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-300">
                            <span className="inline-flex items-center gap-1">
                              <LockOpen className="h-3 w-3" /> Decrypted Host Note
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setDecryptedMap((prev) => {
                                  const next = { ...prev };
                                  delete next[entry.id];
                                  return next;
                                })
                              }
                              className="underline"
                            >
                              Re-Lock
                            </button>
                          </div>
                          <p className="mt-1 text-xs font-medium text-emerald-950 dark:text-emerald-100">
                            {decryptedText}
                          </p>
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                              <Lock className="h-3 w-3" />
                              PRIVATE · AES-GCM-256
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setUnlockOpenId(unlockOpenId === entry.id ? null : entry.id);
                                setUnlockError('');
                                setUnlockKeyInput('');
                              }}
                              className="text-[11px] font-bold text-emerald-700 underline dark:text-emerald-300"
                            >
                              {unlockOpenId === entry.id ? 'Cancel' : 'Host Unlock'}
                            </button>
                          </div>
                          {unlockOpenId === entry.id && (
                            <div className="mt-2 space-y-1.5">
                              <div className="flex gap-1.5">
                                <input
                                  type="password"
                                  value={unlockKeyInput}
                                  onChange={(e) => setUnlockKeyInput(e.target.value)}
                                  placeholder="Enter host passphrase"
                                  className="h-8 flex-1 rounded-lg border border-emerald-400/35 bg-white px-2.5 font-mono text-xs text-slate-900 dark:bg-[#070B0E] dark:text-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleDecrypt(entry)}
                                  className="h-8 rounded-lg bg-emerald-600 px-3 text-[11px] font-bold text-white"
                                >
                                  Unlock
                                </button>
                              </div>
                              {unlockError && (
                                <p className="text-[10px] font-semibold text-rose-500">
                                  {unlockError}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Stamp Authenticity Line */}
                <div className="mt-3.5 flex items-center justify-between border-t border-slate-200/80 pt-2.5 text-[10px] text-slate-500 dark:border-white/10 dark:text-[#8E7EA6]">
                  <span className="font-semibold" style={{ color: stampMeta.color }}>
                    {stampMeta.label} Stamp
                  </span>
                  <span className="font-mono tabular-nums">
                    #{entry.sealFingerprint.slice(0, 8)} ·{' '}
                    {new Date(entry.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
