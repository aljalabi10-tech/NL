import type { LucideIcon } from 'lucide-react';

/** Subtle ornate Arabian 8-point geometric diamond divider */
export function ArabianDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C79338]/40 to-[#C79338]/70 dark:via-[#E5B466]/35 dark:to-[#E5B466]/70" />
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        className="shrink-0 text-[#B8791E] dark:text-[#E5B466]"
      >
        <path
          d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
          stroke="currentColor"
          strokeWidth="1.4"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C79338]/40 to-[#C79338]/70 dark:via-[#E5B466]/35 dark:to-[#E5B466]/70" />
    </div>
  );
}

/** Refined metallic-trimmed icon badge for luxury cards & headings */
export function LuxuryIconBadge({
  icon: Icon,
  size = 'md',
}: {
  icon: LucideIcon;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'sm'
      ? 'h-8 w-8 rounded-lg'
      : size === 'lg'
        ? 'h-12 w-12 rounded-2xl'
        : 'h-10 w-10 rounded-xl';
  const iconDims =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border border-[#C79338]/35 bg-gradient-to-br from-[#FBF2DF] via-[#F2E0BD] to-[#E5C98B] text-[#6E440C] shadow-xs dark:border-[#E5B466]/35 dark:from-[#2B1B0F] dark:via-[#1E1226] dark:to-[#130A1E] dark:text-[#F4D186] ${dims}`}
    >
      <Icon className={iconDims} strokeWidth={1.75} />
    </span>
  );
}
