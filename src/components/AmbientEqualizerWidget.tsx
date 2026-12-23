import React, { useEffect, useRef, useState } from 'react';
import { Music2, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import {
  EQ_BANDS,
  EQ_PRESETS,
  EqPresetId,
  GENRE_QUICK_PRESETS,
  SoundscapeMood,
  VenueSoundscapeEngine,
} from '../utils/soundscape';

interface AmbientEqualizerWidgetProps {
  engineRef: React.RefObject<VenueSoundscapeEngine | null>;
  playing: boolean;
  moodLabel: string;
  activeGenre: SoundscapeMood;
  onSelectGenre: (genre: SoundscapeMood) => void;
}

export const AmbientEqualizerWidget: React.FC<AmbientEqualizerWidgetProps> = ({
  engineRef,
  playing,
  moodLabel,
  activeGenre,
  onSelectGenre,
}) => {
  const [open, setOpen] = useState(false);
  const [gains, setGains] = useState<number[]>([0, 0, 0, 0, 0]);
  const [activePreset, setActivePreset] = useState<EqPresetId | 'custom'>('flat');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const miniBarsRef = useRef<HTMLDivElement | null>(null);

  // Sync gains into engine whenever user adjusts sliders or toggles playback
  useEffect(() => {
    engineRef.current?.setAllBandGains(gains);
  }, [gains, engineRef, playing]);

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Animate real-time frequency spectrum inside popover + compact mini bars
  useEffect(() => {
    let rafId = 0;
    let bins = new Uint8Array(new ArrayBuffer(64));

    const draw = () => {
      const engine = engineRef.current;
      let hasLive = false;
      if (engine && playing) {
        const count = engine.getFrequencyBinCount();
        if (bins.length !== count) {
          bins = new Uint8Array(new ArrayBuffer(count));
        }
        hasLive = engine.getSpectrumData(bins);
      }

      // 1) Update compact 5-bar indicator on trigger button
      const miniEl = miniBarsRef.current;
      if (miniEl) {
        const children = miniEl.children;
        for (let i = 0; i < children.length; i++) {
          const bar = children[i] as HTMLElement;
          let h = 22;
          if (hasLive) {
            const sampleIdx = Math.min(bins.length - 1, Math.floor((i / 5) * (bins.length * 0.65)));
            const v = bins[sampleIdx] / 255;
            h = Math.max(18, Math.min(100, Math.round(v * 100)));
          } else {
            // Reflect band gain offset when idle
            h = Math.max(18, Math.min(85, 36 + (gains[i] || 0) * 3));
          }
          bar.style.height = `${h}%`;
        }
      }

      // 2) Draw full spectrum canvas inside popover when open
      const canvas = canvasRef.current;
      if (open && canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const cw = canvas.clientWidth || 260;
          const ch = canvas.clientHeight || 68;
          if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
            canvas.width = Math.round(cw * dpr);
            canvas.height = Math.round(ch * dpr);
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, cw, ch);

          // Subtle horizontal guide lines
          ctx.strokeStyle = 'rgba(229,180,102,0.12)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, ch * 0.5);
          ctx.lineTo(cw, ch * 0.5);
          ctx.stroke();

          const barCount = 24;
          const gap = 3;
          const bw = (cw - gap * (barCount - 1)) / barCount;

          for (let i = 0; i < barCount; i++) {
            const ratio = i / (barCount - 1);
            let mag = 0.14;
            if (hasLive) {
              const binIdx = Math.min(bins.length - 1, Math.floor(ratio * (bins.length * 0.72)));
              mag = Math.max(0.08, bins[binIdx] / 255);
            } else {
              // Smooth preview curve reflecting the user's 5-band EQ shape
              const bandPos = ratio * (EQ_BANDS.length - 1);
              const lo = Math.floor(bandPos);
              const hi = Math.min(EQ_BANDS.length - 1, lo + 1);
              const frac = bandPos - lo;
              const interpDb = gains[lo] * (1 - frac) + gains[hi] * frac;
              mag = Math.max(0.08, Math.min(0.95, 0.42 + interpDb * 0.036));
            }
            const bh = Math.max(4, mag * (ch - 10));
            const x = i * (bw + gap);
            const y = ch - bh - 4;

            const grad = ctx.createLinearGradient(0, y, 0, ch);
            if (hasLive) {
              grad.addColorStop(0, '#FBE2A7');
              grad.addColorStop(0.55, '#E5B466');
              grad.addColorStop(1, '#9E6120');
            } else {
              grad.addColorStop(0, 'rgba(229,180,102,0.55)');
              grad.addColorStop(1, 'rgba(158,97,32,0.25)');
            }
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.roundRect(x, y, bw, bh, 2);
            ctx.fill();
          }
        }
      }

      if (playing || open) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [engineRef, playing, open, gains]);

  const handleBandChange = (index: number, value: number) => {
    setActivePreset('custom');
    setGains((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const applyPreset = (presetId: EqPresetId) => {
    const preset = EQ_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(preset.id);
    setGains([...preset.gains]);
  };

  const resetFlat = () => applyPreset('flat');

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Open multi-band audio equalizer"
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors ${
          open
            ? 'bg-[#E5B466] text-[#0B0612]'
            : 'bg-white/10 text-white hover:bg-white/20'
        }`}
      >
        <div
          ref={miniBarsRef}
          className="flex h-3.5 w-4 items-end justify-between gap-[1.5px]"
          aria-hidden="true"
        >
          {[0, 1, 2, 3, 4].map((idx) => (
            <span
              key={idx}
              className={`w-[2px] rounded-full transition-[height] duration-100 ${
                open ? 'bg-[#0B0612]' : playing ? 'bg-[#E5B466]' : 'bg-white/70'
              }`}
              style={{ height: '36%' }}
            />
          ))}
        </div>
        <SlidersHorizontal className="h-3 w-3 sm:hidden" />
        <span className="hidden text-[11px] font-bold tracking-wide sm:inline">EQ</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Multi-band ambient equalizer"
          className="absolute right-0 z-40 mt-2.5 w-[296px] rounded-2xl border border-amber-200/30 bg-[#0D0717]/95 p-4 text-white shadow-2xl backdrop-blur-md sm:w-[320px]"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#E5B466] uppercase">
                5-Band Lounge EQ
              </p>
              <p className="mt-0.5 text-xs text-[#CBBFDB]">
                {moodLabel} · {playing ? 'Live Output' : 'Adjust curve & play'}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetFlat}
                title="Reset EQ flat"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#B6A7CA] hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close equalizer"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#B6A7CA] hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Quick-Select Genre Presets */}
          <div className="mt-3">
            <p className="mb-1.5 flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#B6A7CA] uppercase">
              <Music2 className="h-3 w-3 text-[#E5B466]" />
              Genre Mood
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {GENRE_QUICK_PRESETS.map((g) => {
                const selected = activeGenre === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onSelectGenre(g.id)}
                    className={`rounded-lg border px-1.5 py-1.5 text-center text-[10px] font-bold transition-colors ${
                      selected
                        ? 'border-[#E5B466] bg-[#E5B466] text-[#0B0612]'
                        : 'border-white/15 bg-white/5 text-[#E4DAF0] hover:border-amber-200/40'
                    }`}
                  >
                    <span className="block truncate">{g.shortLabel}</span>
                    <span className={`font-mono text-[9px] font-medium ${selected ? 'text-[#0B0612]/80' : 'text-[#9386A8]'}`}>
                      {g.bpm} BPM
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Frequency Spectrum Visualizer */}
          <div className="mt-3 overflow-hidden rounded-xl border border-amber-200/15 bg-[#07030D] px-2 pt-2 pb-1">
            <canvas ref={canvasRef} className="block h-[66px] w-full" />
          </div>

          {/* Preset Chips */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {EQ_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors ${
                  activePreset === preset.id
                    ? 'border-[#E5B466] bg-[#E5B466] text-[#0B0612]'
                    : 'border-white/10 bg-white/5 text-[#CBBFDB] hover:border-amber-200/35 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* 5 Vertical EQ Band Sliders */}
          <div className="mt-4 grid grid-cols-5 gap-1.5">
            {EQ_BANDS.map((band, idx) => {
              const val = gains[idx] ?? 0;
              return (
                <div key={band.id} className="flex flex-col items-center">
                  <span className="font-mono text-[10px] font-semibold text-[#E5B466] tabular-nums">
                    {val > 0 ? `+${val}` : val}
                  </span>
                  <div className="relative my-2 flex h-24 w-7 items-center justify-center">
                    <div className="h-full w-1 rounded-full bg-white/15" />
                    <div
                      className="pointer-events-none absolute w-1 rounded-full bg-[#E5B466]"
                      style={{
                        bottom: val >= 0 ? '50%' : `${50 + (val / 12) * 50}%`,
                        height: `${(Math.abs(val) / 12) * 50}%`,
                      }}
                    />
                    <input
                      type="range"
                      min={-12}
                      max={12}
                      step={1}
                      value={val}
                      onChange={(e) => handleBandChange(idx, Number(e.target.value))}
                      aria-label={`${band.label} equalizer gain in decibels`}
                      className="absolute h-6 w-24 -rotate-90 cursor-pointer appearance-none bg-transparent accent-[#E5B466]"
                    />
                  </div>
                  <span className="font-mono text-[10px] font-medium text-[#B6A7CA]">
                    {band.label}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-2.5 text-center font-mono text-[9px] tracking-wider text-[#8E7EA6] uppercase">
            −12 dB &nbsp;·&nbsp; Real-Time Biquad Filter &nbsp;·&nbsp; +12 dB
          </p>
        </div>
      )}
    </div>
  );
};
