import { motion } from 'framer-motion'

const INK = '#1A2347'

/* ───────────────────────── 1. AURA LAYER (Behind Portal & Mascot) ───────────────────────── */
export function CosmeticAura({ auraId, reduceMotion = false }) {
  if (!auraId || auraId === 'aura_none') return null

  switch (auraId) {
    case 'aura_mint':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="63" fill="#1CE3C8" fillOpacity="0.14" />
          <motion.circle
            cx="60"
            cy="60"
            r="60"
            fill="none"
            stroke="#1CE3C8"
            strokeWidth="2.6"
            strokeDasharray="10 6"
            style={{ transformOrigin: '60px 60px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={reduceMotion ? undefined : { duration: 16, repeat: Infinity, ease: 'linear' }}
          />
          <circle cx="60" cy="60" r="65" fill="none" stroke="#5EEAD4" strokeWidth="1.2" strokeOpacity="0.65" />
        </g>
      )

    case 'aura_solar':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="63" fill="#F59E0B" fillOpacity="0.16" />
          <motion.g
            style={{ transformOrigin: '60px 60px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={reduceMotion ? undefined : { duration: 22, repeat: Infinity, ease: 'linear' }}
          >
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="60"
                y1="-6"
                x2="60"
                y2="3"
                stroke={deg % 60 === 0 ? '#F59E0B' : '#FBBF24'}
                strokeWidth={deg % 60 === 0 ? '3.2' : '2'}
                strokeLinecap="round"
                transform={`rotate(${deg} 60 60)`}
              />
            ))}
          </motion.g>
          <circle cx="60" cy="60" r="59" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeOpacity="0.85" />
        </g>
      )

    case 'aura_starlight':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="62" fill="#6366F1" fillOpacity="0.14" />
          <ellipse
            cx="60"
            cy="60"
            rx="66"
            ry="24"
            fill="none"
            stroke="#818CF8"
            strokeWidth="2"
            strokeDasharray="6 5"
            transform="rotate(-24 60 60)"
          />
          <motion.g
            style={{ transformOrigin: '60px 60px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: -360 }}
            transition={reduceMotion ? undefined : { duration: 18, repeat: Infinity, ease: 'linear' }}
          >
            <path d="M 60 -6 L 62 0 L 68 2 L 62 4 L 60 10 L 58 4 L 52 2 L 58 0 Z" fill="#FBBF24" />
            <path d="M 118 82 L 119.5 86 L 123.5 87.5 L 119.5 89 L 118 93 L 116.5 89 L 112.5 87.5 L 116.5 86 Z" fill="#38BDF8" />
            <path d="M 4 36 L 5.5 40 L 9.5 41.5 L 5.5 43 L 4 47 L 2.5 43 L -1.5 41.5 L 2.5 40 Z" fill="#F472B6" />
          </motion.g>
        </g>
      )

    case 'aura_prism':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="65" fill="#EC4899" fillOpacity="0.1" />
          <motion.g
            style={{ transformOrigin: '60px 60px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={reduceMotion ? undefined : { duration: 14, repeat: Infinity, ease: 'linear' }}
          >
            <path d="M 60 -3 A 63 63 0 0 1 123 60" fill="none" stroke="#1CE3C8" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 123 60 A 63 63 0 0 1 60 123" fill="none" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M 60 123 A 63 63 0 0 1 -3 60" fill="none" stroke="#EC4899" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M -3 60 A 63 63 0 0 1 60 -3" fill="none" stroke="#3B5BFF" strokeWidth="3.5" strokeLinecap="round" />
          </motion.g>
        </g>
      )

    case 'aura_spark':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="64" fill="#3B5BFF" fillOpacity="0.16" />
          <circle cx="60" cy="60" r="60" fill="none" stroke="#3B5BFF" strokeWidth="2.5" strokeOpacity="0.8" />
          <motion.g
            animate={reduceMotion ? undefined : { opacity: [0.65, 1, 0.7] }}
            transition={reduceMotion ? undefined : { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M 10 20 L 2 32 L 10 31 L 5 42" fill="none" stroke="#1CE3C8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 110 18 L 118 30 L 110 29 L 115 40" fill="none" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 16 96 L 7 104 L 14 106 L 9 115" fill="none" stroke="#6F6EFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 104 94 L 113 102 L 106 105 L 111 114" fill="none" stroke="#1CE3C8" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </g>
      )

    case 'aura_sakura':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="63" fill="#F472B6" fillOpacity="0.14" />
          <circle cx="60" cy="60" r="60" fill="none" stroke="#F9A8D4" strokeWidth="2.2" strokeDasharray="8 6" />
          <motion.g
            style={{ transformOrigin: '60px 60px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={reduceMotion ? undefined : { duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <ellipse cx="60" cy="-2" rx="5.5" ry="3" fill="#F9A8D4" transform="rotate(-24 60 -2)" />
            <ellipse cx="120" cy="76" rx="5" ry="2.8" fill="#FBCFE8" transform="rotate(32 120 76)" />
            <ellipse cx="4" cy="84" rx="5" ry="2.8" fill="#F472B6" transform="rotate(-38 4 84)" />
          </motion.g>
        </g>
      )

    case 'aura_wind':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="63" fill="#38BDF8" fillOpacity="0.14" />
          <motion.g
            style={{ transformOrigin: '60px 60px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: -360 }}
            transition={reduceMotion ? undefined : { duration: 10, repeat: Infinity, ease: 'linear' }}
          >
            <path d="M 10 30 A 58 58 0 0 1 106 24" fill="none" stroke="#38BDF8" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 110 90 A 58 58 0 0 1 14 96" fill="none" stroke="#BAE6FD" strokeWidth="2.8" strokeLinecap="round" />
          </motion.g>
        </g>
      )

    case 'aura_fire':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="64" fill="#F97316" fillOpacity="0.16" />
          <motion.circle
            cx="60"
            cy="60"
            r="60"
            fill="none"
            stroke="#F97316"
            strokeWidth="3"
            strokeDasharray="12 5"
            animate={reduceMotion ? undefined : { opacity: [0.65, 1, 0.65] }}
            transition={reduceMotion ? undefined : { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle cx="10" cy="24" r="3" fill="#FDE047" />
          <circle cx="112" cy="28" r="2.6" fill="#FB923C" />
          <circle cx="108" cy="100" r="3" fill="#FDE047" />
        </g>
      )

    case 'aura_cyber':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="64" fill="#FACC15" fillOpacity="0.12" />
          <circle cx="60" cy="60" r="60" fill="none" stroke="#FDE047" strokeWidth="2.4" strokeDasharray="6 4" />
          <rect x="2" y="18" width="6" height="6" rx="1" fill="#38BDF8" />
          <rect x="112" y="22" width="6" height="6" rx="1" fill="#FDE047" />
          <rect x="108" y="98" width="5" height="5" rx="1" fill="#38BDF8" />
        </g>
      )

    case 'aura_water':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="64" fill="#0EA5E9" fillOpacity="0.14" />
          <motion.circle
            cx="60"
            cy="60"
            r="60"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.6"
            animate={reduceMotion ? undefined : { scale: [0.97, 1.04, 0.97], opacity: [0.6, 1, 0.6] }}
            transition={reduceMotion ? undefined : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 60px', transformBox: 'view-box' }}
          />
          <circle cx="60" cy="60" r="65" fill="none" stroke="#BAE6FD" strokeWidth="1.4" strokeOpacity="0.7" />
          <circle cx="12" cy="22" r="3.2" fill="#7DD3FC" />
          <circle cx="110" cy="96" r="2.8" fill="#BAE6FD" />
        </g>
      )

    case 'aura_frost':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="64" fill="#67E8F9" fillOpacity="0.16" />
          <circle cx="60" cy="60" r="60" fill="none" stroke="#A5F3FC" strokeWidth="2.4" strokeDasharray="4 4" />
          <polygon points="60,-6 65,3 60,10 55,3" fill="#E0F2FE" />
          <polygon points="124,60 115,65 108,60 115,55" fill="#67E8F9" />
          <polygon points="-4,60 5,65 12,60 5,55" fill="#67E8F9" />
          <polygon points="60,126 65,117 60,110 55,117" fill="#E0F2FE" />
        </g>
      )

    case 'aura_nature':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="63" fill="#22C55E" fillOpacity="0.14" />
          <circle cx="60" cy="60" r="60" fill="none" stroke="#4ADE80" strokeWidth="2.4" strokeDasharray="10 6" />
          <path d="M 10 26 C 4 20 8 10 16 14 C 18 20 14 26 10 26 Z" fill="#4ADE80" />
          <path d="M 110 92 C 116 98 112 108 104 104 C 102 98 106 92 110 92 Z" fill="#86EFAC" />
          <circle cx="110" cy="24" r="2.6" fill="#FEF08A" />
        </g>
      )

    case 'aura_runic':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="64" fill="#A855F7" fillOpacity="0.15" />
          <motion.g
            style={{ transformOrigin: '60px 60px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={reduceMotion ? undefined : { duration: 22, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="60" cy="60" r="61" fill="none" stroke="#C084FC" strokeWidth="2.4" />
            <circle cx="60" cy="60" r="55" fill="none" stroke="#E9D5FF" strokeWidth="1.2" strokeDasharray="4 4" />
            <polygon points="60,-1 113,90 7,90" fill="none" stroke="#D8B4FE" strokeWidth="1.5" strokeOpacity="0.7" />
            <polygon points="60,121 113,30 7,30" fill="none" stroke="#38BDF8" strokeWidth="1.4" strokeOpacity="0.65" />
          </motion.g>
        </g>
      )

    case 'aura_ink':
      return (
        <g className="pointer-events-none">
          <path
            d="M 18 102 C -4 74 2 24 34 8 C 66 -8 108 6 118 42 C 126 72 108 108 76 118"
            fill="none"
            stroke="#0F172A"
            strokeWidth="6"
            strokeLinecap="round"
            strokeOpacity="0.82"
          />
          <path
            d="M 22 98 C 2 72 8 28 36 12"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="8 5"
          />
          <circle cx="112" cy="18" r="2.8" fill="#0F172A" />
        </g>
      )

    case 'aura_music':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="63" fill="#EC4899" fillOpacity="0.14" />
          <circle cx="60" cy="60" r="60" fill="none" stroke="#F472B6" strokeWidth="2.4" strokeDasharray="10 6" />
          <text x="2" y="24" fill="#F472B6" fontSize="14" fontWeight="900">♪</text>
          <text x="104" y="26" fill="#38BDF8" fontSize="15" fontWeight="900">♫</text>
          <text x="104" y="112" fill="#C084FC" fontSize="13" fontWeight="900">♪</text>
        </g>
      )

    case 'aura_toxic':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="64" fill="#84CC16" fillOpacity="0.16" />
          <circle cx="60" cy="60" r="60" fill="none" stroke="#A3E635" strokeWidth="2.6" strokeDasharray="8 5" />
          <circle cx="10" cy="24" r="4.5" fill="#84CC16" stroke="#ECFCCB" strokeWidth="1" />
          <circle cx="112" cy="94" r="4" fill="#A855F7" stroke="#F3E8FF" strokeWidth="1" />
          <circle cx="108" cy="22" r="3" fill="none" stroke="#BEF264" strokeWidth="1.5" />
        </g>
      )

    case 'aura_heart':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="63" fill="#FB7185" fillOpacity="0.15" />
          <circle cx="60" cy="60" r="60" fill="none" stroke="#FDA4AF" strokeWidth="2.2" />
          <circle cx="12" cy="22" r="5" fill="#FDBA74" fillOpacity="0.5" />
          <circle cx="110" cy="96" r="6" fill="#F9A8D4" fillOpacity="0.5" />
          <text x="102" y="24" fill="#FB7185" fontSize="13">♥</text>
          <text x="4" y="108" fill="#F472B6" fontSize="12">♥</text>
        </g>
      )

    case 'aura_menacing':
      return (
        <g className="pointer-events-none">
          <circle cx="60" cy="60" r="64" fill="#9333EA" fillOpacity="0.18" />
          <circle cx="60" cy="60" r="60" fill="none" stroke="#C084FC" strokeWidth="2.8" strokeDasharray="10 4" />
          <text x="-2" y="26" fill="#C084FC" stroke="#1E1B4B" strokeWidth="1.6" paintOrder="stroke" fontSize="16" fontWeight="900">
            ゴ
          </text>
          <text x="104" y="24" fill="#E879F9" stroke="#1E1B4B" strokeWidth="1.6" paintOrder="stroke" fontSize="16" fontWeight="900">
            ゴ
          </text>
          <text x="104" y="114" fill="#A855F7" stroke="#1E1B4B" strokeWidth="1.4" paintOrder="stroke" fontSize="14" fontWeight="900">
            ゴ
          </text>
        </g>
      )

    default:
      return null
  }
}

