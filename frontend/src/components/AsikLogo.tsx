import { useId } from 'react'

export interface AsikLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  showText?: boolean
  showSubtitle?: boolean
  subtitle?: string
  className?: string
}

const SIZE_MAP: Record<string, { icon: number; title: string; sub: string }> = {
  xs: { icon: 16, title: 'text-xs', sub: 'text-[8px]' },
  sm: { icon: 24, title: 'text-sm', sub: 'text-[9px]' },
  md: { icon: 34, title: 'text-base sm:text-lg', sub: 'text-[10px]' },
  lg: { icon: 44, title: 'text-xl sm:text-2xl', sub: 'text-[11px]' },
  xl: { icon: 56, title: 'text-3xl', sub: 'text-xs' },
}

export default function AsikLogo({
  size = 'md',
  showText = true,
  showSubtitle = false,
  subtitle = 'Arena Simulasi Interaksi & Komunikasi',
  className = '',
}: AsikLogoProps) {
  const uid = useId().replace(/:/g, '')
  const backBubbleGradId = `asik-back-${uid}`
  const frontBubbleGradId = `asik-front-${uid}`
  const accentGradId = `asik-accent-${uid}`

  const resolved =
    typeof size === 'number'
      ? { icon: size, title: 'text-base', sub: 'text-[10px]' }
      : SIZE_MAP[size] ?? SIZE_MAP.md

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={resolved.icon}
        height={resolved.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_4px_12px_rgba(6,182,212,0.28)]"
      >
        <defs>
          <linearGradient id={backBubbleGradId} x1="6" y1="7" x2="45" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
          <linearGradient id={frontBubbleGradId} x1="23" y1="22" x2="58" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={accentGradId} x1="37" y1="27" x2="44" y2="47" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>

        {/* Primary Speech Bubble (Top-Left: Cyan -> Indigo) */}
        <path
          d="M16 7H35C40.5228 7 45 11.4772 45 17V27C45 32.5228 40.5228 37 35 37H19.8L10.8 43.2C9.6 44.03 8 43.17 8 41.72V35.4C6.74 33.78 6 31.74 6 29.5V17C6 11.4772 10.4772 7 16 7Z"
          fill={`url(#${backBubbleGradId})`}
        />

        {/* Dialogue / Communication Dots inside Primary Bubble */}
        <circle cx="15.5" cy="17.5" r="2.4" fill="#FFFFFF" fillOpacity="0.95" />
        <circle cx="23.5" cy="17.5" r="2.4" fill="#FFFFFF" fillOpacity="0.95" />
        <circle cx="31.5" cy="17.5" r="2.4" fill="#FFFFFF" fillOpacity="0.95" />

        {/* Interacting Speech Bubble (Bottom-Right: Indigo -> Violet) */}
        <path
          d="M32 22H49C53.9706 22 58 26.0294 58 31V42C58 44.18 57.22 46.18 55.93 47.74V54.72C55.93 56.17 54.33 57.03 53.13 56.2L44.2 50H32C27.0294 50 23 45.9706 23 41V31C23 26.0294 27.0294 22 32 22Z"
          fill={`url(#${frontBubbleGradId})`}
          stroke="#FFFFFF"
          strokeOpacity="0.32"
          strokeWidth="1.6"
        />

        {/* Bold Amber Exclamation Mark (!) representing ASIK! */}
        <rect x="37.8" y="27.2" width="5.4" height="11.2" rx="2.7" fill={`url(#${accentGradId})`} />
        <circle cx="40.5" cy="43.5" r="2.9" fill={`url(#${accentGradId})`} />
      </svg>

      {showText && (
        <span className="flex flex-col leading-none">
          <span className={`font-bold tracking-tight text-slate-900 dark:text-white ${resolved.title}`}>
            ASIK
            <span className="text-[#F59E0B]">!</span>
          </span>
          {showSubtitle && (
            <span className={`mt-0.5 font-mono tracking-wide text-slate-500 dark:text-slate-400 ${resolved.sub}`}>
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
