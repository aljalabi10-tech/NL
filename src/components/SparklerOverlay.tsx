import React, { useEffect, useRef, useState } from 'react';
import { Flame, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import type { SparklerConfig, SparklerIntensity, SparklerStyle } from '../types';

export interface SparklerTheme {
  id: SparklerStyle;
  label: string;
  swatch: string;
  core: string;
  mid: string;
  tail: string;
  glow: string;
  textAccent: string;
}

export const SPARKLER_THEMES: Record<SparklerStyle, SparklerTheme> = {
  gold_fountain: {
    id: 'gold_fountain',
    label: 'Champagne Gold',
    swatch: '#E5B466',
    core: '#FFF8DC',
    mid: '#F5C96B',
    tail: '#D97706',
    glow: 'rgba(229, 180, 102, 0.35)',
    textAccent: '#F8DF9F',
  },
  rose_champagne: {
    id: 'rose_champagne',
    label: 'Rosé Diamond',
    swatch: '#F472B6',
    core: '#FFF1F7',
    mid: '#F472B6',
    tail: '#F59E0B',
    glow: 'rgba(244, 114, 182, 0.35)',
    textAccent: '#FBCFE8',
  },
  emerald_oasis: {
    id: 'emerald_oasis',
    label: 'Emerald Mirage',
    swatch: '#34D399',
    core: '#ECFDF5',
    mid: '#34D399',
    tail: '#E5B466',
    glow: 'rgba(52, 211, 153, 0.32)',
    textAccent: '#A7F3D0',
  },
  royal_violet: {
    id: 'royal_violet',
    label: 'Royal Amethyst',
    swatch: '#C084FC',
    core: '#FAF5FF',
    mid: '#C084FC',
    tail: '#F59E0B',
    glow: 'rgba(192, 132, 252, 0.35)',
    textAccent: '#E9D5FF',
  },
};

export const INTENSITY_PARAMS: Record<
  SparklerIntensity,
  { label: string; spawnRate: number; speedMult: number; crackleProb: number }
> = {
  elegant: { label: 'Elegant', spawnRate: 4, speedMult: 0.78, crackleProb: 0.08 },
  showstopper: { label: 'Showstopper', spawnRate: 8, speedMult: 1.0, crackleProb: 0.16 },
  legendary: { label: 'Legendary', spawnRate: 13, speedMult: 1.24, crackleProb: 0.25 },
};

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  tone: 'core' | 'mid' | 'tail';
  prevX: number;
  prevY: number;
}

interface SparklerCanvasProps {
  config: SparklerConfig;
  className?: string;
  compact?: boolean;
}

