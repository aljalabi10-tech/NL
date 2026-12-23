import { useEffect, useState } from 'react';

interface BrandMarkProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

/** Recreated inline SVG logo mark from the original NIGHTLIFE prototype */
export function BrandMark({ size = 34, animated = false, className = '' }: BrandMarkProps) {
  const strokeCls = animated ? 'nl-draw' : '';
  const delayCls = animated ? 'nl-draw nl-draw-delay' : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        className={strokeCls}
        d="M 40 60 L 60 60 L 70 50 L 80 70 L 100 30 L 120 70 L 130 50 L 140 60 L 160 60"
        stroke="#D9A356"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        className={strokeCls}
        x1="100"
        y1="30"
        x2="100"
        y2="70"
        stroke="#D9A356"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line
        className={delayCls}
        x1="40"
        y1="70"
        x2="160"
        y2="70"
        stroke="#D9A356"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        className={delayCls}
        d="M 40 70 L 160 70 L 100 140 Z"
        fill="#4B1468"
        fillOpacity="0.72"
        stroke="#D9A356"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        className={delayCls}
        d="M 85 140 L 85 180 L 65 190 L 135 190 L 115 180 L 115 140"
        fill="none"
        stroke="#D9A356"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <line
        className={delayCls}
        x1="65"
        y1="190"
        x2="135"
        y2="190"
        stroke="#D9A356"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <line
        className={delayCls}
        x1="135"
        y1="70"
        x2="152"
        y2="52"
        stroke="#D9A356"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle
        cx="135"
        cy="65"
        r="7"
        fill="#155B44"
        stroke="#D9A356"
        strokeWidth="2.5"
      />
      <path
        d="M 85 110 C 85 90, 115 90, 115 110 C 115 125, 108 130, 100 140 C 92 130, 85 125, 85 110 Z"
        fill="#155B44"
        stroke="#D9A356"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="94" cy="108" r="4" fill="#0B0612" />
      <circle cx="106" cy="108" r="4" fill="#0B0612" />
      <path d="M 98 118 L 102 118 L 100 123 Z" fill="#0B0612" />
      <line x1="92" y1="128" x2="108" y2="128" stroke="#D9A356" strokeWidth="2" />
    </svg>
  );
}

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 1500);
    const doneTimer = setTimeout(onDone, 2000);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <button
      type="button"
      onClick={() => {
        setFading(true);
        setTimeout(onDone, 240);
      }}
      aria-label="Skip welcome animation"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0D0716] transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <BrandMark size={160} animated />
      <div className="nl-fade-in mt-5 font-display text-2xl font-extrabold tracking-[0.18em] text-[#F4EFFA]">
        NIGHT<span className="text-[#E5B466]">LIFE</span>
      </div>
      <div
        className="nl-fade-in mt-1.5 text-xs font-medium tracking-[0.22em] text-[#B6A7CA]"
        style={{ animationDelay: '0.25s' }}
      >
        Book the Night
      </div>
    </button>
  );
}
