/** Wordmark Powstats: icono P+barras y «Pow» destacado con el degradado de marca. */
export function BrandIcon({ className = "h-6 w-6 sm:h-7 sm:w-7" }: { className?: string }) {
  return (
    <svg className={`dv-logo shrink-0 ${className}`} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="powmark-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset={0.55} stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#powmark-g)" />
      <path
        fill="#fff"
        d="M15 12.5h18.1c9.05 0 14.9 5.25 14.9 13.6 0 8.4-5.85 13.65-14.9 13.65H23.7V51.5H15V12.5zm8.7 7.8v11.65h9c4.05 0 6.45-2.1 6.45-5.8 0-3.7-2.4-5.85-6.45-5.85h-9z"
      />
      <rect x="44.2" y="42.2" width="4.4" height="9.3" rx="1.1" fill="#fff" />
      <rect x="50.2" y="35.6" width="4.4" height="15.9" rx="1.1" fill="#fff" />
    </svg>
  );
}

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display inline-flex items-center gap-1.5 text-[1.15rem] font-bold tracking-tight text-text sm:gap-2 sm:text-xl ${className}`}>
      <BrandIcon />
      <span className="leading-none">
        <span className="dv-grad">Pow</span>
        <span>stats</span>
      </span>
    </span>
  );
}