export const SparklerCanvas: React.FC<SparklerCanvasProps> = ({
  config,
  className = '',
  compact = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = SPARKLER_THEMES[config.style] || SPARKLER_THEMES.gold_fountain;
    const params = INTENSITY_PARAMS[config.intensity] || INTENSITY_PARAMS.showstopper;
    const bottleCount = Math.max(1, Math.min(4, config.bottleCount || 2));

    let particles: SparkParticle[] = [];
    let rafId = 0;
    let frame = 0;

    const spawnBurst = (ox: number, oy: number, count: number, boost = 1) => {
      for (let i = 0; i < count; i++) {
        // Fan upward like real bottle cold-spark fountains
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.92;
        const speed = (compact ? 1.8 : 3.4) * (0.45 + Math.random() * 0.95) * params.speedMult * boost;
        const toneRoll = Math.random();
        const tone: SparkParticle['tone'] =
          toneRoll > 0.68 ? 'core' : toneRoll > 0.32 ? 'mid' : 'tail';
        particles.push({
          x: ox + (Math.random() - 0.5) * 4,
          y: oy,
          prevX: ox,
          prevY: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: (compact ? 28 : 44) + Math.random() * (compact ? 26 : 38),
          size: (compact ? 1.2 : 1.8) + Math.random() * (compact ? 1.5 : 2.3),
          tone,
        });
      }
    };

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = canvas.clientWidth || 320;
      const ch = canvas.clientHeight || 160;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Soft dark trail fade for streaking spark glow
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(9, 4, 16, 0.24)';
      ctx.fillRect(0, 0, cw, ch);

      // Compute bottle sparkler emitter positions along lower arc
      const emitters: Array<{ x: number; y: number }> = [];
      for (let b = 0; b < bottleCount; b++) {
        const frac = bottleCount === 1 ? 0.5 : (b + 0.85) / (bottleCount + 0.7);
        const ex = cw * frac;
        const arcLift = Math.sin(frac * Math.PI) * (compact ? 10 : 28);
        const ey = ch - (compact ? 18 : 68) - arcLift;
        emitters.push({ x: ex, y: ey });

        // Draw subtle bottle neck silhouette beneath each sparkler
        ctx.fillStyle = 'rgba(20, 12, 32, 0.82)';
        const bw = compact ? 8 : 16;
        const bh = compact ? 24 : 58;
        ctx.beginPath();
        ctx.roundRect(ex - bw / 2, ey + 2, bw, bh, 3);
        ctx.fill();
        ctx.fillStyle = theme.mid;
        ctx.fillRect(ex - bw * 0.42, ey + 4, bw * 0.84, compact ? 4 : 8);
      }

      // Spawn continuous cold-spark fountain particles
      const baseSpawn = compact
        ? Math.max(1, Math.round(params.spawnRate * 0.45))
        : Math.max(2, Math.round(params.spawnRate * (0.9 / Math.sqrt(bottleCount))));

      emitters.forEach((em) => {
        spawnBurst(em.x, em.y, baseSpawn);
        if (Math.random() < params.crackleProb) {
          spawnBurst(em.x, em.y - (compact ? 10 : 20), Math.round(baseSpawn * 1.4), 1.35);
        }

        // Bright glowing nozzle halo at bottle lip
        const halo = ctx.createRadialGradient(em.x, em.y, 1, em.x, em.y, compact ? 22 : 48);
        halo.addColorStop(0, theme.core);
        halo.addColorStop(0.35, theme.glow);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(em.x, em.y, compact ? 22 : 48, 0, Math.PI * 2);
        ctx.fill();
      });

      // Cap total particles for crisp 60fps
      if (particles.length > (compact ? 420 : 950)) {
        particles = particles.slice(particles.length - (compact ? 420 : 950));
      }

      // Additive spark streaks
      ctx.globalCompositeOperation = 'lighter';
      const gravity = compact ? 0.065 : 0.095;
      const alive: SparkParticle[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.vy += gravity;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.life += 1;

        if (p.life >= p.maxLife || p.y > ch + 20) continue;
        alive.push(p);

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        const col = p.tone === 'core' ? theme.core : p.tone === 'mid' ? theme.mid : theme.tail;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = col;
        ctx.lineWidth = p.size * (0.4 + alpha * 0.6);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Occasional diamond twinkle star on young core embers
        if (p.tone === 'core' && alpha > 0.45 && (i + frame) % 7 === 0) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      particles = alive;
      frame += 1;

      rafId = window.requestAnimationFrame(render);
    };

    // Prime canvas dark background cleanly
    ctx.fillStyle = '#090410';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    render();

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [config.style, config.intensity, config.bottleCount, compact]);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} />;
};

interface SparklerOverlayProps {
  open: boolean;
  config: SparklerConfig;
  venueName: string;
  tableLabel?: string;
  onClose: () => void;
}

/**
 * Full-screen digital bottle-service sparkler parade celebration overlay.
 */
