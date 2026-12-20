import { useId } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { GEO_SQUAD_MAP, GeoSquadHeadSvg } from './GeoSquadAvatar.jsx'
import { CosmeticEyewear, CosmeticHeadgear } from './AvatarCosmeticLayers.jsx'
import { DEFAULT_EQUIPPED } from '../data/avatarCosmetics.js'

/* ───────────────────────── INSIDE-OUT-INSPIRED CHARACTER ARCHETYPES ───────────────────────── */
// Each of the 11 Geo-Squad mascots gets a distinct silhouette, pose, and motion personality
const CHARACTER_ARCHETYPES = {
  sapa: {
    // Joy — slender, graceful, cheerful raised/open arms
    type: 'slender',
    torsoScaleX: 0.86,
    torsoScaleY: 1.06,
    headScale: 0.95,
    localBottomY: 101,
    neckOverlap: 8,
    headTilt: [-2.5, 2.5, -2.5],
    armPose: 'cheer',
    legSpread: 0.92,
  },
  rama: {
    // Embarrassment / Cozy Plush — soft wide rounded shoulders, polite clasped hands
    type: 'plush',
    torsoScaleX: 1.16,
    torsoScaleY: 1.02,
    headScale: 0.94,
    localBottomY: 99,
    neckOverlap: 9,
    headTilt: [-1.5, 1.5, -1.5],
    armPose: 'polite',
    legSpread: 1.06,
  },
  sindir: {
    // Disgust — confident sassy stance, one hand on hip
    type: 'sassy',
    torsoScaleX: 0.9,
    torsoScaleY: 1.02,
    headScale: 0.96,
    localBottomY: 103,
    neckOverlap: 8,
    headTilt: [2.5, 4.5, 2.5],
    armPose: 'sassy',
    legSpread: 0.94,
  },
  cemooh: {
    // Smug / Disgust — diamond chin sits slightly deeper into collar
    type: 'sassy',
    torsoScaleX: 0.96,
    torsoScaleY: 1.0,
    headScale: 0.96,
    localBottomY: 104,
    neckOverlap: 13,
    headTilt: [-3.5, -1, -3.5],
    armPose: 'akimbo',
    legSpread: 1.0,
  },
  ironi: {
    // Ennui — tall, lanky, relaxed slouched pose
    type: 'lanky',
    torsoScaleX: 0.82,
    torsoScaleY: 1.12,
    headScale: 0.92,
    localBottomY: 103,
    neckOverlap: 9,
    headTilt: [3, 6, 3],
    armPose: 'slouch',
    legSpread: 0.86,
  },
  bentak: {
    // Anger — short, wide stocky brick body, clenched fists, power stance
    type: 'stocky',
    torsoScaleX: 1.24,
    torsoScaleY: 0.84,
    headScale: 1.04,
    localBottomY: 101,
    neckOverlap: 11,
    headTilt: [-2, 2, -2],
    armPose: 'fists',
    legSpread: 1.18,
  },
  tegur: {
    // Stern / Anger — sturdy square torso, firm hands on hips
    type: 'stocky',
    torsoScaleX: 1.14,
    torsoScaleY: 0.92,
    headScale: 0.98,
    localBottomY: 102,
    neckOverlap: 9,
    headTilt: [-1, 1, -1],
    armPose: 'akimbo',
    legSpread: 1.1,
  },
  cerca: {
    // Sharp critic — sleek angled posture, expressive gesture
    type: 'sassy',
    torsoScaleX: 0.94,
    torsoScaleY: 1.02,
    headScale: 0.95,
    localBottomY: 102,
    neckOverlap: 9,
    headTilt: [-3, -1, -3],
    armPose: 'sassy',
    legSpread: 0.98,
  },
  provo: {
    // Anxiety — energetic slender body, wide excited arms
    type: 'slender',
    torsoScaleX: 0.84,
    torsoScaleY: 1.05,
    headScale: 0.98,
    localBottomY: 105,
    neckOverlap: 9,
    headTilt: [-3.5, 3.5, -3.5],
    armPose: 'excited',
    legSpread: 1.04,
  },
  keluh: {
    // Sadness — soft round cozy silhouette, gentle droopy arms
    type: 'plush',
    torsoScaleX: 1.1,
    torsoScaleY: 0.94,
    headScale: 0.98,
    localBottomY: 105,
    neckOverlap: 10,
    headTilt: [-3, -1, -3],
    armPose: 'cozy',
    legSpread: 0.92,
  },
  ulang: {
    // Envy — tiny cute petite body with big bouncy head & excited hands!
    type: 'tiny',
    torsoScaleX: 0.78,
    torsoScaleY: 0.84,
    headScale: 1.08,
    localBottomY: 100,
    neckOverlap: 10,
    headTilt: [-3, 3, -3],
    armPose: 'cheer',
    legSpread: 0.84,
  },
}

function getArchetype(characterId) {
  return CHARACTER_ARCHETYPES[characterId] || CHARACTER_ARCHETYPES.sapa
}

/* ───────────────────────── 1. LAYERED GLOWING ANIME / WAYGROUND AURA SYSTEM ───────────────────────── */
function SakuraBlossom({ x, y, scale = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M 0 0 C -4 -5 -5 -12 0 -14 C 5 -12 4 -5 0 0 Z"
          fill="#F9A8D4"
          stroke="#FCE7F3"
          strokeWidth="0.6"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="2.6" fill="#FDE047" />
    </g>
  )
}

function SnowflakeEmblem({ x, y, scale = 1, rot = 0, color = '#E0F2FE' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      {[0, 60, 120].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <line x1="0" y1="-11" x2="0" y2="11" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M -3 -6 L 0 -9 L 3 -6" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -3 6 L 0 9 L 3 6" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <circle cx="0" cy="0" r="2" fill="#FFFFFF" />
    </g>
  )
}

function PastelHeart({ x, y, scale = 1, rot = 0, fill = '#FB7185' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path
        d="M 0 5 C -1 3 -8 -1 -8 -5 C -8 -8.5 -4.5 -10 -1.5 -7.5 C -0.6 -6.7 0 -5.6 0 -5.6 C 0 -5.6 0.6 -6.7 1.5 -7.5 C 4.5 -10 8 -8.5 8 -5 C 8 -1 1 3 0 5 Z"
        fill={fill}
        stroke="#FFF1F2"
        strokeWidth="0.8"
      />
      <ellipse cx="-3" cy="-5.2" rx="1.6" ry="0.9" fill="#FFFFFF" fillOpacity="0.65" transform="rotate(-24 -3 -5.2)" />
    </g>
  )
}

function GlowingLeaf({ x, y, scale = 1, rot = 0, fill = '#4ADE80' }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path d="M 0 10 C -7 4 -7 -5 0 -11 C 7 -5 7 4 0 10 Z" fill={fill} stroke="#DCFCE7" strokeWidth="0.8" />
      <line x1="0" y1="9" x2="0" y2="-8" stroke="#ECFDF5" strokeWidth="1.1" strokeLinecap="round" />
    </g>
  )
}