/* ───────────────────────── 2. CHIBI BAUHAUS ARMS & LEGS ───────────────────────── */
export function CharacterLimbs({
  mood = 'calm',
  bodyColor = '#3B5BFF',
  shoesId = 'shoe_none',
  isPoked = false,
  popOutActive = false,
  reduceMotion = false,
}) {
  const isCheering = isPoked || popOutActive || ['happy', 'taunt', 'shout', 'surprised'].includes(mood)
  const isSassy = !isCheering && ['sarcastic', 'stern', 'harsh', 'eyeroll', 'sneer'].includes(mood)
  const isDroopy = !isCheering && ['sad', 'grumpy'].includes(mood)

  const leftArmD = isCheering
    ? 'M 25 74 Q 8 62, 10 46'
    : isSassy
      ? 'M 25 76 Q 7 84, 21 94'
      : isDroopy
        ? 'M 25 78 Q 12 90, 16 101'
        : 'M 25 76 Q 10 82, 14 93'

  const rightArmD = isCheering
    ? 'M 95 74 Q 112 62, 110 46'
    : isSassy
      ? 'M 95 74 Q 113 64, 108 51'
      : isDroopy
        ? 'M 95 78 Q 108 90, 104 101'
        : 'M 95 76 Q 110 82, 106 93'

  const leftHand = isCheering
    ? { cx: 10, cy: 45 }
    : isSassy
      ? { cx: 21, cy: 94 }
      : isDroopy
        ? { cx: 16, cy: 101 }
        : { cx: 14, cy: 93 }

  const rightHand = isCheering
    ? { cx: 110, cy: 45 }
    : isSassy
      ? { cx: 108, cy: 50 }
      : isDroopy
        ? { cx: 104, cy: 101 }
        : { cx: 106, cy: 93 }

  return (
    <g>
      {/* Chibi Bauhaus Capsule Legs */}
      <g>
        <path d="M 46 97 L 45 114" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
        <path d="M 74 97 L 75 114" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
        <CosmeticShoes shoesId={shoesId} bodyColor={bodyColor} reduceMotion={reduceMotion} />
      </g>

      {/* Chibi Bauhaus Capsule Arms */}
      <motion.g
        style={{ transformOrigin: '25px 76px', transformBox: 'view-box' }}
        animate={reduceMotion ? undefined : isCheering ? { rotate: [-6, 8, -6] } : { rotate: [-2, 3, -2] }}
        transition={reduceMotion ? undefined : { duration: isCheering ? 0.9 : 2.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d={leftArmD} fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <circle cx={leftHand.cx} cy={leftHand.cy} r="5.2" fill={bodyColor} stroke={INK} strokeWidth="2.2" />
      </motion.g>

      <motion.g
        style={{ transformOrigin: '95px 76px', transformBox: 'view-box' }}
        animate={reduceMotion ? undefined : isCheering ? { rotate: [6, -8, 6] } : { rotate: [2, -3, 2] }}
        transition={reduceMotion ? undefined : { duration: isCheering ? 0.9 : 2.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d={rightArmD} fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <circle cx={rightHand.cx} cy={rightHand.cy} r="5.2" fill={bodyColor} stroke={INK} strokeWidth="2.2" />
      </motion.g>
    </g>
  )
}

/* ───────────────────────── 3. SHOES LAYER (CHUNKY 2.5D) ───────────────────────── */
export function CosmeticShoes({ shoesId = 'shoe_none', bodyColor = '#3B5BFF', reduceMotion = false }) {
  switch (shoesId) {
    case 'shoe_white':
      return (
        <g>
          <rect x="31" y="109" width="21" height="10" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <path d="M 33 117 L 50 117" stroke="#3B5BFF" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="68" y="109" width="21" height="10" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
          <path d="M 70 117 L 87 117" stroke="#3B5BFF" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )

    case 'shoe_purple':
      return (
        <g>
          <rect x="31" y="109" width="21" height="10" rx="5" fill="#7E22CE" stroke={INK} strokeWidth="2" />
          <line x1="36" y1="113" x2="46" y2="113" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 33 118 L 50 118" stroke="#F8FAFC" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="68" y="109" width="21" height="10" rx="5" fill="#7E22CE" stroke={INK} strokeWidth="2" />
          <line x1="74" y1="113" x2="84" y2="113" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 70 118 L 87 118" stroke="#F8FAFC" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )

    case 'shoe_boots':
      return (
        <g>
          <path d="M 38 105 L 50 105 L 50 119 L 32 119 C 32 114, 35 113, 38 113 Z" fill="#1E293B" stroke={INK} strokeWidth="1.8" />
          <line x1="39" y1="109" x2="49" y2="109" stroke="#1CE3C8" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 70 105 L 82 105 L 82 113 C 85 113, 88 114, 88 119 L 70 119 Z" fill="#1E293B" stroke={INK} strokeWidth="1.8" />
          <line x1="71" y1="109" x2="81" y2="109" stroke="#1CE3C8" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )

    case 'shoe_amber':
      return (
        <g>
          <rect x="31" y="109" width="21" height="10" rx="5" fill="#D97706" stroke={INK} strokeWidth="2" />
          <rect x="37" y="112" width="7" height="2.5" rx="1.2" fill="#FDE68A" />
          <rect x="68" y="109" width="21" height="10" rx="5" fill="#D97706" stroke={INK} strokeWidth="2" />
          <rect x="76" y="112" width="7" height="2.5" rx="1.2" fill="#FDE68A" />
        </g>
      )

    case 'shoe_rocket':
      return (
        <g>
          <motion.g
            animate={reduceMotion ? undefined : { scaleY: [0.85, 1.25, 0.85] }}
            transition={reduceMotion ? undefined : { duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '60px 119px', transformBox: 'view-box' }}
          >
            <path d="M 37 119 L 41.5 128 L 46 119 Z" fill="#F59E0B" />
            <path d="M 74 119 L 78.5 128 L 83 119 Z" fill="#F59E0B" />
          </motion.g>
          <rect x="31" y="109" width="21" height="10" rx="5" fill="#EF4444" stroke={INK} strokeWidth="2" />
          <circle cx="37" cy="114" r="2.2" fill="#FDE047" />
          <rect x="68" y="109" width="21" height="10" rx="5" fill="#EF4444" stroke={INK} strokeWidth="2" />
          <circle cx="83" cy="114" r="2.2" fill="#FDE047" />
        </g>
      )

    default:
      return (
        <g>
          <ellipse cx="42" cy="115" rx="7.5" ry="4.4" fill={INK} />
          <ellipse cx="78" cy="115" rx="7.5" ry="4.4" fill={INK} />
          <circle cx="40" cy="114" r="1.6" fill={bodyColor} fillOpacity="0.65" />
          <circle cx="76" cy="114" r="1.6" fill={bodyColor} fillOpacity="0.65" />
        </g>
      )
  }
}

/* ───────────────────────── 4. TOPWEAR LAYER (BAJU & JAS — NEVER COVERS FACE) ───────────────────────── */
export function CosmeticOutfit({ outfitId = 'top_none' }) {
  if (!outfitId || outfitId === 'top_none') return null

  switch (outfitId) {
    case 'top_tee':
      return (
        <g>
          <path
            d="M 30 84 Q 60 91, 90 84 L 93 102 Q 60 107, 27 102 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M 30 94 Q 60 98, 90 94" fill="none" stroke="#3B5BFF" strokeWidth="3.2" />
          <circle cx="60" cy="94" r="3.4" fill="#1CE3C8" stroke={INK} strokeWidth="1.2" />
        </g>
      )

    case 'top_hoodie':
      return (
        <g>
          <path
            d="M 28 83 Q 60 90, 92 83 L 95 103 Q 60 108, 25 103 Z"
            fill="#2563EB"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="53" y1="87" x2="53" y2="96" stroke="#1CE3C8" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="67" y1="87" x2="67" y2="96" stroke="#1CE3C8" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 46 97 L 74 97 L 71 104 L 49 104 Z" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1.2" />
        </g>
      )

    case 'top_suit_purple':
      return (
        <g>
          <path
            d="M 28 83 Q 60 89, 92 83 L 94 103 Q 60 108, 26 103 Z"
            fill="#7E22CE"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Gold Vest & Lapels */}
          <path d="M 50 86 L 70 86 L 67 104 L 60 101 L 53 104 Z" fill="#FACC15" stroke={INK} strokeWidth="1.3" />
          <path d="M 44 84 L 54 96 L 46 97 L 40 86 Z" fill="#581C87" />
          <path d="M 76 84 L 66 96 L 74 97 L 80 86 Z" fill="#581C87" />
          {/* Green Bow Tie */}
          <path d="M 54 86 L 60 89.5 L 54 93 Z" fill="#22C55E" stroke={INK} strokeWidth="1.1" />
          <path d="M 66 86 L 60 89.5 L 66 93 Z" fill="#22C55E" stroke={INK} strokeWidth="1.1" />
          <circle cx="60" cy="89.5" r="2" fill="#16A34A" />
        </g>
      )

    case 'top_varsity':
      return (
        <g>
          <path
            d="M 28 83 Q 60 89, 92 83 L 94 103 Q 60 108, 26 103 Z"
            fill="#E11D48"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M 28 83 L 38 85 L 36 103 L 26 103 Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
          <path d="M 92 83 L 82 85 L 84 103 L 94 103 Z" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
          <line x1="60" y1="87" x2="60" y2="105" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="48" cy="94" r="3.2" fill="#FBBF24" />
        </g>
      )

    case 'top_bomber':
      return (
        <g>
          <path
            d="M 28 83 Q 60 89, 92 83 L 94 103 Q 60 108, 26 103 Z"
            fill="#10B981"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="60" y1="86" x2="60" y2="105" stroke="#064E3B" strokeWidth="2.6" />
          <rect x="40" y="95" width="12" height="3" rx="1.5" fill="#064E3B" />
          <rect x="68" y="95" width="12" height="3" rx="1.5" fill="#064E3B" />
          <path d="M 27 101 Q 60 106, 93 101" fill="none" stroke="#064E3B" strokeWidth="3" />
        </g>
      )

    case 'top_batik':
      return (
        <g>
          <path
            d="M 29 83 Q 60 89, 91 83 L 93 103 Q 60 108, 27 103 Z"
            fill="#92400E"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M 35 93 L 43 89 L 51 93 L 43 97 Z" fill="#FBBF24" />
          <path d="M 52 95 L 60 91 L 68 95 L 60 99 Z" fill="#FDE68A" />
          <path d="M 69 93 L 77 89 L 85 93 L 77 97 Z" fill="#FBBF24" />
          <path d="M 29 100 Q 60 105, 91 100" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
        </g>
      )

    case 'top_royal':
      return (
        <g>
          <path
            d="M 26 81 L 46 87 L 60 91 L 74 87 L 94 81 L 96 104 Q 60 110, 24 104 Z"
            fill="#1E3A8A"
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M 45 87 L 60 96 L 75 87" fill="none" stroke="#F59E0B" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="60" cy="95" r="3" fill="#E11D48" stroke="#FDE047" strokeWidth="1.2" />
          <path d="M 26 101 Q 60 107, 94 101" fill="none" stroke="#F59E0B" strokeWidth="2.4" />
        </g>
      )

    default:
      return null
  }
}

/* ───────────────────────── 5. EYEWEAR LAYER ───────────────────────── */
export function CosmeticEyewear({ eyewearId = 'eye_none' }) {
  if (!eyewearId || eyewearId === 'eye_none') return null

  switch (eyewearId) {
    case 'eye_glasses':
      return (
        <g>
          <circle cx="46" cy="64" r="10.5" fill="#FFFFFF" fillOpacity="0.22" stroke={INK} strokeWidth="2.8" />
          <circle cx="74" cy="64" r="10.5" fill="#FFFFFF" fillOpacity="0.22" stroke={INK} strokeWidth="2.8" />
          <line x1="56.5" y1="64" x2="63.5" y2="64" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 41 60 L 44 58" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.85" />
          <path d="M 69 60 L 72 58" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.85" />
        </g>
      )

    case 'eye_shades':
      return (
        <g>
          <rect x="33" y="56" width="23" height="15" rx="5.5" fill="#0F172A" stroke={INK} strokeWidth="2.2" />
          <rect x="64" y="56" width="23" height="15" rx="5.5" fill="#0F172A" stroke={INK} strokeWidth="2.2" />
          <line x1="56" y1="62" x2="64" y2="62" stroke={INK} strokeWidth="2.6" />
          <path d="M 38 60 L 44 66" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.75" />
          <path d="M 69 60 L 75 66" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.75" />
        </g>
      )

    case 'eye_visor':
      return (
        <g>
          <rect
            x="30"
            y="55"
            width="60"
            height="17"
            rx="8.5"
            fill="#1CE3C8"
            fillOpacity="0.45"
            stroke="#0D9488"
            strokeWidth="2.4"
          />
          <path d="M 38 60 L 52 60" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.85" />
        </g>
      )

    case 'eye_blindfold':
      return (
        <g>
          <rect x="26" y="54" width="68" height="19" rx="7" fill="#0F172A" />
          <path d="M 32 59 L 88 59" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
          <path d="M 34 68 L 86 68" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )

    case 'eye_web':
      return (
        <g>
          {/* Iconic White Expressive Superhero Lenses */}
          <path d="M 32 58 C 38 53, 52 57, 56 67 C 46 72, 34 69, 32 58 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M 88 58 C 82 53, 68 57, 64 67 C 74 72, 86 69, 88 58 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.2" strokeLinejoin="round" />
        </g>
      )

    case 'eye_hud_gold':
      return (
        <g>
          <path
            d="M 28 57 L 54 57 L 60 62 L 66 57 L 92 57 L 88 71 L 64 71 L 60 66 L 56 71 L 32 71 Z"
            fill="#FACC15"
            fillOpacity="0.55"
            stroke="#DC2626"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <line x1="35" y1="62" x2="50" y2="62" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="70" y1="62" x2="85" y2="62" stroke="#FEF08A" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )

    case 'eye_cyclops':
      return (
        <g>
          <rect x="27" y="55" width="66" height="16" rx="8" fill="#1E293B" />
          <rect x="31" y="59" width="58" height="8" rx="4" fill="#EF4444" />
          <line x1="36" y1="62" x2="54" y2="62" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" />
        </g>
      )

    default:
      return null
  }
}

/* ───────────────────────── 6. HEADGEAR LAYER ───────────────────────── */
export function CosmeticHeadgear({ headgearId = 'head_none' }) {
  if (!headgearId || headgearId === 'head_none') return null

  switch (headgearId) {
    case 'head_beanie':
      return (
        <g>
          <circle cx="60" cy="10" r="6" fill="#FDBA74" stroke={INK} strokeWidth="2" />
          <path d="M 35 31 C 35 15, 85 15, 85 31 Z" fill="#F97316" stroke={INK} strokeWidth="2.2" />
          <rect x="32" y="28" width="56" height="8" rx="4" fill="#EA580C" stroke={INK} strokeWidth="2" />
          <line x1="44" y1="29" x2="44" y2="35" stroke="#FDBA74" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="60" y1="29" x2="60" y2="35" stroke="#FDBA74" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="76" y1="29" x2="76" y2="35" stroke="#FDBA74" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )

    case 'head_cap':
      return (
        <g>
          <path d="M 34 31 C 36 14, 84 14, 86 31 Z" fill="#2563EB" stroke={INK} strokeWidth="2.2" />
          <path d="M 32 31 L 96 31 C 98 35, 88 37, 76 34 L 32 34 Z" fill="#1D4ED8" stroke={INK} strokeWidth="2" />
          <circle cx="60" cy="24" r="3.2" fill="#1CE3C8" />
        </g>
      )

    case 'head_headphones':
      return (
        <g>
          <path d="M 22 58 C 22 22, 98 22, 98 58" fill="none" stroke="#3B5BFF" strokeWidth="6" strokeLinecap="round" />
          <path d="M 22 58 C 22 22, 98 22, 98 58" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="14" y="50" width="12" height="22" rx="6" fill="#1CE3C8" stroke={INK} strokeWidth="2.2" />
          <rect x="94" y="50" width="12" height="22" rx="6" fill="#1CE3C8" stroke={INK} strokeWidth="2.2" />
          <rect x="16.5" y="55" width="4" height="12" rx="2" fill="#3B5BFF" />
          <rect x="99.5" y="55" width="4" height="12" rx="2" fill="#3B5BFF" />
        </g>
      )

    case 'head_beret':
      return (
        <g>
          <path d="M 60 13 L 62 18" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M 28 30 C 24 18, 52 13, 76 18 C 92 21, 94 30, 84 33 L 35 33 Z"
            fill="#EC4899"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M 38 24 C 50 20, 66 20, 78 23" fill="none" stroke="#F9A8D4" strokeWidth="2" strokeLinecap="round" />
        </g>
      )

    case 'head_crown':
      return (
        <g>
          <path
            d="M 36 32 L 33 13 L 48 22 L 60 9 L 72 22 L 87 13 L 84 32 Z"
            fill="#FBBF24"
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="35" y="28" width="50" height="5.5" rx="2.5" fill="#F59E0B" stroke={INK} strokeWidth="1.8" />
          <circle cx="60" cy="23" r="3" fill="#E11D48" stroke={INK} strokeWidth="1.2" />
          <circle cx="46" cy="25" r="2.2" fill="#1CE3C8" stroke={INK} strokeWidth="1" />
          <circle cx="74" cy="25" r="2.2" fill="#3B5BFF" stroke={INK} strokeWidth="1" />
        </g>
      )

    case 'head_strawhat':
      return (
        <g>
          {/* Wide Iconic Straw Hat Brim + Red Ribbon */}
          <ellipse cx="60" cy="31" rx="44" ry="8.5" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <path d="M 34 30 C 35 12, 85 12, 86 30 Z" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
          <path d="M 34 26 Q 60 30, 86 26 L 86 31 Q 60 35, 34 31 Z" fill="#DC2626" />
        </g>
      )

    case 'head_headband':
      return (
        <g>
          {/* Shinobi Forehead Band + Silver Plate */}
          <rect x="26" y="34" width="68" height="11" rx="5.5" fill="#1E3A8A" />
          <rect x="44" y="35.5" width="32" height="8" rx="2.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.4" />
          <path d="M 55 39.5 C 58 37.5, 63 37.5, 64 39.5 C 65 41.5, 60 42, 58 40" fill="none" stroke="#334155" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="48" cy="39.5" r="1.1" fill="#475569" />
          <circle cx="72" cy="39.5" r="1.1" fill="#475569" />
        </g>
      )

    case 'head_iron':
      return (
        <g>
          {/* Red & Gold Tech Helmet Crest */}
          <path d="M 32 35 C 34 15, 86 15, 88 35 L 80 35 L 76 26 L 44 26 L 40 35 Z" fill="#DC2626" />
          <path d="M 46 20 L 74 20 L 72 30 L 48 30 Z" fill="#FACC15" />
          <rect x="55" y="16" width="10" height="5" rx="2" fill="#38BDF8" />
        </g>
      )

    case 'head_wizard':
      return (
        <g>
          <ellipse cx="60" cy="32" rx="40" ry="7.5" fill="#581C87" />
          <path d="M 36 31 L 56 3 L 78 14 L 72 18 L 84 31 Z" fill="#6D28D9" />
          <path d="M 37 28 Q 60 32, 83 28" fill="none" stroke="#F59E0B" strokeWidth="3.5" />
          <circle cx="58" cy="18" r="2.2" fill="#FDE047" />
          <circle cx="67" cy="24" r="1.6" fill="#FDE047" />
        </g>
      )

    case 'head_catears':
      return (
        <g>
          <path d="M 28 34 L 34 12 L 50 26 Z" fill="#EC4899" />
          <path d="M 33 30 L 36 18 L 45 26 Z" fill="#FBCFE8" />
          <path d="M 92 34 L 86 12 L 70 26 Z" fill="#EC4899" />
          <path d="M 87 30 L 84 18 L 75 26 Z" fill="#FBCFE8" />
          <path d="M 30 34 Q 60 22, 90 34" fill="none" stroke="#1CE3C8" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )

    case 'head_cap_wing':
      return (
        <g>
          {/* Captain America Blue Helmet + A Emblem + White Side Wings */}
          <path d="M 30 36 C 32 14, 88 14, 90 36 Z" fill="#1D4ED8" />
          <path d="M 55 31 L 60 19 L 65 31 M 57 27 L 63 27" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 28 34 L 18 22 L 32 27 Z" fill="#F8FAFC" />
          <path d="M 92 34 L 102 22 L 88 27 Z" fill="#F8FAFC" />
        </g>
      )

    case 'head_thor':
      return (
        <g>
          {/* Thor Silver Asgardian Winged Helmet */}
          <path d="M 32 35 C 34 14, 86 14, 88 35 Z" fill="#94A3B8" />
          <rect x="56" y="16" width="8" height="19" rx="3" fill="#CBD5E1" />
          <path d="M 30 33 L 12 12 L 24 28 L 14 26 L 32 36 Z" fill="#F8FAFC" />
          <path d="M 90 33 L 108 12 L 96 28 L 106 26 L 88 36 Z" fill="#F8FAFC" />
        </g>
      )

    case 'head_panther':
      return (
        <g>
          {/* Black Panther Vibranium Ears + Silver Trim */}
          <path d="M 30 35 L 34 13 L 49 27 Z" fill="#0F172A" />
          <path d="M 34 31 L 36 19 L 45 27 Z" fill="#6366F1" fillOpacity="0.7" />
          <path d="M 90 35 L 86 13 L 71 27 Z" fill="#0F172A" />
          <path d="M 86 31 L 84 19 L 75 27 Z" fill="#6366F1" fillOpacity="0.7" />
          <path d="M 32 34 Q 60 22, 88 34" fill="none" stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )

    case 'head_scarlet':
      return (
        <g>
          {/* Scarlet Witch Crimson Chaos Tiara */}
          <path
            d="M 30 39 L 36 22 L 50 32 L 60 12 L 70 32 L 84 22 L 90 39 L 82 39 L 76 31 L 60 36 L 44 31 L 38 39 Z"
            fill="#BE123C"
          />
          <path d="M 54 30 L 60 18 L 66 30" fill="none" stroke="#FDA4AF" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )

    case 'head_vision':
      return (
        <g>
          {/* Vision Glowing Yellow Mind Stone on Forehead */}
          <path d="M 60 24 L 68 34 L 60 44 L 52 34 Z" fill="#FACC15" />
          <path d="M 60 28 L 64 34 L 60 40 L 56 34 Z" fill="#FEF9C3" />
        </g>
      )

    case 'head_ant':
      return (
        <g>
          {/* Ant-Man Quantum Silver Helmet + Dual Antennae */}
          <path d="M 32 36 C 34 16, 86 16, 88 36 Z" fill="#94A3B8" />
          <rect x="46" y="21" width="28" height="10" rx="5" fill="#DC2626" />
          <path d="M 42 22 L 32 8" stroke="#CBD5E1" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 78 22 L 88 8" stroke="#CBD5E1" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="8" r="3" fill="#EF4444" />
          <circle cx="88" cy="8" r="3" fill="#EF4444" />
        </g>
      )

    case 'head_doom':
      return (
        <g>
          {/* Doctor Doom Emerald Hood */}
          <path
            d="M 24 44 C 24 12, 48 6, 60 6 C 72 6, 96 12, 96 44 L 86 44 C 84 26, 72 20, 60 20 C 48 20, 36 26, 34 44 Z"
            fill="#047857"
          />
          <path d="M 32 28 Q 60 16, 88 28" fill="none" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.65" />
        </g>
      )

    default:
      return null
  }
}

/* ───────────────────────── 7. ISOLATED ITEM THUMBNAIL FOR WAYGROUND SHOP GRID ───────────────────────── */
export function GeoSquadItemPreview({ item, size = 74 }) {
  if (!item) return null

  const viewBoxes = {
    aura: '-12 -12 144 144',
    topwear: '18 74 84 44',
    headgear: '10 4 100 72',
    eyewear: '24 44 72 40',
    footwear: '22 98 76 34',
  }

  const isNone = item.id.endsWith('_none')

  return (
    <svg
      viewBox={viewBoxes[item.slot] || '0 0 120 120'}
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="overflow-visible"
    >
      {isNone ? (
        <circle
          cx="60"
          cy={item.slot === 'topwear' ? 96 : item.slot === 'headgear' ? 40 : item.slot === 'eyewear' ? 64 : item.slot === 'footwear' ? 115 : 60}
          r={item.slot === 'aura' ? 38 : 16}
          stroke="#94A3B8"
          strokeWidth="3"
          strokeDasharray="6 6"
        />
      ) : (
        <>
          {item.slot === 'aura' && <CosmeticAura auraId={item.id} reduceMotion />}
          {item.slot === 'topwear' && <CosmeticOutfit outfitId={item.id} />}
          {item.slot === 'headgear' && <CosmeticHeadgear headgearId={item.id} />}
          {item.slot === 'eyewear' && <CosmeticEyewear eyewearId={item.id} />}
          {item.slot === 'footwear' && <CosmeticShoes shoesId={item.id} reduceMotion />}
        </>
      )}
    </svg>
  )
}