export const SparklerOverlay: React.FC<SparklerOverlayProps> = ({
  open,
  config,
  venueName,
  tableLabel,
  onClose,
}) => {
  const [crackleAudio, setCrackleAudio] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setCrackleAudio(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Optional delicate procedural sparkler crackle audio
  useEffect(() => {
    if (!open || !crackleAudio) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      timerRef.current = window.setInterval(() => {
        if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') return;
        const now = audioCtxRef.current.currentTime;
        const len = Math.floor(audioCtxRef.current.sampleRate * 0.045);
        const buf = audioCtxRef.current.createBuffer(1, len, audioCtxRef.current.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
        }
        const src = audioCtxRef.current.createBufferSource();
        src.buffer = buf;
        const bp = audioCtxRef.current.createBiquadFilter();
        bp.type = 'highpass';
        bp.frequency.setValueAtTime(2800 + Math.random() * 3400, now);
        const g = audioCtxRef.current.createGain();
        g.gain.setValueAtTime(0.055 + Math.random() * 0.045, now);
        src.connect(bp);
        bp.connect(g);
        g.connect(audioCtxRef.current.destination);
        src.start(now);
      }, 95);
    } catch {
      setCrackleAudio(false);
    }

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [open, crackleAudio]);

  if (!open) return null;

  const theme = SPARKLER_THEMES[config.style] || SPARKLER_THEMES.gold_fountain;
  const displayMessage = (config.message || 'VIP BOTTLE SERVICE').trim().toUpperCase();

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-[#090410]"
      role="dialog"
      aria-modal="true"
      aria-label="Digital sparkler celebration parade"
    >
      <SparklerCanvas config={config} className="absolute inset-0" />

      {/* Subtle Arabian corner gold frame accents */}
      <div className="pointer-events-none fixed inset-6 sm:inset-10">
        <div className="absolute top-0 left-0 h-9 w-9 border-t border-l" style={{ borderColor: theme.swatch }} />
        <div className="absolute top-0 right-0 h-9 w-9 border-t border-r" style={{ borderColor: theme.swatch }} />
        <div className="absolute bottom-0 left-0 h-9 w-9 border-b border-l" style={{ borderColor: theme.swatch }} />
        <div className="absolute right-0 bottom-0 h-9 w-9 border-r border-b" style={{ borderColor: theme.swatch }} />
      </div>

      {/* Top Controls */}
      <div className="fixed top-5 right-5 z-20 flex items-center gap-2 sm:top-7 sm:right-7">
        <button
          type="button"
          onClick={() => setCrackleAudio((prev) => !prev)}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-black/55 px-3 text-xs font-semibold text-white hover:bg-black/75"
        >
          {crackleAudio ? <Volume2 className="h-4 w-4 text-[#E5B466]" /> : <VolumeX className="h-4 w-4" />}
          {crackleAudio ? 'Sparkle Audio On' : 'Sound Off'}
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sparkler celebration"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/55 text-white hover:bg-black/75"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Center Luxury Bottle-Service Marquee Message */}
      <div className="pointer-events-none relative z-10 -mt-12 max-w-4xl px-6 text-center">
        <div
          className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold tracking-[0.26em] uppercase"
          style={{
            borderColor: `${theme.swatch}66`,
            backgroundColor: 'rgba(12,6,20,0.65)',
            color: theme.textAccent,
          }}
        >
          <Flame className="h-3.5 w-3.5" style={{ color: theme.swatch }} />
          {venueName}
          {tableLabel ? ` · TABLE ${tableLabel}` : ''}
        </div>

        <h2
          className="font-display text-4xl font-bold tracking-[0.06em] text-white sm:text-6xl md:text-7xl"
          style={{
            textShadow: `0 0 28px ${theme.glow}, 0 0 64px ${theme.glow}`,
            color: theme.core,
          }}
        >
          {displayMessage}
        </h2>

        <p
          className="mt-4 inline-flex items-center gap-2 font-mono text-xs tracking-[0.22em] uppercase"
          style={{ color: theme.textAccent }}
        >
          <Sparkles className="h-3.5 w-3.5" style={{ color: theme.swatch }} />
          {config.bottleCount}× {theme.label} Fountains · {INTENSITY_PARAMS[config.intensity].label}
        </p>
      </div>

      {/* Hold-up tip */}
      <div className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2 text-center">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-amber-200/30 bg-black/60 px-5 py-2 text-xs font-semibold text-white hover:bg-black/80"
        >
          Done · Return to Booking
        </button>
      </div>
    </div>
  );
};