function FullBodyAuraBack({ auraId, uid, reduceMotion }) {
  if (!auraId || auraId === 'aura_none') return null
  const glow = `url(#${uid}-aura-glow)`

  switch (auraId) {
    case 'aura_mint':
      return (
        <g className="pointer-events-none">
          {/* Soft rising mint mist halo enveloping full silhouette */}
          <ellipse cx="100" cy="142" rx="72" ry="96" fill={`url(#${uid}-aura-mint)`} />
          <motion.path
            d="M 46 232 C 26 196 34 156 26 122 C 36 92 54 66 74 42 C 88 26 112 26 126 42 C 146 66 164 92 174 122 C 166 156 174 196 154 232 Z"
            fill="#14B8A6"
            fillOpacity="0.16"
            stroke="#5EEAD4"
            strokeWidth="2.4"
            strokeOpacity="0.7"
            filter={glow}
            style={{ transformOrigin: '100px 232px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [0.97, 1.04, 0.97], opacity: [0.75, 1, 0.75] }}
            transition={reduceMotion ? undefined : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Swirling mint energy wave behind */}
          <path
            d="M 38 198 C 60 176 140 162 166 138"
            stroke="#2DD4BF"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeOpacity="0.5"
            filter={glow}
          />
        </g>
      )

    case 'aura_sakura':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="138" rx="76" ry="96" fill={`url(#${uid}-aura-sakura)`} />
          {/* Flowing pastel blossom wind ribbon behind */}
          <motion.path
            d="M 30 206 C 22 152 62 108 100 72 C 138 36 178 96 170 156 C 164 198 134 224 100 232"
            fill="none"
            stroke="#F472B6"
            strokeWidth="4"
            strokeLinecap="round"
            strokeOpacity="0.55"
            filter={glow}
            animate={reduceMotion ? undefined : { opacity: [0.45, 0.85, 0.45] }}
            transition={reduceMotion ? undefined : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <SakuraBlossom x={42} y={84} scale={1.05} rot={-18} />
          <SakuraBlossom x={162} y={96} scale={0.95} rot={24} />
          <SakuraBlossom x={36} y={182} scale={0.85} rot={40} />
        </g>
      )

    case 'aura_wind':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="144" rx="74" ry="94" fill={`url(#${uid}-aura-wind)`} />
          {/* Spiraling tornado funnel ribbons behind body */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [0, -5, 0], opacity: [0.7, 1, 0.7] }}
            transition={reduceMotion ? undefined : { duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 48 228 C 28 214 34 196 100 188 C 166 180 172 158 144 146"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeOpacity="0.65"
              filter={glow}
            />
            <path
              d="M 152 178 C 176 164 166 138 100 128 C 34 118 24 94 56 80"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeOpacity="0.7"
              filter={glow}
            />
            <path
              d="M 52 94 C 34 76 58 46 100 42 C 142 38 168 62 152 84"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeOpacity="0.75"
              filter={glow}
            />
          </motion.g>
        </g>
      )

    case 'aura_solar':
      return (
        <g className="pointer-events-none">
          {/* Radiant golden bloom */}
          <ellipse cx="100" cy="134" rx="78" ry="102" fill={`url(#${uid}-aura-solar)`} />
          {/* Spiky Super-Saiyan Golden Energy Contour (Wayground signature!) */}
          <motion.path
            d="M 52 238 L 36 206 L 46 190 L 24 152 L 42 132 L 26 92 L 50 80 L 42 46 L 72 62 L 82 22 L 98 48 L 114 16 L 122 54 L 154 36 L 146 76 L 174 88 L 156 128 L 176 156 L 154 192 L 164 210 L 148 238 Z"
            fill="#FACC15"
            fillOpacity="0.16"
            stroke="#FDE047"
            strokeWidth="3.6"
            strokeLinejoin="round"
            filter={glow}
            style={{ transformOrigin: '100px 238px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [0.96, 1.05, 0.96], scaleX: [0.98, 1.03, 0.98] }}
            transition={reduceMotion ? undefined : { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Inner white-hot gold energy outline */}
          <motion.path
            d="M 60 236 L 46 206 L 54 188 L 36 154 L 52 134 L 40 100 L 60 88 L 56 60 L 80 70 L 92 38 L 104 58 L 116 34 L 124 66 L 146 52 L 140 84 L 162 96 L 148 130 L 164 156 L 146 190 L 154 208 L 140 236 Z"
            fill="none"
            stroke="#FEF9C3"
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeOpacity="0.85"
            style={{ transformOrigin: '100px 236px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [1.02, 0.96, 1.02] }}
            transition={reduceMotion ? undefined : { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )

    case 'aura_fire':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="140" rx="80" ry="102" fill={`url(#${uid}-aura-fire)`} />
          {/* Outer roaring crimson-orange flame silhouette */}
          <motion.path
            d="M 46 238 C 24 204 28 164 42 138 C 30 116 36 86 58 68 C 52 90 62 92 68 72 C 74 44 92 22 104 12 C 110 36 122 46 128 32 C 146 52 162 76 158 106 C 174 122 178 162 168 192 C 162 214 156 228 152 238 Z"
            fill="#EA580C"
            fillOpacity="0.28"
            stroke="#F97316"
            strokeWidth="3.5"
            strokeLinejoin="round"
            filter={glow}
            style={{ transformOrigin: '100px 238px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [0.96, 1.06, 0.96], scaleX: [1, 0.97, 1] }}
            transition={reduceMotion ? undefined : { duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Inner bright yellow-gold flame core */}
          <motion.path
            d="M 58 236 C 40 206 44 172 56 150 C 48 128 58 104 72 88 C 78 66 94 46 102 36 C 110 56 122 64 130 56 C 144 78 152 106 146 136 C 158 156 158 196 142 236 Z"
            fill="#FACC15"
            fillOpacity="0.22"
            stroke="#FDE047"
            strokeWidth="2"
            style={{ transformOrigin: '100px 236px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [1.04, 0.95, 1.04] }}
            transition={reduceMotion ? undefined : { duration: 0.95, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )

    case 'aura_starlight':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="136" rx="82" ry="96" fill={`url(#${uid}-aura-cosmic)`} />
          {/* Back half of tilted glowing cosmic Saturn ring */}
          <path
            d="M 18 164 A 90 30 -18 0 1 182 106"
            fill="none"
            stroke="#A5B4FC"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.72"
            filter={glow}
          />
          <path
            d="M 26 168 A 84 26 -18 0 1 174 112"
            fill="none"
            stroke="#F472B6"
            strokeWidth="2.2"
            strokeDasharray="6 6"
            strokeOpacity="0.85"
          />
          {/* Background galaxy stars */}
          <path d="M 38 66 L 41 74 L 49 77 L 41 80 L 38 88 L 35 80 L 27 77 L 35 74 Z" fill="#FDE047" filter={glow} />
          <path d="M 164 60 L 166 66 L 172 68 L 166 70 L 164 76 L 162 70 L 156 68 L 162 66 Z" fill="#38BDF8" filter={glow} />
        </g>
      )

    case 'aura_prism':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="138" rx="80" ry="98" fill={`url(#${uid}-aura-prism)`} />
          {/* Sweeping multi-color aurora flames rising behind */}
          <motion.path
            d="M 44 236 C 22 192 28 136 46 92 C 62 52 84 28 100 22 C 116 28 138 52 154 92 C 172 136 178 192 156 236 Z"
            fill="none"
            stroke={`url(#${uid}-aura-prism-stroke)`}
            strokeWidth="4.5"
            strokeLinecap="round"
            filter={glow}
            style={{ transformOrigin: '100px 236px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [0.97, 1.04, 0.97], opacity: [0.8, 1, 0.8] }}
            transition={reduceMotion ? undefined : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )

    case 'aura_spark':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="138" rx="80" ry="98" fill={`url(#${uid}-aura-spark)`} />
          {/* Crackling jagged electric aura silhouette */}
          <motion.path
            d="M 48 236 L 30 202 L 44 182 L 22 146 L 42 126 L 26 88 L 52 74 L 48 40 L 76 58 L 94 22 L 108 50 L 130 24 L 136 62 L 166 52 L 156 90 L 178 118 L 158 144 L 176 180 L 154 202 L 160 236 Z"
            fill="#3B82F6"
            fillOpacity="0.18"
            stroke="#38BDF8"
            strokeWidth="3.2"
            strokeLinejoin="round"
            filter={glow}
            animate={reduceMotion ? undefined : { opacity: [0.65, 1, 0.72, 1, 0.65] }}
            transition={reduceMotion ? undefined : { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )

    case 'aura_cyber':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="136" rx="78" ry="98" fill={`url(#${uid}-aura-solar)`} />
          {/* Sharp electric gold-cyan contour (inspired by Wayground's legendary 67 aura!) */}
          <motion.path
            d="M 52 238 L 36 206 L 46 188 L 24 150 L 44 128 L 28 88 L 52 74 L 46 38 L 76 58 L 90 16 L 102 48 L 116 14 L 126 56 L 154 38 L 146 78 L 174 92 L 154 130 L 174 160 L 152 194 L 162 214 L 148 238 Z"
            fill="#FACC15"
            fillOpacity="0.14"
            stroke="#FDE047"
            strokeWidth="3.4"
            strokeLinejoin="round"
            filter={glow}
            animate={reduceMotion ? undefined : { opacity: [0.75, 1, 0.8] }}
            transition={reduceMotion ? undefined : { duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      )

    case 'aura_water':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="144" rx="76" ry="96" fill={`url(#${uid}-aura-water)`} />
          {/* Concentric water ripples at ground */}
          <motion.g
            style={{ transformOrigin: '100px 236px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleX: [0.95, 1.07, 0.95], opacity: [0.55, 0.95, 0.55] }}
            transition={reduceMotion ? undefined : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ellipse cx="100" cy="236" rx="68" ry="15" fill="none" stroke="#38BDF8" strokeWidth="2.8" strokeOpacity="0.7" filter={glow} />
            <ellipse cx="100" cy="236" rx="50" ry="10" fill="none" stroke="#BAE6FD" strokeWidth="2" strokeOpacity="0.8" />
          </motion.g>
          {/* Swirling gentle wave crest curving behind */}
          <motion.path
            d="M 32 216 C 18 176 42 132 54 96 C 64 68 84 48 100 44 C 118 48 138 68 148 96 C 160 132 182 176 168 216"
            fill="none"
            stroke="#0EA5E9"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.58"
            filter={glow}
            animate={reduceMotion ? undefined : { y: [2, -4, 2], opacity: [0.5, 0.85, 0.5] }}
            transition={reduceMotion ? undefined : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path
            d="M 42 182 C 62 152 138 142 162 114"
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
        </g>
      )

    case 'aura_frost':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="142" rx="78" ry="96" fill={`url(#${uid}-aura-frost)`} />
          {/* Cold mist bank pooling at the bottom */}
          <ellipse cx="100" cy="228" rx="74" ry="22" fill="#E0F2FE" fillOpacity="0.28" filter={glow} />
          {/* Sharp ice crystal shards radiating behind */}
          <motion.g
            animate={reduceMotion ? undefined : { opacity: [0.72, 1, 0.72] }}
            transition={reduceMotion ? undefined : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <polygon points="36,192 22,150 42,158 48,188" fill="#67E8F9" fillOpacity="0.65" stroke="#ECFEFF" strokeWidth="1.4" />
            <polygon points="164,192 178,150 158,158 152,188" fill="#67E8F9" fillOpacity="0.65" stroke="#ECFEFF" strokeWidth="1.4" />
            <polygon points="48,104 34,64 56,78 60,104" fill="#A5F3FC" fillOpacity="0.7" stroke="#FFFFFF" strokeWidth="1.2" />
            <polygon points="152,104 166,64 144,78 140,104" fill="#A5F3FC" fillOpacity="0.7" stroke="#FFFFFF" strokeWidth="1.2" />
            <polygon points="100,24 108,52 100,60 92,52" fill="#CFFAFE" fillOpacity="0.8" stroke="#FFFFFF" strokeWidth="1.2" />
          </motion.g>
          <SnowflakeEmblem x={42} y={118} scale={0.9} rot={12} />
          <SnowflakeEmblem x={158} y={116} scale={0.85} rot={-18} />
        </g>
      )

    case 'aura_nature':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="142" rx="76" ry="96" fill={`url(#${uid}-aura-nature)`} />
          {/* Organic growing vines spiraling up both sides behind character */}
          <motion.g
            animate={reduceMotion ? undefined : { scaleY: [0.98, 1.03, 0.98] }}
            transition={reduceMotion ? undefined : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 236px', transformBox: 'view-box' }}
          >
            <path
              d="M 54 236 C 26 208 30 166 48 136 C 62 112 34 86 52 58"
              fill="none"
              stroke="#22C55E"
              strokeWidth="4.2"
              strokeLinecap="round"
              filter={glow}
            />
            <path
              d="M 146 236 C 174 208 170 166 152 136 C 138 112 166 86 148 58"
              fill="none"
              stroke="#4ADE80"
              strokeWidth="4.2"
              strokeLinecap="round"
              filter={glow}
            />
            <GlowingLeaf x={34} y={176} scale={1} rot={-36} fill="#4ADE80" />
            <GlowingLeaf x={44} y={88} scale={0.95} rot={-22} fill="#86EFAC" />
            <GlowingLeaf x={166} y={174} scale={1} rot={38} fill="#4ADE80" />
            <GlowingLeaf x={156} y={86} scale={0.95} rot={24} fill="#86EFAC" />
          </motion.g>
        </g>
      )

    case 'aura_runic':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="136" rx="80" ry="88" fill={`url(#${uid}-aura-runic)`} />
          {/* Slowly rotating arcane magic circle & hexagon floating behind back */}
          <motion.g
            style={{ transformOrigin: '100px 136px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={reduceMotion ? undefined : { duration: 24, repeat: Infinity, ease: 'linear' }}
            filter={glow}
          >
            <circle cx="100" cy="136" r="70" fill="none" stroke="#C084FC" strokeWidth="2.8" strokeOpacity="0.88" />
            <circle cx="100" cy="136" r="61" fill="none" stroke="#E9D5FF" strokeWidth="1.6" strokeDasharray="5 5" strokeOpacity="0.85" />
            <circle cx="100" cy="136" r="46" fill="none" stroke="#A855F7" strokeWidth="2" strokeOpacity="0.75" />
            {/* Inscribed double triangle / hexagram */}
            <polygon points="100,68 159,170 41,170" fill="none" stroke="#D8B4FE" strokeWidth="1.8" strokeOpacity="0.82" />
            <polygon points="100,204 159,102 41,102" fill="none" stroke="#38BDF8" strokeWidth="1.6" strokeOpacity="0.78" />
            {/* Rune tick marks around outer ring */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 100 136)`}>
                <circle cx="100" cy="66" r="3" fill="#FDE047" />
                <line x1="100" y1="72" x2="100" y2="79" stroke="#F3E8FF" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            ))}
          </motion.g>
        </g>
      )

    case 'aura_ink':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="138" rx="76" ry="94" fill={`url(#${uid}-aura-ink)`} />
          {/* Bold Sumi-e calligraphy enso & sweeping dry-brush strokes */}
          <motion.g
            animate={reduceMotion ? undefined : { scale: [0.98, 1.02, 0.98], opacity: [0.85, 1, 0.85] }}
            transition={reduceMotion ? undefined : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 136px', transformBox: 'view-box' }}
          >
            <path
              d="M 52 212 C 20 176 22 106 54 68 C 82 36 132 34 158 66 C 180 96 178 154 154 196"
              fill="none"
              stroke="#0F172A"
              strokeWidth="12"
              strokeLinecap="round"
              strokeOpacity="0.86"
            />
            <path
              d="M 48 206 C 24 170 28 108 58 72 C 86 42 132 40 156 72"
              fill="none"
              stroke="#F8FAFC"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="18 8 6 10"
              strokeOpacity="0.8"
            />
            {/* Dynamic dry-brush flicks */}
            <path d="M 32 138 Q 16 122 24 98" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M 168 122 Q 186 102 174 78" fill="none" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="30" cy="84" r="3.5" fill="#0F172A" />
            <circle cx="172" cy="168" r="4" fill="#0F172A" />
          </motion.g>
        </g>
      )

    case 'aura_music':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="140" rx="78" ry="94" fill={`url(#${uid}-aura-music)`} />
          {/* Acoustic soundwave concentric rings */}
          <motion.g
            style={{ transformOrigin: '100px 138px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scale: [0.94, 1.06, 0.94], opacity: [0.5, 0.92, 0.5] }}
            transition={reduceMotion ? undefined : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <circle cx="100" cy="138" r="66" fill="none" stroke="#F472B6" strokeWidth="2.4" strokeDasharray="12 8" strokeOpacity="0.72" />
            <circle cx="100" cy="138" r="52" fill="none" stroke="#38BDF8" strokeWidth="2" strokeOpacity="0.65" />
          </motion.g>
          {/* Equalizer bars flanking behind character */}
          <motion.g
            animate={reduceMotion ? undefined : { scaleY: [0.82, 1.15, 0.82] }}
            transition={reduceMotion ? undefined : { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 214px', transformBox: 'view-box' }}
            filter={glow}
          >
            <rect x="24" y="168" width="6" height="44" rx="3" fill="#EC4899" fillOpacity="0.82" />
            <rect x="34" y="144" width="6" height="68" rx="3" fill="#A855F7" fillOpacity="0.85" />
            <rect x="44" y="158" width="6" height="54" rx="3" fill="#38BDF8" fillOpacity="0.82" />
            <rect x="150" y="158" width="6" height="54" rx="3" fill="#38BDF8" fillOpacity="0.82" />
            <rect x="160" y="140" width="6" height="72" rx="3" fill="#A855F7" fillOpacity="0.85" />
            <rect x="170" y="166" width="6" height="46" rx="3" fill="#EC4899" fillOpacity="0.82" />
          </motion.g>
        </g>
      )

    case 'aura_toxic':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="144" rx="80" ry="96" fill={`url(#${uid}-aura-toxic)`} />
          {/* Rising pungent green-violet miasma plumes */}
          <motion.path
            d="M 44 238 C 22 208 32 172 44 146 C 30 120 44 88 68 72 C 74 44 96 34 108 54 C 128 42 152 62 150 96 C 170 118 176 164 162 202 C 156 222 150 232 146 238 Z"
            fill="#65A30D"
            fillOpacity="0.22"
            stroke="#A3E635"
            strokeWidth="3.2"
            strokeLinecap="round"
            filter={glow}
            style={{ transformOrigin: '100px 238px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { scaleY: [0.96, 1.05, 0.96], opacity: [0.75, 1, 0.75] }}
            transition={reduceMotion ? undefined : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          <path
            d="M 38 220 C 56 196 144 196 164 220"
            fill="none"
            stroke="#A855F7"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.65"
            filter={glow}
          />
        </g>
      )

    case 'aura_heart':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="138" rx="78" ry="96" fill={`url(#${uid}-aura-heart)`} />
          {/* Soft warm pastel bokeh orbs floating behind */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [4, -6, 4], opacity: [0.6, 0.95, 0.6] }}
            transition={reduceMotion ? undefined : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <circle cx="42" cy="96" r="14" fill="#FDA4AF" fillOpacity="0.38" />
            <circle cx="158" cy="108" r="16" fill="#FDBA74" fillOpacity="0.34" />
            <circle cx="48" cy="196" r="12" fill="#F9A8D4" fillOpacity="0.4" />
            <circle cx="154" cy="194" r="11" fill="#FDE68A" fillOpacity="0.36" />
            <circle cx="100" cy="52" r="13" fill="#FECDD3" fillOpacity="0.38" />
          </motion.g>
        </g>
      )

    case 'aura_menacing':
      return (
        <g className="pointer-events-none">
          <ellipse cx="100" cy="138" rx="82" ry="98" fill={`url(#${uid}-aura-menacing)`} />
          {/* Thick comic cross-hatch & dramatic manga pressure silhouette */}
          <motion.g
            animate={reduceMotion ? undefined : { scale: [0.98, 1.03, 0.98], opacity: [0.8, 1, 0.8] }}
            transition={reduceMotion ? undefined : { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 140px', transformBox: 'view-box' }}
          >
            <path
              d="M 44 238 L 28 198 L 40 176 L 20 134 L 40 112 L 26 70 L 56 62 L 66 26 L 100 44 L 134 26 L 144 62 L 174 70 L 160 112 L 180 134 L 160 176 L 172 198 L 156 238 Z"
              fill="#3B0764"
              fillOpacity="0.32"
              stroke="#C084FC"
              strokeWidth="3.2"
              strokeLinejoin="round"
              filter={glow}
            />
            {/* Bold manga shadow hatch lines */}
            <g stroke="#1E1B4B" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.72">
              <line x1="28" y1="158" x2="46" y2="140" />
              <line x1="26" y1="172" x2="48" y2="150" />
              <line x1="30" y1="186" x2="50" y2="166" />
              <line x1="154" y1="140" x2="172" y2="158" />
              <line x1="152" y1="150" x2="174" y2="172" />
              <line x1="150" y1="166" x2="170" y2="186" />
              <line x1="42" y1="78" x2="58" y2="94" />
              <line x1="158" y1="78" x2="142" y2="94" />
            </g>
          </motion.g>
        </g>
      )

    default:
      return null
  }
}

/* Foreground Aura Layer (renders IN FRONT of the avatar's body & feet so the character is truly wrapped in energy!) */
function FullBodyAuraFront({ auraId, uid, reduceMotion }) {
  if (!auraId || auraId === 'aura_none') return null
  const glow = `url(#${uid}-aura-glow)`

  switch (auraId) {
    case 'aura_mint':
      return (
        <g className="pointer-events-none">
          {/* Rising glowing mint bubbles & front energy wisp */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [4, -8, 4], opacity: [0.65, 1, 0.65] }}
            transition={reduceMotion ? undefined : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="46" cy="186" r="5" fill="#5EEAD4" fillOpacity="0.85" filter={glow} />
            <circle cx="156" cy="166" r="4" fill="#99F6E4" fillOpacity="0.9" filter={glow} />
            <circle cx="62" cy="116" r="3" fill="#CCFBF1" fillOpacity="0.85" />
            <circle cx="144" cy="212" r="3.8" fill="#2DD4BF" fillOpacity="0.85" filter={glow} />
            <path d="M 148 118 L 150 124 L 156 126 L 150 128 L 148 134 L 146 128 L 140 126 L 146 124 Z" fill="#CCFBF1" />
          </motion.g>
          <path
            d="M 46 226 C 78 238 124 238 156 224"
            fill="none"
            stroke="#5EEAD4"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeOpacity="0.75"
            filter={glow}
          />
        </g>
      )

    case 'aura_sakura':
      return (
        <g className="pointer-events-none">
          <motion.g
            animate={reduceMotion ? undefined : { y: [-4, 6, -4], x: [-2, 3, -2] }}
            transition={reduceMotion ? undefined : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <SakuraBlossom x={52} y={196} scale={0.9} rot={14} />
            <SakuraBlossom x={152} y={178} scale={1.05} rot={-22} />
            <SakuraBlossom x={144} y={64} scale={0.75} rot={32} />
            {/* Falling loose sakura petals across front */}
            <ellipse cx="64" cy="144" rx="5" ry="2.8" fill="#FBCFE8" transform="rotate(-32 64 144)" />
            <ellipse cx="136" cy="216" rx="4.5" ry="2.5" fill="#F9A8D4" transform="rotate(28 136 216)" />
            <ellipse cx="44" cy="128" rx="4" ry="2.2" fill="#FCE7F3" transform="rotate(18 44 128)" />
          </motion.g>
        </g>
      )

    case 'aura_wind':
      return (
        <g className="pointer-events-none">
          {/* Translucent wind-slash ribbons sweeping IN FRONT of waist & feet */}
          <motion.g
            animate={reduceMotion ? undefined : { x: [-4, 4, -4], opacity: [0.65, 1, 0.65] }}
            transition={reduceMotion ? undefined : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 38 214 C 74 232 132 230 164 206"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeOpacity="0.88"
              filter={glow}
            />
            <path
              d="M 44 168 C 78 184 128 180 158 158"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeOpacity="0.78"
              filter={glow}
            />
            <path
              d="M 54 114 C 82 124 120 120 146 106"
              fill="none"
              stroke="#BAE6FD"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
          </motion.g>
        </g>
      )

    case 'aura_solar':
      return (
        <g className="pointer-events-none">
          {/* Rising golden sparks & glowing ground energy ring */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [6, -10, 6], opacity: [0.6, 1, 0.6] }}
            transition={reduceMotion ? undefined : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M 44 176 L 47 183 L 54 186 L 47 189 L 44 196 L 41 189 L 34 186 L 41 183 Z" fill="#FEF08A" filter={glow} />
            <path d="M 156 146 L 159 152 L 165 155 L 159 158 L 156 164 L 153 158 L 147 155 L 153 152 Z" fill="#FDE047" filter={glow} />
            <circle cx="58" cy="212" r="3.2" fill="#FEF9C3" filter={glow} />
            <circle cx="144" cy="204" r="3.6" fill="#FACC15" filter={glow} />
            <circle cx="136" cy="76" r="2.6" fill="#FEF08A" />
          </motion.g>
          <path
            d="M 52 236 C 82 246 118 246 148 236"
            fill="none"
            stroke="#FDE047"
            strokeWidth="3.2"
            strokeLinecap="round"
            filter={glow}
          />
        </g>
      )

    case 'aura_fire':
      return (
        <g className="pointer-events-none">
          {/* Front curling flame wisps & rising glowing embers */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [5, -9, 5], opacity: [0.7, 1, 0.7] }}
            transition={reduceMotion ? undefined : { duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 44 226 C 50 208 62 204 58 190 C 66 202 68 218 60 232 Z"
              fill="#F97316"
              fillOpacity="0.88"
              filter={glow}
            />
            <path
              d="M 154 224 C 148 206 138 202 142 186 C 134 200 132 216 140 230 Z"
              fill="#FACC15"
              fillOpacity="0.88"
              filter={glow}
            />
            <circle cx="50" cy="158" r="3.4" fill="#FDE047" filter={glow} />
            <circle cx="152" cy="144" r="3.8" fill="#FB923C" filter={glow} />
            <circle cx="66" cy="108" r="2.4" fill="#FEF08A" />
            <circle cx="138" cy="102" r="2.8" fill="#FDBA74" />
          </motion.g>
        </g>
      )

    case 'aura_starlight':
      return (
        <g className="pointer-events-none">
          {/* Front half of tilted glowing cosmic ring crossing IN FRONT of torso! */}
          <path
            d="M 18 164 A 90 30 -18 0 0 182 106"
            fill="none"
            stroke="#C7D2FE"
            strokeWidth="5"
            strokeLinecap="round"
            strokeOpacity="0.92"
            filter={glow}
          />
          <path
            d="M 26 168 A 84 26 -18 0 0 174 112"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeOpacity="0.9"
          />
          <motion.g
            animate={reduceMotion ? undefined : { opacity: [0.65, 1, 0.65], scale: [0.92, 1.08, 0.92] }}
            transition={reduceMotion ? undefined : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '100px 150px', transformBox: 'view-box' }}
          >
            <path d="M 52 174 L 55 181 L 62 184 L 55 187 L 52 194 L 49 187 L 42 184 L 49 181 Z" fill="#FDE047" filter={glow} />
            <circle cx="146" cy="134" r="4" fill="#F472B6" filter={glow} />
            <circle cx="112" cy="162" r="2.8" fill="#E0F2FE" />
          </motion.g>
        </g>
      )

    case 'aura_prism':
      return (
        <g className="pointer-events-none">
          <motion.g
            animate={reduceMotion ? undefined : { y: [4, -7, 4], opacity: [0.75, 1, 0.75] }}
            transition={reduceMotion ? undefined : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Floating prismatic diamond shards */}
            <polygon points="48,170 55,180 48,190 41,180" fill="#2DD4BF" filter={glow} />
            <polygon points="154,154 161,164 154,174 147,164" fill="#F472B6" filter={glow} />
            <polygon points="56,96 61,103 56,110 51,103" fill="#FDE047" filter={glow} />
            <polygon points="146,204 152,212 146,220 140,212" fill="#60A5FA" filter={glow} />
          </motion.g>
        </g>
      )

    case 'aura_spark':
      return (
        <g className="pointer-events-none">
          {/* Forked glowing lightning bolts snapping in front of the avatar */}
          <motion.g
            animate={reduceMotion ? undefined : { opacity: [0.55, 1, 0.4, 1, 0.6] }}
            transition={reduceMotion ? undefined : { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 46 132 L 32 156 L 46 156 L 34 182"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={glow}
            />
            <path
              d="M 156 120 L 170 144 L 154 146 L 168 172"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={glow}
            />
            <path
              d="M 56 210 L 82 224 L 74 234 L 106 238"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={glow}
            />
          </motion.g>
        </g>
      )

    case 'aura_cyber':
      return (
        <g className="pointer-events-none">
          {/* Floating golden-cyan cyber energy symbols & pixel fragments (Wayground 67 vibe!) */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [4, -7, 4], opacity: [0.75, 1, 0.75] }}
            transition={reduceMotion ? undefined : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <text x="34" y="168" fill="#FDE047" fontSize="16" fontWeight="900" fontFamily="monospace" transform="rotate(-14 34 168)">
              +1
            </text>
            <text x="148" y="162" fill="#38BDF8" fontSize="16" fontWeight="900" fontFamily="monospace" transform="rotate(12 148 162)">
              ★
            </text>
            <text x="38" y="206" fill="#38BDF8" fontSize="14" fontWeight="900" fontFamily="monospace" transform="rotate(10 38 206)">
              ⚡
            </text>
            <text x="146" y="206" fill="#FDE047" fontSize="15" fontWeight="900" fontFamily="monospace" transform="rotate(-10 146 206)">
              99
            </text>
            <rect x="52" y="128" width="6" height="6" rx="1" fill="#FDE047" />
            <rect x="146" y="116" width="6" height="6" rx="1" fill="#38BDF8" />
          </motion.g>
        </g>
      )

    case 'aura_water':
      return (
        <g className="pointer-events-none">
          {/* Gentle front ocean wave ribbon & floating dewdrops */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [4, -6, 4], opacity: [0.72, 1, 0.72] }}
            transition={reduceMotion ? undefined : { duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <path d="M 46 168 C 46 168 52 178 52 182 A 6 6 0 1 1 40 182 C 40 178 46 168 46 168 Z" fill="#7DD3FC" stroke="#E0F2FE" strokeWidth="1" />
            <path d="M 154 148 C 154 148 159 156 159 159.5 A 5 5 0 1 1 149 159.5 C 149 156 154 148 154 148 Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1" />
            <path d="M 58 108 C 58 108 62 114 62 116.5 A 4 4 0 1 1 54 116.5 C 54 114 58 108 58 108 Z" fill="#BAE6FD" />
            <circle cx="144" cy="206" r="3.6" fill="#E0F2FE" fillOpacity="0.9" />
          </motion.g>
          <path
            d="M 40 218 C 72 234 128 234 160 216"
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeOpacity="0.88"
            filter={glow}
          />
        </g>
      )

    case 'aura_frost':
      return (
        <g className="pointer-events-none">
          {/* Floating snowflakes & sparkling frost shards in foreground */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [-4, 6, -4], opacity: [0.75, 1, 0.75] }}
            transition={reduceMotion ? undefined : { duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <SnowflakeEmblem x={48} y={182} scale={0.85} rot={16} color="#CFFAFE" />
            <SnowflakeEmblem x={152} y={168} scale={0.92} rot={-24} color="#E0F2FE" />
            <SnowflakeEmblem x={144} y={76} scale={0.65} rot={10} color="#FFFFFF" />
            <polygon points="56,130 61,139 56,148 51,139" fill="#E0F2FE" />
            <polygon points="146,210 151,217 146,224 141,217" fill="#67E8F9" />
          </motion.g>
          <path
            d="M 46 232 C 80 242 120 242 154 232"
            fill="none"
            stroke="#CFFAFE"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeOpacity="0.85"
            filter={glow}
          />
        </g>
      )

    case 'aura_nature':
      return (
        <g className="pointer-events-none">
          {/* Front curling vine & floating glowing leaves + forest fireflies */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [4, -6, 4], opacity: [0.72, 1, 0.72] }}
            transition={reduceMotion ? undefined : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <GlowingLeaf x={50} y={194} scale={0.88} rot={-28} fill="#4ADE80" />
            <GlowingLeaf x={150} y={156} scale={0.92} rot={32} fill="#86EFAC" />
            <GlowingLeaf x={62} y={114} scale={0.7} rot={18} fill="#BBF7D0" />
            <circle cx="44" cy="146" r="3" fill="#FEF08A" />
            <circle cx="148" cy="204" r="3.4" fill="#DCFCE7" />
            <circle cx="136" cy="92" r="2.6" fill="#FEF08A" />
          </motion.g>
          <path
            d="M 44 220 C 76 236 124 234 156 216"
            fill="none"
            stroke="#4ADE80"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeOpacity="0.85"
            filter={glow}
          />
        </g>
      )

    case 'aura_runic':
      return (
        <g className="pointer-events-none">
          {/* Floating arcane rune glyphs & ground magic seal */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [3, -6, 3], opacity: [0.7, 1, 0.7] }}
            transition={reduceMotion ? undefined : { duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <text x="34" y="164" fill="#E9D5FF" fontSize="15" fontWeight="800">◈</text>
            <text x="150" y="158" fill="#38BDF8" fontSize="15" fontWeight="800">⬡</text>
            <text x="42" y="206" fill="#FDE047" fontSize="13" fontWeight="800">✧</text>
            <text x="146" y="206" fill="#C084FC" fontSize="15" fontWeight="800">◈</text>
          </motion.g>
          <ellipse
            cx="100"
            cy="238"
            rx="56"
            ry="10"
            fill="none"
            stroke="#C084FC"
            strokeWidth="2.4"
            strokeDasharray="8 5"
            strokeOpacity="0.9"
            filter={glow}
          />
        </g>
      )

    case 'aura_ink':
      return (
        <g className="pointer-events-none">
          {/* Sweeping foreground sumi-e brushstroke slash & ink droplets */}
          <motion.g
            animate={reduceMotion ? undefined : { x: [-2, 3, -2], opacity: [0.82, 1, 0.82] }}
            transition={reduceMotion ? undefined : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M 38 214 C 76 232 130 226 164 202"
              fill="none"
              stroke="#0F172A"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeOpacity="0.88"
            />
            <path
              d="M 46 218 C 80 232 126 226 156 206"
              fill="none"
              stroke="#F8FAFC"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeDasharray="10 6"
            />
            <circle cx="48" cy="170" r="3.4" fill="#0F172A" stroke="#F8FAFC" strokeWidth="0.9" />
            <circle cx="154" cy="152" r="4" fill="#0F172A" stroke="#F8FAFC" strokeWidth="0.9" />
            <circle cx="144" cy="192" r="2.5" fill="#F8FAFC" />
          </motion.g>
        </g>
      )

    case 'aura_music':
      return (
        <g className="pointer-events-none">
          {/* Glowing musical notes floating up & rhythmic front soundwave */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [5, -8, 5], opacity: [0.75, 1, 0.75] }}
            transition={reduceMotion ? undefined : { duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <text x="36" y="166" fill="#F472B6" fontSize="20" fontWeight="900">♪</text>
            <text x="148" y="152" fill="#38BDF8" fontSize="22" fontWeight="900">♫</text>
            <text x="46" y="114" fill="#FDE047" fontSize="15" fontWeight="900">♪</text>
            <text x="146" y="206" fill="#C084FC" fontSize="18" fontWeight="900">♪</text>
          </motion.g>
          <path
            d="M 44 224 Q 64 214 82 226 T 120 226 T 156 222"
            fill="none"
            stroke="#F472B6"
            strokeWidth="3"
            strokeLinecap="round"
            filter={glow}
          />
        </g>
      )

    case 'aura_toxic':
      return (
        <g className="pointer-events-none">
          {/* Popping viscous acid bubbles & glowing miasma rings */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [6, -9, 6], opacity: [0.7, 1, 0.7] }}
            transition={reduceMotion ? undefined : { duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <circle cx="46" cy="186" r="7" fill="#84CC16" fillOpacity="0.82" stroke="#ECFCCB" strokeWidth="1.2" />
            <circle cx="43.5" cy="183.5" r="2" fill="#ECFCCB" />
            <circle cx="154" cy="166" r="6" fill="#A855F7" fillOpacity="0.82" stroke="#F3E8FF" strokeWidth="1.2" />
            <circle cx="152" cy="164" r="1.8" fill="#F3E8FF" />
            <circle cx="56" cy="134" r="4.5" fill="none" stroke="#BEF264" strokeWidth="1.8" strokeDasharray="3 3" />
            <circle cx="144" cy="212" r="5" fill="#A3E635" fillOpacity="0.85" />
            <circle cx="64" cy="218" r="3.6" fill="#C084FC" fillOpacity="0.88" />
          </motion.g>
        </g>
      )

    case 'aura_heart':
      return (
        <g className="pointer-events-none">
          {/* Floating cute pastel hearts & dreamy bokeh sparkles */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [5, -7, 5], opacity: [0.78, 1, 0.78] }}
            transition={reduceMotion ? undefined : { duration: 2.7, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <PastelHeart x={46} y={178} scale={1.05} rot={-16} fill="#FB7185" />
            <PastelHeart x={154} y={160} scale={1.1} rot={14} fill="#F472B6" />
            <PastelHeart x={56} y={114} scale={0.78} rot={-10} fill="#FDBA74" />
            <PastelHeart x={144} y={208} scale={0.85} rot={20} fill="#F9A8D4" />
            <circle cx="42" cy="212" r="3.2" fill="#FEF3C7" fillOpacity="0.9" />
            <circle cx="150" cy="112" r="3.6" fill="#FCE7F3" fillOpacity="0.9" />
          </motion.g>
        </g>
      )

    case 'aura_menacing':
      return (
        <g className="pointer-events-none">
          {/* Iconic JoJo-style manga onomatopoeia ゴゴゴ floating with menacing vibration */}
          <motion.g
            animate={reduceMotion ? undefined : { y: [3, -6, 3], x: [-1.5, 1.5, -1.5] }}
            transition={reduceMotion ? undefined : { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            filter={glow}
          >
            <text
              x="24"
              y="150"
              fill="#C084FC"
              stroke="#1E1B4B"
              strokeWidth="2.4"
              paintOrder="stroke"
              fontSize="24"
              fontWeight="900"
              transform="rotate(-14 24 150)"
            >
              ゴ
            </text>
            <text
              x="146"
              y="138"
              fill="#E879F9"
              stroke="#1E1B4B"
              strokeWidth="2.4"
              paintOrder="stroke"
              fontSize="26"
              fontWeight="900"
              transform="rotate(12 146 138)"
            >
              ゴ
            </text>
            <text
              x="34"
              y="206"
              fill="#A855F7"
              stroke="#1E1B4B"
              strokeWidth="2"
              paintOrder="stroke"
              fontSize="19"
              fontWeight="900"
              transform="rotate(-8 34 206)"
            >
              ゴ
            </text>
            <text
              x="148"
              y="204"
              fill="#C084FC"
              stroke="#1E1B4B"
              strokeWidth="2"
              paintOrder="stroke"
              fontSize="20"
              fontWeight="900"
              transform="rotate(10 148 204)"
            >
              ゴ
            </text>
          </motion.g>
        </g>
      )

    default:
      return null
  }
}

/* Crisp Iconic Emblems for Aura Cards in the Shop Grid (like Wayground's Wind/Sakura/Fire icons!) */
function AuraShopIcon({ auraId, uid }) {
  const glow = `url(#${uid}-aura-glow)`
  switch (auraId) {
    case 'aura_mint':
      return (
        <g filter={glow}>
          <circle cx="100" cy="130" r="36" fill="#14B8A6" fillOpacity="0.24" />
          <path d="M 74 148 C 72 114 96 92 126 96 C 122 128 104 148 74 148 Z" fill="#2DD4BF" />
          <path d="M 74 148 C 90 132 104 118 122 100" stroke="#CCFBF1" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="68" cy="108" r="5" fill="#99F6E4" />
          <circle cx="134" cy="144" r="4" fill="#5EEAD4" />
        </g>
      )
    case 'aura_sakura':
      return (
        <g filter={glow}>
          <circle cx="100" cy="130" r="34" fill="#F472B6" fillOpacity="0.22" />
          <SakuraBlossom x={100} y={130} scale={2.5} rot={-12} />
        </g>
      )
    case 'aura_wind':
      return (
        <g filter={glow}>
          <path d="M 62 104 C 82 90 124 90 138 106 C 148 118 126 126 102 124 C 76 122 66 132 82 140 C 98 148 124 142 128 152 C 132 162 104 166 94 174" fill="none" stroke="#38BDF8" strokeWidth="9" strokeLinecap="round" />
          <path d="M 68 104 C 86 94 120 94 132 106 C 138 114 122 120 102 118 C 80 116 74 128 86 134" fill="none" stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" />
        </g>
      )
    case 'aura_solar':
      return (
        <g filter={glow}>
          <path d="M 100 78 L 112 106 L 140 94 L 126 122 L 148 140 L 118 144 L 122 174 L 100 156 L 78 174 L 82 144 L 52 140 L 74 122 L 60 94 L 88 106 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="100" cy="130" r="14" fill="#FEF9C3" />
        </g>
      )
    case 'aura_fire':
      return (
        <g filter={glow}>
          <path d="M 102 74 C 122 96 138 116 134 144 C 130 166 116 176 100 176 C 80 176 66 160 68 136 C 70 118 82 108 82 96 C 90 106 94 106 96 94 C 98 84 100 78 102 74 Z" fill="#F97316" />
          <path d="M 100 108 C 114 122 120 136 118 152 C 116 164 108 170 100 170 C 90 170 84 160 84 146 C 84 134 94 122 100 108 Z" fill="#FDE047" />
        </g>
      )
    case 'aura_starlight':
      return (
        <g filter={glow}>
          <circle cx="100" cy="130" r="24" fill="#6366F1" />
          <ellipse cx="100" cy="130" rx="48" ry="16" fill="none" stroke="#C7D2FE" strokeWidth="6" transform="rotate(-22 100 130)" />
          <path d="M 134 94 L 137 102 L 145 105 L 137 108 L 134 116 L 131 108 L 123 105 L 131 102 Z" fill="#FDE047" />
        </g>
      )
    case 'aura_prism':
      return (
        <g filter={glow}>
          <polygon points="100,82 138,130 100,178 62,130" fill={`url(#${uid}-aura-prism-stroke)`} stroke="#FFFFFF" strokeWidth="3" />
          <polygon points="100,100 122,130 100,160 78,130" fill="#FFFFFF" fillOpacity="0.35" />
        </g>
      )
    case 'aura_spark':
      return (
        <g filter={glow}>
          <path d="M 110 76 L 74 134 H 100 L 90 182 L 128 122 H 102 Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      )
    case 'aura_cyber':
      return (
        <g filter={glow}>
          <text x="64" y="146" fill="#FDE047" fontSize="42" fontWeight="900" fontFamily="monospace">
            99
          </text>
          <text x="68" y="142" fill="#38BDF8" fontSize="42" fontWeight="900" fontFamily="monospace" fillOpacity="0.65">
            99
          </text>
        </g>
      )
    case 'aura_water':
      return (
        <g filter={glow}>
          <ellipse cx="100" cy="158" rx="38" ry="11" fill="none" stroke="#38BDF8" strokeWidth="3.5" />
          <ellipse cx="100" cy="158" rx="22" ry="6" fill="none" stroke="#BAE6FD" strokeWidth="2.5" />
          <path d="M 100 84 C 100 84 124 116 124 132 A 24 24 0 1 1 76 132 C 76 116 100 84 100 84 Z" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="2.8" />
          <path d="M 88 128 C 88 118 94 108 98 102" fill="none" stroke="#E0F2FE" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )
    case 'aura_frost':
      return (
        <g filter={glow}>
          <circle cx="100" cy="130" r="36" fill="#67E8F9" fillOpacity="0.2" />
          <SnowflakeEmblem x={100} y={130} scale={3.1} rot={0} color="#E0F2FE" />
          <polygon points="100,118 110,130 100,142 90,130" fill="#67E8F9" fillOpacity="0.85" />
        </g>
      )
    case 'aura_nature':
      return (
        <g filter={glow}>
          <circle cx="100" cy="130" r="36" fill="#22C55E" fillOpacity="0.2" />
          <path d="M 74 166 C 84 148 98 134 124 106" fill="none" stroke="#4ADE80" strokeWidth="5" strokeLinecap="round" />
          <GlowingLeaf x={86} y={120} scale={2.1} rot={-34} fill="#22C55E" />
          <GlowingLeaf x={118} y={138} scale={2.1} rot={36} fill="#4ADE80" />
          <circle cx="128" cy="100" r="4.5" fill="#FEF08A" />
        </g>
      )
    case 'aura_runic':
      return (
        <g filter={glow}>
          <circle cx="100" cy="130" r="40" fill="#A855F7" fillOpacity="0.16" stroke="#C084FC" strokeWidth="3.5" />
          <circle cx="100" cy="130" r="31" fill="none" stroke="#E9D5FF" strokeWidth="1.8" strokeDasharray="5 4" />
          <polygon points="100,92 133,149 67,149" fill="none" stroke="#E9D5FF" strokeWidth="2.6" />
          <polygon points="100,168 133,111 67,111" fill="none" stroke="#38BDF8" strokeWidth="2.4" />
          <circle cx="100" cy="130" r="5" fill="#FDE047" />
        </g>
      )
    case 'aura_ink':
      return (
        <g>
          <path
            d="M 72 158 C 56 138 60 104 82 92 C 106 80 136 94 138 122 C 140 148 118 168 92 166"
            fill="none"
            stroke="#0F172A"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 74 152 C 62 134 66 106 86 96 C 106 86 130 98 132 122"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="12 6"
          />
          <circle cx="136" cy="94" r="4.5" fill="#0F172A" />
          <circle cx="66" cy="164" r="3.5" fill="#0F172A" />
        </g>
      )
    case 'aura_music':
      return (
        <g filter={glow}>
          <circle cx="100" cy="130" r="36" fill="#EC4899" fillOpacity="0.18" />
          <rect x="68" y="148" width="7" height="22" rx="3.5" fill="#38BDF8" />
          <rect x="80" y="138" width="7" height="32" rx="3.5" fill="#A855F7" />
          <rect x="113" y="140" width="7" height="30" rx="3.5" fill="#A855F7" />
          <rect x="125" y="150" width="7" height="20" rx="3.5" fill="#EC4899" />
          <text x="80" y="138" fill="#F472B6" fontSize="50" fontWeight="900">♫</text>
        </g>
      )
    case 'aura_toxic':
      return (
        <g filter={glow}>
          <circle cx="100" cy="132" r="36" fill="#84CC16" fillOpacity="0.22" />
          <circle cx="88" cy="138" r="16" fill="#84CC16" stroke="#ECFCCB" strokeWidth="2.4" />
          <circle cx="83" cy="132" r="4" fill="#ECFCCB" />
          <circle cx="116" cy="126" r="12" fill="#A855F7" stroke="#F3E8FF" strokeWidth="2.2" />
          <circle cx="112" cy="122" r="3" fill="#F3E8FF" />
          <circle cx="106" cy="154" r="8" fill="#BEF264" />
          <circle cx="98" cy="102" r="6" fill="none" stroke="#A3E635" strokeWidth="2.4" strokeDasharray="3 3" />
        </g>
      )
    case 'aura_heart':
      return (
        <g filter={glow}>
          <circle cx="100" cy="130" r="36" fill="#FB7185" fillOpacity="0.22" />
          <PastelHeart x={100} y={134} scale={3.6} rot={-6} fill="#FB7185" />
          <PastelHeart x={130} y={102} scale={1.3} rot={16} fill="#FDBA74" />
          <circle cx="70" cy="108" r="5" fill="#FEF3C7" fillOpacity="0.9" />
        </g>
      )
    case 'aura_menacing':
      return (
        <g filter={glow}>
          <circle cx="100" cy="130" r="38" fill="#9333EA" fillOpacity="0.24" />
          <text
            x="64"
            y="148"
            fill="#C084FC"
            stroke="#1E1B4B"
            strokeWidth="4"
            paintOrder="stroke"
            fontSize="44"
            fontWeight="900"
            transform="rotate(-10 82 132)"
          >
            ゴ
          </text>
          <text
            x="102"
            y="136"
            fill="#E879F9"
            stroke="#1E1B4B"
            strokeWidth="3.5"
            paintOrder="stroke"
            fontSize="36"
            fontWeight="900"
            transform="rotate(10 116 124)"
          >
            ゴ
          </text>
        </g>
      )
    default:
      return null
  }
}

/* ───────────────────────── 2. SOFT-SHADED ORGANIC FOOTWEAR (NO HARSH OUTLINES) ───────────────────────── */
function SoftFootwear({ footwearId, bodyColor, shadeColor, reduceMotion }) {
  const id = footwearId || 'shoe_none'

  if (id === 'shoe_none') {
    return (
      <g>
        <ellipse cx="81" cy="224" rx="14" ry="8" fill={bodyColor} />
        <ellipse cx="83" cy="227" rx="11" ry="4" fill={shadeColor} fillOpacity="0.45" />
        <ellipse cx="77" cy="221" rx="5" ry="2.2" fill="#FFFFFF" fillOpacity="0.35" />

        <ellipse cx="119" cy="224" rx="14" ry="8" fill={bodyColor} />
        <ellipse cx="117" cy="227" rx="11" ry="4" fill={shadeColor} fillOpacity="0.45" />
        <ellipse cx="115" cy="221" rx="5" ry="2.2" fill="#FFFFFF" fillOpacity="0.35" />
      </g>
    )
  }

  const palette = {
    shoe_white: { upper: '#F8FAFC', shade: '#94A3B8', sole: '#CBD5E1', lace: '#3B5BFF' },
    shoe_pink_high: { upper: '#EC4899', shade: '#9D174D', sole: '#F8FAFC', lace: '#FFFFFF' },
    shoe_purple: { upper: '#8B5CF6', shade: '#4C1D95', sole: '#F1F5F9', lace: '#FACC15' },
    shoe_ninja: { upper: '#1E3A8A', shade: '#0F172A', sole: '#334155', lace: '#94A3B8' },
    shoe_boots: { upper: '#334155', shade: '#0F172A', sole: '#0F172A', lace: '#1CE3C8' },
    shoe_red_boots: { upper: '#DC2626', shade: '#7F1D1D', sole: '#450A0A', lace: '#F8FAFC' },
    shoe_amber: { upper: '#F59E0B', shade: '#92400E', sole: '#451A03', lace: '#FEF3C7' },
    shoe_web: { upper: '#DC2626', shade: '#7F1D1D', sole: '#0F172A', lace: '#FFFFFF' },
    shoe_cyber: { upper: '#0F172A', shade: '#020617', sole: '#1CE3C8', lace: '#38BDF8' },
    shoe_rocket: { upper: '#EF4444', shade: '#991B1B', sole: '#F8FAFC', lace: '#FDE047' },
    shoe_thruster: { upper: '#DC2626', shade: '#7F1D1D', sole: '#FACC15', lace: '#38BDF8' },
  }[id] || { upper: '#F8FAFC', shade: '#94A3B8', sole: '#CBD5E1', lace: '#3B5BFF' }

  const renderShoe = (isRight) => {
    const cx = isRight ? 120 : 80
    return (
      <g>
        {(id === 'shoe_rocket' || id === 'shoe_thruster') && (
          <motion.path
            d={`M ${cx - 6} 230 L ${cx} 246 L ${cx + 6} 230 Z`}
            fill={id === 'shoe_thruster' ? '#38BDF8' : '#F59E0B'}
            animate={reduceMotion ? undefined : { scaleY: [0.8, 1.28, 0.8] }}
            transition={reduceMotion ? undefined : { duration: 0.42, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: `${cx}px 230px`, transformBox: 'view-box' }}
          />
        )}
        {/* Plush Rounded 3D Shoe Upper */}
        <path
          d={
            isRight
              ? 'M 105 213 C 110 209, 128 210, 136 218 C 140 222, 140 228, 134 230 L 106 230 C 103 228, 103 217, 105 213 Z'
              : 'M 95 213 C 90 209, 72 210, 64 218 C 60 222, 60 228, 66 230 L 94 230 C 97 228, 97 217, 95 213 Z'
          }
          fill={palette.upper}
        />
        {/* Soft Bottom Shade & Sole */}
        <rect x={isRight ? 104 : 62} y="225" width="34" height="6.5" rx="3.25" fill={palette.sole} />
        <rect x={isRight ? 104 : 62} y="229" width="34" height="2.5" rx="1.2" fill={palette.shade} fillOpacity="0.45" />
        {/* Laces & Glossy Toe Highlight */}
        <line x1={isRight ? 113 : 74} y1="217" x2={isRight ? 124 : 85} y2="217" stroke={palette.lace} strokeWidth="2.4" strokeLinecap="round" />
        <line x1={isRight ? 115 : 76} y1="221" x2={isRight ? 126 : 87} y2="221" stroke={palette.lace} strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx={isRight ? 130 : 70} cy="218" rx="4.5" ry="2" fill="#FFFFFF" fillOpacity="0.45" />
      </g>
    )
  }

  return (
    <g>
      {renderShoe(false)}
      {renderShoe(true)}
    </g>
  )
}

/* ───────────────────────── 3. ORGANIC SOFT-SHADED LEGS & BOTTOMWEAR ───────────────────────── */
function SoftBottomwear({ bottomwearId, bodyColor, shadeColor, uid }) {
  const id = bottomwearId || 'bot_none'

  if (id === 'bot_none') {
    return (
      <g>
        {/* Organic Tapered Plush Legs in Geo-Squad Color */}
        <path
          d="M 74 176 C 72 192, 74 208, 76 220 L 92 220 C 95 206, 97 194, 100 186 C 103 194, 105 206, 108 220 L 124 220 C 126 208, 128 192, 126 176 Z"
          fill={`url(#${uid}-body)`}
        />
        <path
          d="M 100 186 C 97 194, 95 206, 92 220 L 87 220 C 90 204, 93 190, 100 182 C 107 190, 110 204, 113 220 L 108 220 C 105 206, 103 194, 100 186 Z"
          fill={shadeColor}
          fillOpacity="0.38"
        />
      </g>
    )
  }

  if (id === 'bot_shorts' || id === 'bot_denim_shorts') {
    const isDenim = id === 'bot_denim_shorts'
    return (
      <g>
        <path d="M 77 196 L 91 196 L 90 220 L 78 220 Z" fill={`url(#${uid}-body)`} />
        <path d="M 109 196 L 123 196 L 122 220 L 110 220 Z" fill={`url(#${uid}-body)`} />
        <path
          d="M 70 174 C 68 186, 67 195, 68 202 C 76 205, 88 205, 95 202 L 100 189 L 105 202 C 112 205, 124 205, 132 202 C 133 195, 132 186, 130 174 Z"
          fill={isDenim ? '#2563EB' : '#F59E0B'}
        />
        <path d="M 70 174 L 130 174 L 130 181 L 70 181 Z" fill={isDenim ? '#1D4ED8' : '#B45309'} fillOpacity="0.45" />
        {isDenim && (
          <>
            <rect x="68" y="198" width="27" height="4.5" rx="2" fill="#F8FAFC" />
            <rect x="105" y="198" width="27" height="4.5" rx="2" fill="#F8FAFC" />
          </>
        )}
      </g>
    )
  }

  if (id === 'bot_skirt' || id === 'bot_plaid_skirt') {
    const isPlaid = id === 'bot_plaid_skirt'
    return (
      <g>
        <path d="M 78 198 L 91 198 L 90 220 L 79 220 Z" fill={`url(#${uid}-body)`} />
        <path d="M 109 198 L 122 198 L 121 220 L 110 220 Z" fill={`url(#${uid}-body)`} />
        <path
          d="M 71 174 C 66 188, 60 198, 57 207 C 78 214, 122 214, 143 207 C 140 198, 134 188, 129 174 Z"
          fill={isPlaid ? '#BE123C' : '#C084FC'}
        />
        <path d="M 84 176 L 76 209" stroke={isPlaid ? '#1E293B' : '#9333EA'} strokeWidth="2.8" strokeOpacity="0.55" strokeLinecap="round" />
        <path d="M 100 176 L 100 211" stroke={isPlaid ? '#1E293B' : '#9333EA'} strokeWidth="2.8" strokeOpacity="0.55" strokeLinecap="round" />
        <path d="M 116 176 L 124 209" stroke={isPlaid ? '#1E293B' : '#9333EA'} strokeWidth="2.8" strokeOpacity="0.55" strokeLinecap="round" />
        {isPlaid && (
          <path d="M 63 196 Q 100 202, 137 196" fill="none" stroke="#FDE047" strokeWidth="2.2" strokeOpacity="0.7" />
        )}
        <path d="M 72 178 C 86 181, 114 181, 128 178" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.35" />
      </g>
    )
  }

  if (id === 'bot_hakama') {
    return (
      <g>
        <path
          d="M 69 174 C 63 192, 60 208, 63 220 L 96 220 L 100 194 L 104 220 L 137 220 C 140 208, 137 192, 131 174 Z"
          fill="#111827"
        />
        <line x1="80" y1="178" x2="76" y2="218" stroke="#374151" strokeWidth="2.2" />
        <line x1="120" y1="178" x2="124" y2="218" stroke="#374151" strokeWidth="2.2" />
        <rect x="69" y="174" width="62" height="6" rx="2" fill="#F8FAFC" />
      </g>
    )
  }

  const colors = {
    bot_jeans: { main: '#3B82F6', shade: '#1D4ED8', trim: '#93C5FD' },
    bot_purple: { main: '#7E22CE', shade: '#4C1D95', trim: '#C084FC' },
    bot_cargo: { main: '#334155', shade: '#0F172A', trim: '#64748B' },
    bot_cap: { main: '#1D4ED8', shade: '#1E3A8A', trim: '#DC2626' },
    bot_hulk: { main: '#7E22CE', shade: '#581C87', trim: '#A855F7' },
    bot_panther: { main: '#0F172A', shade: '#020617', trim: '#A855F7' },
    bot_sentry: { main: '#FACC15', shade: '#CA8A04', trim: '#1D4ED8' },
    bot_jogger: { main: '#1E293B', shade: '#090E21', trim: '#1CE3C8' },
    bot_shinobi: { main: '#F97316', shade: '#C2410C', trim: '#F8FAFC' },
    bot_web: { main: '#1D4ED8', shade: '#1E3A8A', trim: '#DC2626' },
    bot_iron: { main: '#DC2626', shade: '#7F1D1D', trim: '#FACC15' },
  }[id] || { main: '#3B82F6', shade: '#1D4ED8', trim: '#93C5FD' }

  return (
    <g>
      {/* Plush Bottomwear Base */}
      <path
        d="M 71 174 C 68 190, 70 206, 73 219 L 94 219 C 96 205, 98 194, 100 187 C 102 194, 104 205, 106 219 L 127 219 C 130 206, 132 190, 129 174 Z"
        fill={colors.main}
      />
      {/* 3D Cylindrical Fabric Lighting Wrap + Waistband AO + Knee Folds */}
      <path
        d="M 71 174 C 68 190, 70 206, 73 219 L 94 219 C 96 205, 98 194, 100 187 C 102 194, 104 205, 106 219 L 127 219 C 130 206, 132 190, 129 174 Z"
        fill={`url(#${uid}-fabric-3d)`}
        className="pointer-events-none"
      />
      {/* Soft Inner-Leg Ambient Occlusion */}
      <path
        d="M 100 187 C 98 194, 96 205, 94 219 L 87 219 C 90 203, 94 190, 100 182 C 106 190, 110 203, 113 219 L 106 219 C 104 205, 102 194, 100 187 Z"
        fill={colors.shade}
        fillOpacity="0.48"
      />
      {/* Subtle Fabric Creases & Cuff Hem Highlights */}
      <path d="M 73 196 Q 82 199, 91 196" fill="none" stroke="#000000" strokeWidth="1.6" strokeOpacity="0.16" strokeLinecap="round" />
      <path d="M 109 196 Q 118 199, 127 196" fill="none" stroke="#000000" strokeWidth="1.6" strokeOpacity="0.16" strokeLinecap="round" />
      <path d="M 73 215 L 94 215 M 106 215 L 127 215" stroke="#000000" strokeWidth="2.2" strokeOpacity="0.2" strokeLinecap="round" />
      <path d="M 75 180 C 74 192, 75 204, 77 213" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeOpacity="0.26" />
      {id === 'bot_cargo' && (
        <>
          <rect x="68" y="191" width="9" height="12" rx="3" fill={colors.trim} />
          <rect x="123" y="191" width="9" height="12" rx="3" fill={colors.trim} />
        </>
      )}
      {id === 'bot_jogger' && (
        <>
          <path d="M 73 180 C 72 193, 73 205, 75 215" fill="none" stroke={colors.trim} strokeWidth="3" strokeLinecap="round" />
          <path d="M 127 180 C 128 193, 127 205, 125 215" fill="none" stroke={colors.trim} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {id === 'bot_shinobi' && (
        <rect x="108" y="192" width="18" height="9" rx="2.5" fill="#F8FAFC" />
      )}
      {id === 'bot_iron' && (
        <>
          <rect x="74" y="190" width="16" height="14" rx="4" fill="#FACC15" />
          <rect x="110" y="190" width="16" height="14" rx="4" fill="#FACC15" />
        </>
      )}
      {id === 'bot_web' && (
        <>
          <rect x="73" y="205" width="21" height="14" rx="3" fill="#DC2626" />
          <rect x="106" y="205" width="21" height="14" rx="3" fill="#DC2626" />
        </>
      )}
      {id === 'bot_panther' && (
        <>
          <path d="M 74 182 L 76 214" stroke="#A855F7" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 126 182 L 124 214" stroke="#A855F7" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
      {id === 'bot_sentry' && (
        <rect x="70" y="174" width="60" height="6" rx="2" fill="#1D4ED8" />
      )}
      {id === 'bot_hulk' && (
        <path d="M 71 213 L 78 219 L 85 213 L 93 219 M 107 219 L 114 213 L 121 219 L 128 213" fill="none" stroke="#4C1D95" strokeWidth="2.5" strokeLinejoin="round" />
      )}
    </g>
  )
}

/* ───────────────────────── 4. EXPRESSIVE INSIDE-OUT ARMS & SOFT 3D TORSO + FULL GARMENTS ───────────────────────── */
function SoftTopwearAndArms({
  topwearId,
  bodyColor,
  shadeColor,
  armPose,
  uid,
  reduceMotion,
  isThumbnail = false,
}) {
  const id = topwearId || 'top_none'
  const isBare = id === 'top_none'

  const styleMap = isBare
    ? { torso: `url(#${uid}-body)`, sleeve: bodyColor, cuff: null, shade: shadeColor }
    : {
        top_tee: { torso: '#F8FAFC', sleeve: '#F1F5F9', cuff: '#3B5BFF', shade: '#94A3B8' },
        top_office_tie: { torso: '#F8FAFC', sleeve: '#F1F5F9', cuff: '#CBD5E1', shade: '#94A3B8' },
        top_hoodie: { torso: '#2563EB', sleeve: '#2563EB', cuff: '#1CE3C8', shade: '#1E3A8A' },
        top_hoodie_lilac: { torso: '#C4B5FD', sleeve: '#C4B5FD', cuff: '#A78BFA', shade: '#7C3AED' },
        top_suit_purple: { torso: '#7E22CE', sleeve: '#7E22CE', cuff: '#22C55E', shade: '#4C1D95' },
        top_varsity: { torso: '#E11D48', sleeve: '#F8FAFC', cuff: '#E11D48', shade: '#881337' },
        top_batik: { torso: '#92400E', sleeve: '#78350F', cuff: '#F59E0B', shade: '#451A03' },
        top_bomber: { torso: '#10B981', sleeve: '#059669', cuff: '#064E3B', shade: '#065F46' },
        top_royal: { torso: '#1E3A8A', sleeve: '#1E3A8A', cuff: '#F59E0B', shade: '#0F172A' },
        top_iron: { torso: '#DC2626', sleeve: '#DC2626', cuff: '#FACC15', shade: '#7F1D1D' },
        top_warmachine: { torso: '#475569', sleeve: '#334155', cuff: '#94A3B8', shade: '#0F172A' },
        top_cap: { torso: '#1D4ED8', sleeve: '#1D4ED8', cuff: '#DC2626', shade: '#1E3A8A' },
        top_thor: { torso: '#1E293B', sleeve: '#334155', cuff: '#94A3B8', shade: '#0F172A', cape: '#DC2626' },
        top_hulk: { torso: '#16A34A', sleeve: '#15803D', cuff: '#7E22CE', shade: '#14532D' },
        top_widow: { torso: '#111827', sleeve: '#0F172A', cuff: '#FACC15', shade: '#020617' },
        top_hawkeye: { torso: '#4C1D95', sleeve: '#1E1B4B', cuff: '#7C3AED', shade: '#2E1065' },
        top_web: { torso: '#DC2626', sleeve: '#DC2626', cuff: '#1D4ED8', shade: '#7F1D1D' },
        top_panther: { torso: '#0F172A', sleeve: '#0F172A', cuff: '#A855F7', shade: '#020617' },
        top_strange: { torso: '#1E3A8A', sleeve: '#1E3A8A', cuff: '#F59E0B', shade: '#0F172A', cape: '#DC2626' },
        top_scarlet: { torso: '#9F1239', sleeve: '#881337', cuff: '#FB7185', shade: '#4C0519', cape: '#BE123C' },
        top_vision: { torso: '#0F766E', sleeve: '#115E59', cuff: '#FACC15', shade: '#134E4A', cape: '#FACC15' },
        top_cmarvel: { torso: '#DC2626', sleeve: '#1D4ED8', cuff: '#FACC15', shade: '#7F1D1D' },
        top_antman: { torso: '#B91C1C', sleeve: '#1E293B', cuff: '#94A3B8', shade: '#7F1D1D' },
        top_bucky: { torso: '#1E293B', sleeve: '#1E293B', leftSleeve: '#CBD5E1', cuff: '#475569', shade: '#0F172A' },
        top_starlord: { torso: '#881337', sleeve: '#9F1239', cuff: '#475569', shade: '#4C0519' },
        top_doom: { torso: '#94A3B8', sleeve: '#047857', cuff: '#64748B', shade: '#475569', cape: '#047857' },
        top_sentry: { torso: '#FACC15', sleeve: '#EAB308', cuff: '#1D4ED8', shade: '#A16207', cape: '#1D4ED8' },
        top_f4: { torso: '#2563EB', sleeve: '#2563EB', cuff: '#FFFFFF', shade: '#1E40AF' },
        top_xmen: { torso: '#FACC15', sleeve: '#1E3A8A', cuff: '#DC2626', shade: '#CA8A04' },
        top_shinobi: { torso: '#F97316', sleeve: '#F97316', cuff: '#1E293B', shade: '#C2410C' },
        top_haori: { torso: '#10B981', sleeve: '#10B981', cuff: '#0F172A', shade: '#065F46' },
        top_pirate: { torso: '#DC2626', sleeve: '#DC2626', cuff: '#FACC15', shade: '#7F1D1D' },
        top_sorcerer: { torso: '#111827', sleeve: '#111827', cuff: '#334155', shade: '#020617' },
      }[id] || { torso: `url(#${uid}-body)`, sleeve: bodyColor, cuff: null, shade: shadeColor }

  // Expressive curved arm paths per Inside-Out personality pose!
  const armConfigs = {
    cheer: {
      leftD: 'M 72 132 C 56 124, 46 112, 42 98',
      rightD: 'M 128 132 C 144 124, 154 112, 158 98',
      leftHand: { cx: 41, cy: 95 },
      rightHand: { cx: 159, cy: 95 },
      sway: [-4, 5, -4],
    },
    excited: {
      leftD: 'M 72 130 C 52 128, 42 114, 36 102',
      rightD: 'M 128 130 C 148 128, 158 114, 164 102',
      leftHand: { cx: 35, cy: 100 },
      rightHand: { cx: 165, cy: 100 },
      sway: [-6, 6, -6],
    },
    sassy: {
      leftD: 'M 72 132 C 50 140, 50 158, 69 164',
      rightD: 'M 128 132 C 146 138, 154 126, 156 114',
      leftHand: { cx: 70, cy: 164 },
      rightHand: { cx: 156, cy: 111 },
      sway: [-2, 3, -2],
    },
    akimbo: {
      leftD: 'M 72 132 C 48 140, 48 158, 69 165',
      rightD: 'M 128 132 C 152 140, 152 158, 131 165',
      leftHand: { cx: 70, cy: 165 },
      rightHand: { cx: 130, cy: 165 },
      sway: [-1.5, 1.5, -1.5],
    },
    fists: {
      leftD: 'M 70 132 C 54 140, 50 156, 54 170',
      rightD: 'M 130 132 C 146 140, 150 156, 146 170',
      leftHand: { cx: 55, cy: 173 },
      rightHand: { cx: 145, cy: 173 },
      sway: [-2, 2, -2],
    },
    polite: {
      leftD: 'M 72 132 C 58 146, 68 160, 88 158',
      rightD: 'M 128 132 C 142 146, 132 160, 112 158',
      leftHand: { cx: 90, cy: 158 },
      rightHand: { cx: 110, cy: 158 },
      sway: [-1.5, 1.5, -1.5],
    },
    cozy: {
      leftD: 'M 72 134 C 58 148, 62 164, 78 168',
      rightD: 'M 128 134 C 142 148, 138 164, 122 168',
      leftHand: { cx: 80, cy: 168 },
      rightHand: { cx: 120, cy: 168 },
      sway: [-1.2, 1.2, -1.2],
    },
    slouch: {
      leftD: 'M 74 134 C 60 150, 58 170, 62 184',
      rightD: 'M 126 134 C 140 150, 142 170, 138 184',
      leftHand: { cx: 63, cy: 186 },
      rightHand: { cx: 137, cy: 186 },
      sway: [-2, 2, -2],
    },
  }

  const pose = armConfigs[armPose] || armConfigs.cheer
  const isMetallicSuit = ['top_iron', 'top_warmachine', 'top_thor', 'top_doom', 'top_sentry'].includes(id)
  const torsoPathD =
    'M 74 122 C 86 117, 114 117, 126 122 C 134 134, 136 160, 132 178 C 118 184, 82 184, 68 178 C 64 160, 66 134, 74 122 Z'

  return (
    <g>
      {/* Flowing Hero Cape Behind Torso (with 3D fabric fold shading) */}
      {styleMap.cape && (
        <g>
          <path
            d="M 70 123 C 54 146, 52 178, 56 208 Q 100 218, 144 208 C 148 178, 146 146, 130 123 Z"
            fill={styleMap.cape}
            fillOpacity="0.94"
          />
          <path
            d="M 70 123 C 54 146, 52 178, 56 208 Q 100 218, 144 208 C 148 178, 146 146, 130 123 Z"
            fill={`url(#${uid}-fabric-3d)`}
          />
          <path d="M 74 140 C 68 164, 68 188, 70 207" fill="none" stroke="#000000" strokeWidth="3" strokeOpacity="0.16" strokeLinecap="round" />
          <path d="M 126 140 C 132 164, 132 188, 130 207" fill="none" stroke="#000000" strokeWidth="3" strokeOpacity="0.16" strokeLinecap="round" />
        </g>
      )}

      {/* In Shop Thumbnail Mode: Clean Wayground-style Hanging Sleeves (no floating hands!) */}
      {isThumbnail ? (
        <g>
          <path
            d="M 74 123 C 58 128, 50 144, 48 164 C 54 169, 62 169, 67 166 C 69 152, 71 142, 75 135 Z"
            fill={styleMap.leftSleeve || styleMap.sleeve}
          />
          <path
            d="M 74 123 C 58 128, 50 144, 48 164 C 54 169, 62 169, 67 166 C 69 152, 71 142, 75 135 Z"
            fill={`url(#${uid}-fabric-3d)`}
          />
          <path
            d="M 126 123 C 142 128, 150 144, 152 164 C 146 169, 138 169, 133 166 C 131 152, 129 142, 125 135 Z"
            fill={styleMap.sleeve}
          />
          <path
            d="M 126 123 C 142 128, 150 144, 152 164 C 146 169, 138 169, 133 166 C 131 152, 129 142, 125 135 Z"
            fill={`url(#${uid}-fabric-3d)`}
          />
          {/* Subtle Cuff Trim on Thumbnail Sleeves */}
          {styleMap.cuff && (
            <>
              <path d="M 49 160 Q 58 164, 66 161" fill="none" stroke={styleMap.cuff} strokeWidth="4" strokeLinecap="round" />
              <path d="M 134 161 Q 142 164, 151 160" fill="none" stroke={styleMap.cuff} strokeWidth="4" strokeLinecap="round" />
            </>
          )}
        </g>
      ) : (
        <>
          {/* Left Expressive Curved Arm */}
          <motion.g
            style={{ transformOrigin: '72px 132px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: pose.sway }}
            transition={reduceMotion ? undefined : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d={pose.leftD} fill="none" stroke={styleMap.leftSleeve || styleMap.sleeve} strokeWidth="15.5" strokeLinecap="round" />
            <path d={pose.leftD} fill="none" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" strokeOpacity="0.26" />
            <path d={pose.leftD} fill="none" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.14" transform="translate(1.5, 2.5)" />
            <circle cx={pose.leftHand.cx} cy={pose.leftHand.cy} r="8.5" fill={styleMap.leftSleeve || bodyColor} />
            <circle cx={pose.leftHand.cx - 2} cy={pose.leftHand.cy - 2.5} r="3.2" fill="#FFFFFF" fillOpacity="0.4" />
          </motion.g>

          {/* Right Expressive Curved Arm */}
          <motion.g
            style={{ transformOrigin: '128px 132px', transformBox: 'view-box' }}
            animate={reduceMotion ? undefined : { rotate: pose.sway.map((v) => -v) }}
            transition={reduceMotion ? undefined : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d={pose.rightD} fill="none" stroke={styleMap.sleeve} strokeWidth="15.5" strokeLinecap="round" />
            <path d={pose.rightD} fill="none" stroke={styleMap.shade} strokeWidth="4.5" strokeLinecap="round" strokeOpacity="0.28" />
            <path d={pose.rightD} fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.18" transform="translate(-1.5, -1.5)" />
            <circle cx={pose.rightHand.cx} cy={pose.rightHand.cy} r="8.5" fill={bodyColor} />
            <circle cx={pose.rightHand.cx - 2} cy={pose.rightHand.cy - 2.5} r="3.2" fill="#FFFFFF" fillOpacity="0.4" />
          </motion.g>
        </>
      )}

      {/* Organic Curved Plush Torso Base */}
      <path d={torsoPathD} fill={styleMap.torso} />

      {/* 3D Inner Collar Cavity in Thumbnail Mode (makes garment look hollow & wearable like Wayground!) */}
      {isThumbnail && (
        <ellipse cx="100" cy="122" rx="16" ry="5.5" fill="#0A0F24" fillOpacity="0.65" />
      )}

      {/* Garment Details */}
      {id === 'top_tee' && (
        <>
          <path d="M 68 152 Q 100 158, 132 152" fill="none" stroke="#3B5BFF" strokeWidth="5" />
          <circle cx="100" cy="144" r="6.5" fill="#1CE3C8" />
          <circle cx="98" cy="142" r="2.2" fill="#FFFFFF" fillOpacity="0.55" />
        </>
      )}

      {id === 'top_hoodie' && (
        <>
          <path d="M 78 122 Q 100 137, 122 122" fill="#1E40AF" />
          <line x1="91" y1="128" x2="91" y2="150" stroke="#1CE3C8" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="109" y1="128" x2="109" y2="150" stroke="#1CE3C8" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 80 158 L 120 158 L 117 174 Q 100 177, 83 174 Z" fill="#1D4ED8" />
        </>
      )}

      {id === 'top_suit_purple' && (
        <>
          <path d="M 86 124 L 114 124 L 110 178 L 100 172 L 90 178 Z" fill="#FACC15" />
          <path d="M 78 121 L 94 148 L 84 150 L 74 128 Z" fill="#581C87" />
          <path d="M 122 121 L 106 148 L 116 150 L 126 128 Z" fill="#581C87" />
          <path d="M 91 124 L 100 130 L 91 136 Z" fill="#22C55E" />
          <path d="M 109 124 L 100 130 L 109 136 Z" fill="#22C55E" />
          <circle cx="100" cy="130" r="3" fill="#16A34A" />
          <circle cx="100" cy="145" r="2.2" fill="#92400E" />
          <circle cx="100" cy="157" r="2.2" fill="#92400E" />
        </>
      )}

      {id === 'top_varsity' && (
        <>
          <line x1="100" y1="121" x2="100" y2="181" stroke="#FFFFFF" strokeWidth="4" />
          <circle cx="100" cy="136" r="2" fill="#E11D48" />
          <circle cx="100" cy="150" r="2" fill="#E11D48" />
          <circle cx="100" cy="164" r="2" fill="#E11D48" />
          <circle cx="83" cy="143" r="6.5" fill="#FBBF24" />
          <path d="M 69 175 Q 100 181, 131 175" fill="none" stroke="#FFFFFF" strokeWidth="4" />
        </>
      )}

      {id === 'top_batik' && (
        <>
          <path d="M 74 140 L 86 133 L 98 140 L 86 147 Z" fill="#FBBF24" />
          <path d="M 102 140 L 114 133 L 126 140 L 114 147 Z" fill="#FBBF24" />
          <path d="M 88 156 L 100 149 L 112 156 L 100 163 Z" fill="#FDE68A" />
          <path d="M 72 169 L 84 162 L 96 169 L 84 176 Z" fill="#F59E0B" />
          <path d="M 104 169 L 116 162 L 128 169 L 116 176 Z" fill="#F59E0B" />
          <line x1="100" y1="121" x2="100" y2="181" stroke="#451A03" strokeWidth="2.2" strokeOpacity="0.6" />
        </>
      )}

      {id === 'top_bomber' && (
        <>
          <line x1="100" y1="122" x2="100" y2="181" stroke="#064E3B" strokeWidth="3.2" />
          <rect x="76" y="156" width="16" height="4.5" rx="2.2" fill="#064E3B" />
          <rect x="108" y="156" width="16" height="4.5" rx="2.2" fill="#064E3B" />
          <path d="M 69 175 Q 100 181, 131 175" fill="none" stroke="#064E3B" strokeWidth="4.5" />
        </>
      )}

      {id === 'top_royal' && (
        <>
          <path d="M 83 122 L 100 147 L 117 122" fill="none" stroke="#F59E0B" strokeWidth="4.2" strokeLinejoin="round" />
          <circle cx="100" cy="145" r="4.8" fill="#E11D48" />
          <circle cx="99" cy="144" r="1.8" fill="#FDE047" />
          <line x1="100" y1="150" x2="100" y2="181" stroke="#F59E0B" strokeWidth="3.2" />
          <path d="M 69 174 Q 100 180, 131 174" fill="none" stroke="#F59E0B" strokeWidth="3.8" />
        </>
      )}

      {id === 'top_office_tie' && (
        <>
          {/* White Collar Shirt + Striped Red Tie (Anger Inside Out style!) */}
          <path d="M 82 122 L 100 135 L 118 122" fill="none" stroke="#CBD5E1" strokeWidth="2.5" />
          <path d="M 96 130 L 104 130 L 107 166 L 100 175 L 93 166 Z" fill="#DC2626" />
          <line x1="95" y1="142" x2="105" y2="146" stroke="#FCA5A5" strokeWidth="2.2" />
          <line x1="94" y1="154" x2="106" y2="158" stroke="#FCA5A5" strokeWidth="2.2" />
          <path d="M 68 175 Q 100 180, 132 175" fill="none" stroke="#451A03" strokeWidth="4.5" />
        </>
      )}

      {id === 'top_hoodie_lilac' && (
        <>
          <path d="M 78 122 Q 100 138, 122 122" fill="#A78BFA" />
          <line x1="100" y1="130" x2="100" y2="180" stroke="#7C3AED" strokeWidth="2.2" strokeOpacity="0.6" />
          <line x1="91" y1="128" x2="91" y2="148" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="109" y1="128" x2="109" y2="148" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 79 158 L 121 158 L 118 174 Q 100 177, 82 174 Z" fill="#A78BFA" />
        </>
      )}

      {id === 'top_iron' && (
        <>
          {/* Iron Tech Gold Chest Plate + Glowing Cyan Arc Reactor */}
          <path d="M 76 126 L 124 126 L 118 158 L 82 158 Z" fill="#FACC15" />
          <path d="M 78 162 L 122 162 L 118 176 L 82 176 Z" fill="#FACC15" fillOpacity="0.85" />
          <circle cx="100" cy="144" r="10.5" fill="#0F172A" />
          <circle cx="100" cy="144" r="7.5" fill="#38BDF8" />
          <circle cx="100" cy="144" r="4" fill="#E0F2FE" />
        </>
      )}

      {id === 'top_web' && (
        <>
          {/* Blue Side Panels + Spider Emblem + Subtle Web Lines */}
          <path d="M 68 142 L 82 142 L 79 178 L 68 178 Z" fill="#1D4ED8" />
          <path d="M 132 142 L 118 142 L 121 178 L 132 178 Z" fill="#1D4ED8" />
          <line x1="100" y1="122" x2="100" y2="178" stroke="#7F1D1D" strokeWidth="1.4" strokeOpacity="0.55" />
          <line x1="74" y1="138" x2="126" y2="138" stroke="#7F1D1D" strokeWidth="1.4" strokeOpacity="0.55" />
          <line x1="74" y1="158" x2="126" y2="158" stroke="#7F1D1D" strokeWidth="1.4" strokeOpacity="0.55" />
          <circle cx="100" cy="148" r="6" fill="#0F172A" />
          <path d="M 91 143 L 109 153 M 109 143 L 91 153" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {id === 'top_shinobi' && (
        <>
          {/* Black Upper Shoulder Yoke + White Zipper + Spiral Emblem */}
          <path d="M 74 122 C 86 117, 114 117, 126 122 L 131 142 L 69 142 Z" fill="#1E293B" />
          <line x1="100" y1="122" x2="100" y2="180" stroke="#F8FAFC" strokeWidth="3.2" />
          <circle cx="84" cy="158" r="5" fill="#DC2626" fillOpacity="0.85" />
          <path d="M 68 175 Q 100 180, 132 175" fill="none" stroke="#1E293B" strokeWidth="4" />
        </>
      )}

      {id === 'top_haori' && (
        <>
          {/* Iconic Green & Black Checkered Haori over Dark Uniform */}
          <rect x="72" y="132" width="14" height="14" fill="#0F172A" />
          <rect x="100" y="132" width="14" height="14" fill="#0F172A" />
          <rect x="86" y="146" width="14" height="14" fill="#0F172A" />
          <rect x="114" y="146" width="14" height="14" fill="#0F172A" />
          <rect x="72" y="160" width="14" height="14" fill="#0F172A" />
          <rect x="100" y="160" width="14" height="14" fill="#0F172A" />
          {/* Center dark uniform strip + white buttons */}
          <rect x="92" y="122" width="16" height="58" fill="#111827" />
          <circle cx="100" cy="138" r="2.2" fill="#FDE047" />
          <circle cx="100" cy="152" r="2.2" fill="#FDE047" />
          <circle cx="100" cy="166" r="2.2" fill="#FDE047" />
        </>
      )}

      {id === 'top_pirate' && (
        <>
          {/* Open Red Pirate Vest + Gold Buttons + Yellow Waist Sash */}
          <path d="M 90 124 L 110 124 L 108 172 L 92 172 Z" fill={bodyColor} />
          <circle cx="84" cy="140" r="3" fill="#FACC15" />
          <circle cx="84" cy="154" r="3" fill="#FACC15" />
          <circle cx="116" cy="140" r="3" fill="#FACC15" />
          <circle cx="116" cy="154" r="3" fill="#FACC15" />
          <path d="M 68 171 Q 100 177, 132 171 L 132 179 Q 100 184, 68 179 Z" fill="#FACC15" />
        </>
      )}

      {id === 'top_sorcerer' && (
        <>
          <path d="M 80 120 Q 100 132, 120 120 L 118 134 Q 100 142, 82 134 Z" fill="#1E293B" />
          <line x1="106" y1="130" x2="106" y2="180" stroke="#334155" strokeWidth="2.4" />
          <circle cx="106" cy="139" r="3.6" fill="#FACC15" />
        </>
      )}

      {/* ── AVENGERS & DOOMSDAY CHEST EMBLEMS ── */}
      {id === 'top_cap' && (
        <>
          {/* White & Red Stripes + Iconic Silver Star */}
          <rect x="74" y="158" width="12" height="20" fill="#F8FAFC" />
          <rect x="86" y="158" width="14" height="20" fill="#DC2626" />
          <rect x="100" y="158" width="14" height="20" fill="#F8FAFC" />
          <rect x="114" y="158" width="12" height="20" fill="#DC2626" />
          <path d="M 100 130 L 103 139 L 112 139 L 105 144 L 108 153 L 100 148 L 92 153 L 95 144 L 88 139 L 97 139 Z" fill="#F8FAFC" />
        </>
      )}

      {id === 'top_thor' && (
        <>
          {/* 6 Asgardian Silver Armor Discs */}
          {[136, 152, 168].map((cy) => (
            <g key={cy}>
              <circle cx="84" cy={cy} r="5.5" fill="#CBD5E1" />
              <circle cx="116" cy={cy} r="5.5" fill="#CBD5E1" />
            </g>
          ))}
        </>
      )}

      {id === 'top_hulk' && (
        <path d="M 68 172 L 78 164 L 88 174 L 100 163 L 112 174 L 122 165 L 132 173" fill="none" stroke="#7E22CE" strokeWidth="4" strokeLinejoin="round" />
      )}

      {id === 'top_widow' && (
        <>
          <line x1="100" y1="122" x2="100" y2="176" stroke="#334155" strokeWidth="2.4" />
          <rect x="68" y="170" width="64" height="7" rx="3" fill="#334155" />
          {/* Crimson Hourglass Buckle */}
          <path d="M 94 168 L 106 168 L 100 174 L 106 180 L 94 180 L 100 174 Z" fill="#EF4444" />
        </>
      )}

      {id === 'top_hawkeye' && (
        <>
          <path d="M 76 123 L 126 176" stroke="#1E1B4B" strokeWidth="7" strokeLinecap="round" />
          <path d="M 88 138 L 112 138 L 100 156 Z" fill="#A855F7" fillOpacity="0.6" />
        </>
      )}

      {id === 'top_warmachine' && (
        <>
          <path d="M 76 126 L 124 126 L 118 158 L 82 158 Z" fill="#1E293B" />
          <circle cx="100" cy="144" r="9.5" fill="#0F172A" />
          <circle cx="100" cy="144" r="6" fill="#EF4444" />
          <circle cx="100" cy="144" r="3" fill="#FCA5A5" />
        </>
      )}

      {id === 'top_panther' && (
        <>
          {/* Silver Vibranium Claw Necklace + Kinetic Purple Lines */}
          <path d="M 76 125 Q 100 144, 124 125" fill="none" stroke="#CBD5E1" strokeWidth="3.5" />
          {[84, 92, 100, 108, 116].map((x) => (
            <path key={x} d={`M ${x} 133 L ${x} 141`} stroke="#E2E8F0" strokeWidth="2.6" strokeLinecap="round" />
          ))}
          <path d="M 80 154 L 100 166 L 120 154" fill="none" stroke="#A855F7" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}

      {id === 'top_strange' && (
        <>
          {/* Golden Eye of Agamotto + Mystic Sash */}
          <path d="M 74 126 L 126 174" stroke="#0F172A" strokeWidth="7" />
          <circle cx="100" cy="142" r="8.5" fill="#F59E0B" />
          <ellipse cx="100" cy="142" rx="5" ry="3" fill="#10B981" />
          <circle cx="100" cy="142" r="2" fill="#A7F3D0" />
        </>
      )}

      {id === 'top_scarlet' && (
        <>
          <path d="M 82 124 L 100 146 L 118 124" fill="#4C0519" />
          <path d="M 80 152 L 100 162 L 120 152" fill="none" stroke="#FB7185" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 70 174 Q 100 180, 130 174" fill="none" stroke="#4C0519" strokeWidth="4" />
        </>
      )}

      {id === 'top_vision' && (
        <>
          <path d="M 86 126 L 100 152 L 114 126 Z" fill="#DC2626" />
          <path d="M 100 132 L 106 142 L 100 152 L 94 142 Z" fill="#FACC15" />
          <path d="M 69 172 Q 100 178, 131 172" fill="none" stroke="#FACC15" strokeWidth="4.5" />
        </>
      )}

      {id === 'top_cmarvel' && (
        <>
          {/* Blue Lower Panel + Gold 8-Point Cosmic Star + Gold Sash */}
          <path d="M 68 158 L 132 158 L 130 178 Q 100 183, 70 178 Z" fill="#1D4ED8" />
          <path d="M 100 128 L 103 139 L 114 142 L 103 145 L 100 156 L 97 145 L 86 142 L 97 139 Z" fill="#FACC15" />
          <path d="M 68 160 Q 100 166, 132 160" fill="none" stroke="#FACC15" strokeWidth="4.2" />
        </>
      )}

      {id === 'top_antman' && (
        <>
          <path d="M 82 122 L 88 178 M 118 122 L 112 178" stroke="#1E293B" strokeWidth="5" />
          <rect x="69" y="168" width="62" height="7" rx="3" fill="#94A3B8" />
          <circle cx="100" cy="171.5" r="4" fill="#EF4444" />
        </>
      )}

      {id === 'top_bucky' && (
        <>
          <path d="M 74 126 L 122 174" stroke="#475569" strokeWidth="6" />
          <circle cx="75" cy="138" r="5" fill="#DC2626" />
          <rect x="68" y="170" width="64" height="6" rx="2.5" fill="#0F172A" />
        </>
      )}

      {id === 'top_starlord' && (
        <>
          <rect x="90" y="122" width="20" height="58" fill="#475569" />
          <line x1="90" y1="124" x2="90" y2="178" stroke="#CBD5E1" strokeWidth="2.4" />
          <line x1="110" y1="124" x2="110" y2="178" stroke="#CBD5E1" strokeWidth="2.4" />
        </>
      )}

      {id === 'top_doom' && (
        <>
          {/* Metallic Silver Chestplate + Emerald Tunic Sash + Gold Cape Clasps */}
          <path d="M 76 124 L 124 124 L 122 160 L 78 160 Z" fill="#CBD5E1" />
          <circle cx="80" cy="130" r="4.5" fill="#FACC15" />
          <circle cx="120" cy="130" r="4.5" fill="#FACC15" />
          <path d="M 68 162 L 132 162 L 130 179 Q 100 184, 70 179 Z" fill="#047857" />
          <rect x="94" y="162" width="12" height="10" rx="2" fill="#FACC15" />
        </>
      )}

      {id === 'top_sentry' && (
        <>
          <rect x="68" y="168" width="64" height="8" rx="3" fill="#1D4ED8" />
          <circle cx="100" cy="144" r="11" fill="#1D4ED8" />
          <text x="100" y="149" textAnchor="middle" fill="#FACC15" fontSize="14" fontWeight="900">S</text>
        </>
      )}

      {id === 'top_f4' && (
        <>
          <path d="M 80 121 Q 100 132, 120 121 L 116 129 Q 100 137, 84 129 Z" fill="#FFFFFF" />
          <circle cx="100" cy="148" r="12" fill="#FFFFFF" />
          <text x="100" y="153" textAnchor="middle" fill="#2563EB" fontSize="15" fontWeight="900">4</text>
        </>
      )}

      {id === 'top_xmen' && (
        <>
          <path d="M 74 124 L 126 176 M 126 124 L 74 176" stroke="#1E3A8A" strokeWidth="7" strokeLinecap="round" />
          <circle cx="100" cy="150" r="10.5" fill="#DC2626" />
          <text x="100" y="155" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900">X</text>
        </>
      )}

      {/* ── UNIVERSAL 3D CYLINDRICAL FABRIC LIGHTING, FOLDS, & METALLIC SHEEN PASS ── */}
      {/* 1. Horizontal 3D Cylindrical Wrap Lighting (Key Light + Core Shadow + Rim Light) */}
      <path d={torsoPathD} fill={`url(#${uid}-fabric-3d)`} className="pointer-events-none" />
      {/* 2. Vertical Top-to-Bottom Ambient Occlusion */}
      <path d={torsoPathD} fill={`url(#${uid}-fabric-ao)`} className="pointer-events-none" />
      {/* 3. Metallic Specular Glint for Armored/Gold Hero Suits */}
      {isMetallicSuit && (
        <path
          d="M 80 124 L 94 124 L 84 176 L 72 176 Z"
          fill="#FFFFFF"
          fillOpacity="0.16"
          className="pointer-events-none"
        />
      )}
      {/* 4. Realistic Soft Fabric Folds, Underarm Creases & Bottom Hem Depth */}
      {!isBare && (
        <g className="pointer-events-none">
          <path d="M 72 136 Q 77 142, 74 150" fill="none" stroke="#000000" strokeWidth="1.8" strokeOpacity="0.16" strokeLinecap="round" />
          <path d="M 128 136 Q 123 142, 126 150" fill="none" stroke="#000000" strokeWidth="1.8" strokeOpacity="0.18" strokeLinecap="round" />
          <path d="M 76 168 Q 88 172, 96 169" fill="none" stroke="#000000" strokeWidth="1.5" strokeOpacity="0.14" strokeLinecap="round" />
          <path d="M 76 166.5 Q 88 170.5, 96 167.5" fill="none" stroke="#FFFFFF" strokeWidth="1.3" strokeOpacity="0.18" strokeLinecap="round" />
          <path d="M 70 177 Q 100 183, 130 177" fill="none" stroke="#000000" strokeWidth="2.8" strokeOpacity="0.22" strokeLinecap="round" />
          <path d="M 74 127 C 71 139, 70 156, 72 171" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.22" />
        </g>
      )}

      {/* Soft Velvety Neck Shadow */}
      {!isThumbnail && (
        <ellipse cx="100" cy="123" rx="25" ry="6.5" fill="#0B1026" fillOpacity="0.22" />
      )}
    </g>
  )
}

/* ───────────────────────── MAIN INSIDE-OUT-INSPIRED GEO-SQUAD FULL-BODY ───────────────────────── */
export default function GeoSquadFullBody({
  character = 'sapa',
  mood,
  equipped = DEFAULT_EQUIPPED,
  size = 188,
  showAura = true,
  animateFloat = true,
  className = '',
}) {
  const uid = useId().replace(/:/g, '')
  const prefersReducedMotion = useReducedMotion()
  const member = GEO_SQUAD_MAP[character] || GEO_SQUAD_MAP.sapa
  const archetype = getArchetype(member.id)
  const config = { ...DEFAULT_EQUIPPED, ...equipped }
  const height = Math.round(size * 1.28)

  // Exact mathematical head-to-collar seating: zero gap for all 11 unique Geo-Squad shapes!
  const collarY = 225 - 105 * archetype.torsoScaleY
  const computedHeadY = collarY + archetype.neckOverlap - archetype.localBottomY * archetype.headScale
  const headPivotY = collarY + 2

  return (
    <div
      style={{ width: size, height }}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
    >
      <svg
        viewBox="0 0 200 256"
        width={size}
        height={height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible"
      >
        <defs>
          {/* Soft Pixar-Like Plush Radial Body Shading */}
          <radialGradient id={`${uid}-body`} cx="36%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="28%" stopColor={member.bodyColor} />
            <stop offset="100%" stopColor={member.cheekColor} />
          </radialGradient>
          {/* 3D Cylindrical Fabric Lighting Wrap (Wayground / Pixar Volume Shading) */}
          <linearGradient id={`${uid}-fabric-3d`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#090E21" stopOpacity="0.26" />
            <stop offset="24%" stopColor="#FFFFFF" stopOpacity="0.24" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.02" />
            <stop offset="84%" stopColor="#090E21" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.14" />
          </linearGradient>
          {/* Top-to-Bottom Ambient Occlusion for Garment Depth */}
          <linearGradient id={`${uid}-fabric-ao`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#090E21" stopOpacity="0.24" />
          </linearGradient>
          {/* Luminous Glow Filter & Elemental Gradients for Layered Aura */}
          <filter id={`${uid}-aura-glow`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="3.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id={`${uid}-aura-mint`} cx="50%" cy="52%" r="54%">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-sakura`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#EC4899" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-wind`} cx="50%" cy="52%" r="54%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-solar`} cx="50%" cy="52%" r="54%">
            <stop offset="0%" stopColor="#FACC15" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-fire`} cx="50%" cy="58%" r="54%">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-cosmic`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-prism`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#EC4899" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-aura-prism-stroke`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2DD4BF" />
            <stop offset="33%" stopColor="#FACC15" />
            <stop offset="66%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <radialGradient id={`${uid}-aura-spark`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-water`} cx="50%" cy="56%" r="54%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#0369A1" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-frost`} cx="50%" cy="56%" r="54%">
            <stop offset="0%" stopColor="#A5F3FC" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-nature`} cx="50%" cy="52%" r="54%">
            <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#15803D" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-runic`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#C084FC" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#6D28D9" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-ink`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#334155" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-music`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-toxic`} cx="50%" cy="56%" r="54%">
            <stop offset="0%" stopColor="#A3E635" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#7E22CE" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-heart`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#FDA4AF" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#FDBA74" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-aura-menacing`} cx="50%" cy="50%" r="54%">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#3B0764" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft Breathing Ground Shadow */}
        <motion.ellipse
          cx="100"
          cy="244"
          rx={Math.round(42 * archetype.legSpread)}
          ry="7.5"
          fill="#0B1026"
          fillOpacity="0.32"
          animate={
            animateFloat && !prefersReducedMotion
              ? { scaleX: [1, 0.92, 1], opacity: [0.34, 0.22, 0.34] }
              : undefined
          }
          transition={
            animateFloat && !prefersReducedMotion
              ? { duration: 3.1, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
          style={{ transformOrigin: '100px 244px', transformBox: 'view-box' }}
        />

        {/* 1. Background Layered Energy Aura */}
        {showAura && (
          <FullBodyAuraBack auraId={config.aura} uid={uid} reduceMotion={prefersReducedMotion} />
        )}

        {/* 2. Organic Breathing Full-Body Group (Zero 3D Transform) */}
        <motion.g
          animate={
            animateFloat && !prefersReducedMotion
              ? { y: [0, -6, 0], scaleY: [1, 1.018, 1] }
              : undefined
          }
          transition={
            animateFloat && !prefersReducedMotion
              ? { duration: 3.1, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
          style={{ transformOrigin: '100px 225px', transformBox: 'view-box' }}
        >
          {/* Character-Specific Proportioned Body (Stocky / Slender / Plush / Sassy / Lanky / Tiny) */}
          <g
            transform={`translate(100 225) scale(${archetype.torsoScaleX} ${archetype.torsoScaleY}) translate(-100 -225)`}
          >
            <SoftFootwear
              footwearId={config.footwear}
              bodyColor={member.bodyColor}
              shadeColor={member.cheekColor}
              reduceMotion={prefersReducedMotion}
            />
            <SoftBottomwear
              bottomwearId={config.bottomwear}
              bodyColor={member.bodyColor}
              shadeColor={member.cheekColor}
              uid={uid}
            />
            <SoftTopwearAndArms
              topwearId={config.topwear}
              bodyColor={member.bodyColor}
              shadeColor={member.cheekColor}
              armPose={archetype.armPose}
              uid={uid}
              reduceMotion={prefersReducedMotion}
            />
          </g>

          {/* Seamless Plush Neck Connector (prevents any micro-gap during head tilt across all 11 shapes) */}
          <rect
            x="87"
            y={collarY - 12}
            width="26"
            height="22"
            rx="11"
            fill={member.cheekColor}
          />

          {/* Expressive Tilting Geo-Squad Head + Eyewear + Headgear */}
          <motion.g
            animate={
              animateFloat && !prefersReducedMotion
                ? { rotate: archetype.headTilt }
                : undefined
            }
            transition={
              animateFloat && !prefersReducedMotion
                ? { duration: 3.8, repeat: Infinity, ease: 'easeInOut' }
                : undefined
            }
            style={{ transformOrigin: `100px ${headPivotY}px`, transformBox: 'view-box' }}
          >
            <g
              transform={`translate(${100 - 60 * archetype.headScale} ${computedHeadY}) scale(${archetype.headScale})`}
            >
              <GeoSquadHeadSvg
                character={member.id}
                mood={mood || member.defaultMood}
                reduceMotion={prefersReducedMotion}
              />
              {config.eyewear && config.eyewear !== 'eye_none' && (
                <CosmeticEyewear eyewearId={config.eyewear} />
              )}
              {config.headgear && config.headgear !== 'head_none' && (
                <CosmeticHeadgear headgearId={config.headgear} />
              )}
            </g>
          </motion.g>
        </motion.g>

        {/* 3. Foreground Wrapping Aura Layer (particles, petals, embers, wind ribbons & lightning in FRONT of character!) */}
        {showAura && (
          <FullBodyAuraFront auraId={config.aura} uid={uid} reduceMotion={prefersReducedMotion} />
        )}
      </svg>
    </div>
  )
}

/* ───────────────────────── ISOLATED SOFT-3D SHOP THUMBNAILS ───────────────────────── */
export function GeoSquadShopPreview({ item, character = 'sapa', size = 76 }) {
  const uid = useId().replace(/:/g, '')
  if (!item) return null
  const member = GEO_SQUAD_MAP[character] || GEO_SQUAD_MAP.sapa
  const isNone = item.id.endsWith('_none')

  const viewBoxes = {
    aura: '12 42 176 176',
    topwear: '30 108 140 82',
    bottomwear: '54 170 92 54',
    footwear: '54 206 92 34',
    headgear: '10 4 100 72',
    eyewear: '24 44 72 40',
  }

  return (
    <svg
      viewBox={viewBoxes[item.slot] || '0 0 200 256'}
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="overflow-visible"
    >
      <defs>
        <radialGradient id={`${uid}-body`} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="28%" stopColor={member.bodyColor} />
          <stop offset="100%" stopColor={member.cheekColor} />
        </radialGradient>
        <linearGradient id={`${uid}-fabric-3d`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#090E21" stopOpacity="0.28" />
          <stop offset="26%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="54%" stopColor="#FFFFFF" stopOpacity="0.02" />
          <stop offset="86%" stopColor="#090E21" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`${uid}-fabric-ao`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#090E21" stopOpacity="0.26" />
        </linearGradient>
        <filter id={`${uid}-aura-glow`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="2.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={`${uid}-aura-prism-stroke`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="33%" stopColor="#FACC15" />
          <stop offset="66%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>

      {isNone ? (
        <circle
          cx={item.slot === 'headgear' || item.slot === 'eyewear' ? 60 : 100}
          cy={
            item.slot === 'aura'
              ? 130
              : item.slot === 'topwear'
                ? 150
                : item.slot === 'bottomwear'
                  ? 196
                  : item.slot === 'footwear'
                    ? 222
                    : item.slot === 'headgear'
                      ? 40
                      : 64
          }
          r={item.slot === 'aura' ? 46 : item.slot === 'headgear' || item.slot === 'eyewear' ? 16 : 22}
          stroke="#94A3B8"
          strokeWidth="3.2"
          strokeDasharray="7 7"
        />
      ) : (
        <>
          {item.slot === 'aura' && <AuraShopIcon auraId={item.id} uid={uid} />}
          {item.slot === 'topwear' && (
            <g>
              <ellipse cx="100" cy="186" rx="34" ry="5.5" fill="#020617" fillOpacity="0.38" />
              <SoftTopwearAndArms
                topwearId={item.id}
                bodyColor={member.bodyColor}
                shadeColor={member.cheekColor}
                armPose="fists"
                uid={uid}
                reduceMotion
                isThumbnail
              />
            </g>
          )}
          {item.slot === 'bottomwear' && (
            <SoftBottomwear
              bottomwearId={item.id}
              bodyColor={member.bodyColor}
              shadeColor={member.cheekColor}
              uid={uid}
            />
          )}
          {item.slot === 'footwear' && (
            <SoftFootwear
              footwearId={item.id}
              bodyColor={member.bodyColor}
              shadeColor={member.cheekColor}
              reduceMotion
            />
          )}
          {item.slot === 'headgear' && <CosmeticHeadgear headgearId={item.id} />}
          {item.slot === 'eyewear' && <CosmeticEyewear eyewearId={item.id} />}
        </>
      )}
    </svg>
  )
}
