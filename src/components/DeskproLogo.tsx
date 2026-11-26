interface DeskproLogoProps {
  variant?: 'crimson' | 'white';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function DeskproLogo({
  variant = 'crimson',
  size = 'md',
  showWordmark = true,
}: DeskproLogoProps) {
  const iconBox =
    size === 'lg' ? 'w-16 h-16 rounded-2xl' : size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl';
  const svgSize = size === 'lg' ? 36 : size === 'sm' ? 18 : 22;
  const textSize =
    size === 'lg' ? 'text-4xl tracking-[-0.04em]' : size === 'sm' ? 'text-lg tracking-[-0.03em]' : 'text-xl tracking-[-0.03em]';

  const bgClass = variant === 'white' ? 'bg-white text-[#E23744]' : 'bg-[#E23744] text-white';
  const wordmarkClass = variant === 'white' ? 'text-white' : 'text-[#1C1C1C]';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className={`${iconBox} ${bgClass} flex items-center justify-center shadow-sm shrink-0`}>
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Minimalist cloche + speed platter mark forming a stylized 'D' */}
          <path
            d="M7 18C7 12.4772 11.4772 8 17 8C22.5228 8 27 12.4772 27 18H7Z"
            fill="currentColor"
          />
          <circle cx="17" cy="6" r="2" fill="currentColor" />
          <rect x="4" y="20.5" width="24" height="3" rx="1.5" fill="currentColor" />
          <path
            d="M11 26H21"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      </div>
      {showWordmark && (
        <span className={`font-display font-extrabold whitespace-nowrap ${textSize} ${wordmarkClass}`}>
          Deskpro
        </span>
      )}
    </div>
  );
}
