import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, RoundedBox } from '@react-three/drei'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import * as THREE from 'three'
import { Database, Radio, Sparkles as SparklesIcon, Zap } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

const CHAT_CARDS = [
  {
    id: 'card-1',
    handle: '@mhs_telkom',
    text: 'Terima kasih banyak arahannya, sangat membantu 🙏',
    highlights: ['Terima kasih'],
    badge: '[1] Kesopanan Positif • Dataset',
    icon: 'dataset',
    lightAccent: '#0891B2', // deep cyan for high light-mode contrast
    darkAccent: '#22D3EE',
    lightBg: 'bg-cyan-50 border-cyan-300 text-cyan-800',
    darkBg: 'dark:bg-[#06B6D4]/15 dark:border-[#22D3EE]/50 dark:text-[#22D3EE]',
    posClass: 'sm:top-0 sm:-left-3',
    // SVG telemetry elbow line coordinates (viewBox 0 0 640 540)
    calloutPath: 'M 220 56 L 266 56 L 306 205',
    calloutEnd: { x: 306, y: 205 },
    floatDuration: 5.4,
  },
  {
    id: 'card-2',
    handle: '@warganet_x',
    text: 'Wah pintar sekali ya, baru datang pas rapat kelar.',
    highlights: ['pintar sekali'],
    badge: '[3] Sarkastik • AI Learned',
    icon: 'ai',
    lightAccent: '#6D28D9', // deep indigo-violet
    darkAccent: '#A78BFA',
    lightBg: 'bg-violet-50 border-violet-300 text-violet-800',
    darkBg: 'dark:bg-[#8B5CF6]/20 dark:border-[#A78BFA]/55 dark:text-violet-200',
    posClass: 'sm:top-[35%] sm:-right-4',
    calloutPath: 'M 420 250 L 382 250 L 348 265',
    calloutEnd: { x: 348, y: 265 },
    floatDuration: 6.5,
  },
  {
    id: 'card-3',
    handle: '@netizen_panas',
    text: 'WOY BACA DONG PENGUMUMANNYA!!!',
    highlights: ['WOY', '!!!'],
    badge: '[11] Berulang/Capslock • 96%',
    icon: 'risk',
    lightAccent: '#E11D48', // crisp rose-crimson for light mode
    darkAccent: '#F59E0B', // luminous amber for dark mode
    lightBg: 'bg-rose-50 border-rose-300 text-rose-800',
    darkBg: 'dark:bg-amber-500/18 dark:border-amber-400/55 dark:text-amber-200',
    posClass: 'sm:bottom-0 sm:-left-1',
    calloutPath: 'M 228 470 L 272 470 L 304 330',
    calloutEnd: { x: 304, y: 330 },
    floatDuration: 7.2,
  },
]

const MATRIX_COORDS = (() => {
  const items = []
  const spacing = 0.46
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const x = (c - 2) * spacing
      const z = (r - 2) * spacing
      const dist = Math.sqrt(x * x + z * z)
      items.push({ key: `${r}-${c}`, r, c, x, z, dist })
    }
  }
  return items
})()

const CORNER_PINS = [
  [-1.54, -0.45, -1.54],
  [1.54, -0.45, -1.54],
  [-1.54, -0.45, 1.54],
  [1.54, -0.45, 1.54],
]

const CORNER_BRACKETS = [
  // 4 chamfered L-corner brackets
  { pos: [-1.32, 0.032, -1.48], args: [0.42, 0.028, 0.04] },
  { pos: [-1.48, 0.032, -1.32], args: [0.04, 0.028, 0.42] },
  { pos: [1.32, 0.032, -1.48], args: [0.42, 0.028, 0.04] },
  { pos: [1.48, 0.032, -1.32], args: [0.04, 0.028, 0.42] },
  { pos: [-1.32, 0.032, 1.48], args: [0.42, 0.028, 0.04] },
  { pos: [-1.48, 0.032, 1.32], args: [0.04, 0.028, 0.42] },
  { pos: [1.32, 0.032, 1.48], args: [0.42, 0.028, 0.04] },
  { pos: [1.48, 0.032, 1.32], args: [0.04, 0.028, 0.42] },
  // 4 fine mid-edge reticle ticks
  { pos: [0, 0.032, -1.52], args: [0.22, 0.02, 0.025] },
  { pos: [0, 0.032, 1.52], args: [0.22, 0.02, 0.025] },
  { pos: [-1.52, 0.032, 0], args: [0.025, 0.02, 0.22] },
  { pos: [1.52, 0.032, 0], args: [0.025, 0.02, 0.22] },
]

const TELEMETRY_TICKS = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx / 12) * Math.PI * 2
  const radius = 2.38
  return {
    key: idx,
    pos: [Math.cos(angle) * radius, 0.14, Math.sin(angle) * radius],
    rotY: -angle,
    isMajor: idx % 3 === 0,
  }
})

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

function StackFallback({ isDark }) {
  return (
    <div
      aria-hidden="true"
      className="h-full w-full rounded-3xl"
      style={{
        background: isDark
          ? 'radial-gradient(circle, rgba(34,211,238,0.22) 0%, rgba(167,139,250,0.18) 48%, transparent 74%)'
          : 'radial-gradient(circle, rgba(8,145,178,0.16) 0%, rgba(109,40,217,0.14) 48%, transparent 74%)',
      }}
    />
  )
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function HighlightedComment({ text, highlights, color }) {
  const valid = highlights.filter(Boolean).sort((a, b) => b.length - a.length)
  if (!valid.length) return <span>{text}</span>

  const regex = new RegExp(`(${valid.map(escapeRegExp).join('|')})`, 'gi')
  return (
    <>
      {text.split(regex).map((part, idx) => {
        const isMatch = valid.some((h) => h.toLowerCase() === part.toLowerCase())
        if (!isMatch) return <span key={idx}>{part}</span>
        return (
          <mark
            key={idx}
            className="rounded px-1 py-0.5 font-semibold"
            style={{
              backgroundColor: `${color}22`,
              color,
              boxShadow: `inset 0 -1px 0 ${color}85`,
            }}
          >
            {part}
          </mark>
        )
      })}
    </>
  )
}

function NeuralScannerStack({ activeColorHex, pulseTrigger, isDark }) {
  const rootRef = useRef(null)
  const topFrameRef = useRef(null)
  const telemetryRef = useRef(null)
  const laserGroupRef = useRef(null)
  const laserLightRef = useRef(null)
  const barRefs = useRef([])
  const capRefs = useRef([])
  const barMatRefs = useRef([])
  const capMatRefs = useRef([])
  const beaconMatRefs = useRef([])
  const bracketMatRefs = useRef([])
  const laserMatRef = useRef(null)

  const pulseElapsedRef = useRef(10)
  const lastTriggerRef = useRef(pulseTrigger)

  // Shared memoized geometries (zero per-frame allocations)
  const sharedGeos = useMemo(
    () => ({
      bar: new THREE.BoxGeometry(0.21, 1, 0.21),
      cap: new THREE.BoxGeometry(0.215, 0.032, 0.215),
      pad: new THREE.BoxGeometry(0.26, 0.014, 0.26),
      pinBase: new THREE.CylinderGeometry(0.06, 0.075, 0.16, 16),
      pinLed: new THREE.CylinderGeometry(0.038, 0.038, 0.035, 16),
      majorTick: new THREE.BoxGeometry(0.18, 0.02, 0.03),
      minorTick: new THREE.BoxGeometry(0.09, 0.016, 0.022),
    }),
    [],
  )

  useEffect(() => {
    return () => {
      Object.values(sharedGeos).forEach((g) => g.dispose())
    }
  }, [sharedGeos])

  const targetColor = useMemo(() => new THREE.Color(activeColorHex), [activeColorHex])
  const currentColor = useMemo(() => new THREE.Color(activeColorHex), [])

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const lerpFactor = 1 - Math.exp(-delta * 3.8)

    // Detect card switch to launch a concentric radial pulse wave across the 5x5 matrix
    if (lastTriggerRef.current !== pulseTrigger) {
      lastTriggerRef.current = pulseTrigger
      pulseElapsedRef.current = 0
    } else if (pulseElapsedRef.current < 3) {
      pulseElapsedRef.current += delta
    }

    currentColor.lerp(targetColor, lerpFactor)

    // Subtle mouse parallax around crisp isometric angle
    if (rootRef.current) {
      const targetRotY = -0.34 + state.pointer.x * 0.2
      const targetRotX = 0.09 - state.pointer.y * 0.13
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        lerpFactor,
      )
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        lerpFactor,
      )
      rootRef.current.position.y = Math.sin(t * 0.85) * 0.045
    }

    // Slow spatial telemetry tick rotation
    if (telemetryRef.current) {
      telemetryRef.current.rotation.y = t * 0.075
    }

    // Sweeping horizontal laser beam along Z axis
    const laserZ = Math.sin(t * 1.3) * 1.12
    if (laserGroupRef.current) {
      laserGroupRef.current.position.z = laserZ
    }
    if (laserLightRef.current) {
      laserLightRef.current.position.z = laserZ
      laserLightRef.current.color.copy(currentColor)
    }

    // Sync accent colors across laser, corner brackets, and 4 micro-beacons
    if (laserMatRef.current) {
      laserMatRef.current.color.copy(currentColor)
      laserMatRef.current.emissive.copy(currentColor)
    }
    bracketMatRefs.current.forEach((mat) => {
      if (!mat) return
      mat.color.copy(currentColor)
      mat.emissive.copy(currentColor)
    })
    beaconMatRefs.current.forEach((mat) => {
      if (!mat) return
      mat.color.copy(currentColor)
      mat.emissive.copy(currentColor)
    })

    // Gentle hover breath on Top Holographic Frame
    if (topFrameRef.current) {
      topFrameRef.current.position.y = 0.84 + Math.sin(t * 1.15) * 0.035
    }

    // Multi-frequency spatial wave + radial card-switch pulse wave across 5x5 optical columns
    const pulseRadius = pulseElapsedRef.current * 2.4
    MATRIX_COORDS.forEach((cell, idx) => {
      const barMesh = barRefs.current[idx]
      const capMesh = capRefs.current[idx]
      const barMat = barMatRefs.current[idx]
      const capMat = capMatRefs.current[idx]
      if (!barMesh) return

      const diagWave = Math.sin(t * 1.9 + cell.r * 0.65 + cell.c * 0.55) * 0.5 + 0.5
      const radialWave = Math.cos(t * 1.5 - cell.dist * 1.55) * 0.5 + 0.5
      const laserDist = Math.abs(cell.z - laserZ)
      const laserBoost = laserDist < 0.52 ? (1 - laserDist / 0.52) * 0.45 : 0

      // Concentric pulse wave on card change
      let pulseBoost = 0
      if (pulseElapsedRef.current < 1.6) {
        const ringDist = Math.abs(cell.dist - pulseRadius)
        if (ringDist < 0.65) {
          pulseBoost = (1 - ringDist / 0.65) * (1 - pulseElapsedRef.current / 1.6) * 0.42
        }
      }

      const height = 0.2 + diagWave * 0.34 + radialWave * 0.18 + laserBoost + pulseBoost
      barMesh.scale.y = height
      barMesh.position.y = -0.42 + height / 2

      if (capMesh) {
        capMesh.position.y = -0.42 + height + 0.016
      }

      const glowIntensity = laserBoost + pulseBoost
      if (barMat) {
        barMat.emissive.copy(currentColor)
        barMat.emissiveIntensity = (isDark ? 0.18 : 0.36) + glowIntensity * (isDark ? 1.15 : 1.95)
      }
      if (capMat) {
        capMat.color.copy(currentColor)
        capMat.emissive.copy(currentColor)
        capMat.emissiveIntensity = (isDark ? 1.1 : 1.85) + glowIntensity * (isDark ? 1.6 : 2.4)
      }
    })
  })

  // High-Contrast Hardware Palette:
  // Dark Mode -> Brushed Silver-Titanium (untouched, super clean!)
  // Light Mode -> Refined Anodized Space-Gray Titanium (elegant contrast without harsh pitch-black)
  const lowerChassisColor = isDark ? '#94A3B8' : '#334155'
  const upperDeckColor = isDark ? '#E2E8F0' : '#475569'
  const barBodyColor = isDark ? '#CBD5E1' : '#64748B'
  const padColor = isDark ? '#94A3B8' : '#334155'
  const gridMainColor = isDark ? '#94A3B8' : '#64748B'
  const gridCenterColor = isDark ? '#64748B' : '#94A3B8'

  return (
    <group ref={rootRef} position={[0, 0.04, 0]} rotation={[0.09, -0.34, 0]}>
      {/* LAYER 1: Machined Hardware Chassis (2-step beveled plinth + micro-grid + 4 beacons) */}
      <group>
        {/* Lower Milled Aluminum / Obsidian Base */}
        <RoundedBox
          args={[3.56, 0.16, 3.56]}
          radius={0.075}
          smoothness={4}
          position={[0, -0.64, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={lowerChassisColor}
            roughness={isDark ? 0.28 : 0.26}
            metalness={isDark ? 0.55 : 0.6}
          />
        </RoundedBox>

        {/* Upper Precision Deck */}
        <RoundedBox
          args={[3.16, 0.11, 3.16]}
          radius={0.05}
          smoothness={4}
          position={[0, -0.5, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={upperDeckColor}
            roughness={isDark ? 0.32 : 0.34}
            metalness={isDark ? 0.25 : 0.35}
          />
        </RoundedBox>

        {/* Sharp Micro-Grid on Deck */}
        <gridHelper
          args={[2.76, 10, gridCenterColor, gridMainColor]}
          position={[0, -0.442, 0]}
        />

        {/* 25 Micro Dot-Matrix Contact Pads */}
        {MATRIX_COORDS.map((cell) => (
          <mesh
            key={`pad-${cell.key}`}
            geometry={sharedGeos.pad}
            position={[cell.x, -0.436, cell.z]}
            receiveShadow
          >
            <meshStandardMaterial color={padColor} roughness={0.4} metalness={0.5} />
          </mesh>
        ))}

        {/* 4 Corner Mounting Pins / Micro-Beacons */}
        {CORNER_PINS.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh geometry={sharedGeos.pinBase} castShadow>
              <meshStandardMaterial
                color={isDark ? '#334155' : '#94A3B8'}
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>
            <mesh geometry={sharedGeos.pinLed} position={[0, 0.095, 0]}>
              <meshStandardMaterial
                ref={(el) => {
                  beaconMatRefs.current[idx] = el
                }}
                color={activeColorHex}
                emissive={activeColorHex}
                emissiveIntensity={isDark ? 2.4 : 1.15}
                roughness={0.15}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* LAYER 2: 5x5 Optical Light-Guide Token Columns + Bright Top Caps */}
      <group>
        {MATRIX_COORDS.map((cell, idx) => (
          <group key={cell.key}>
            <mesh
              ref={(el) => {
                barRefs.current[idx] = el
              }}
              geometry={sharedGeos.bar}
              position={[cell.x, -0.25, cell.z]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial
                ref={(el) => {
                  barMatRefs.current[idx] = el
                }}
                color={barBodyColor}
                emissive={activeColorHex}
                emissiveIntensity={isDark ? 0.35 : 0.14}
                metalness={0.76}
                roughness={0.16}
              />
            </mesh>

            {/* Luminous Optical Cap Highlight */}
            <mesh
              ref={(el) => {
                capRefs.current[idx] = el
              }}
              geometry={sharedGeos.cap}
              position={[cell.x, 0.05, cell.z]}
            >
              <meshStandardMaterial
                ref={(el) => {
                  capMatRefs.current[idx] = el
                }}
                color={activeColorHex}
                emissive={activeColorHex}
                emissiveIntensity={isDark ? 1.8 : 0.85}
                metalness={0.4}
                roughness={0.12}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* LAYER 3: Holographic Scanner Frame + Corner Brackets/Reticles + Laser Beam */}
      <group ref={topFrameRef} position={[0, 0.84, 0]}>
        <RoundedBox args={[3.04, 0.036, 3.04]} radius={0.04} smoothness={4}>
          <meshPhysicalMaterial
            color={isDark ? '#E0F2FE' : '#FFFFFF'}
            transmission={0.86}
            transparent
            opacity={1}
            roughness={0.06}
            metalness={0.05}
            ior={1.48}
            thickness={0.4}
            clearcoat={1}
            clearcoatRoughness={0.06}
          />
        </RoundedBox>

        {/* Chamfered Corner Brackets & Reticle Ticks */}
        {CORNER_BRACKETS.map((b, i) => (
          <mesh key={i} position={b.pos}>
            <boxGeometry args={b.args} />
            <meshStandardMaterial
              ref={(el) => {
                bracketMatRefs.current[i] = el
              }}
              color={activeColorHex}
              emissive={activeColorHex}
              emissiveIntensity={isDark ? 1.8 : 0.9}
              metalness={0.82}
              roughness={0.14}
            />
          </mesh>
        ))}

        {/* Precision Sweeping Laser Scan Beam + Soft Vertical Trail */}
        <group ref={laserGroupRef} position={[0, -0.05, 0]}>
          <mesh>
            <boxGeometry args={[2.76, 0.022, 0.038]} />
            <meshStandardMaterial
              ref={laserMatRef}
              color={activeColorHex}
              emissive={activeColorHex}
              emissiveIntensity={isDark ? 3.4 : 1.7}
              roughness={0.08}
            />
          </mesh>
          <mesh position={[0, -0.4, 0]}>
            <planeGeometry args={[2.72, 0.78]} />
            <meshBasicMaterial
              color={activeColorHex}
              transparent
              opacity={isDark ? 0.14 : 0.1}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>

        <pointLight
          ref={laserLightRef}
          position={[0, -0.22, 0]}
          color={activeColorHex}
          intensity={isDark ? 5.2 : 3.0}
          distance={6}
          decay={2}
        />
      </group>

      {/* Spatial Telemetry Floating Micro-Data Ticks (slow outer reticle) */}
      <group ref={telemetryRef}>
        {TELEMETRY_TICKS.map((tick) => (
          <mesh
            key={tick.key}
            geometry={tick.isMajor ? sharedGeos.majorTick : sharedGeos.minorTick}
            position={tick.pos}
            rotation={[0, tick.rotY, 0]}
          >
            <meshStandardMaterial
              color={isDark ? '#64748B' : '#94A3B8'}
              emissive={tick.isMajor ? activeColorHex : '#000000'}
              emissiveIntensity={tick.isMajor ? (isDark ? 0.9 : 0.45) : 0}
              metalness={0.8}
              roughness={0.25}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export default function Hero3DScene() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const prefersReduced = useReducedMotion()

  const [activeIdx, setActiveIdx] = useState(0)
  const [pulseCount, setPulseCount] = useState(0)
  const [paused, setPaused] = useState(false)

  const selectCard = (idx) => {
    setActiveIdx(idx)
    setPulseCount((c) => c + 1)
  }

  useEffect(() => {
    if (paused) return undefined
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % CHAT_CARDS.length)
      setPulseCount((c) => c + 1)
    }, 3600)
    return () => clearInterval(timer)
  }, [paused])

  const activeCard = CHAT_CARDS[activeIdx]
  const activeColor = isDark ? activeCard.darkAccent : activeCard.lightAccent

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative mx-auto w-full max-w-[650px]"
    >
      {/* Spatial Stage Container */}
      <div className="relative h-[300px] w-full sm:h-[540px]">
        {/* Dual-Layer Atmospheric Glow behind Neural Processor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[15%] left-[20%] h-64 w-64 rounded-full blur-3xl transition-opacity duration-700"
          style={{
            background: 'radial-gradient(circle, rgba(6,182,212,0.28) 0%, transparent 70%)',
            opacity: isDark ? 0.65 : 0.34,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[16%] bottom-[16%] h-72 w-72 rounded-full blur-3xl transition-opacity duration-700"
          style={{
            background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)',
            opacity: isDark ? 0.6 : 0.3,
          }}
        />

        {/* Three.js Canvas */}
        <div className="h-full w-full">
          <WebGLErrorBoundary fallback={<StackFallback isDark={isDark} />}>
            <Suspense fallback={<StackFallback isDark={isDark} />}>
              <Canvas
                shadows
                dpr={[1, 1.5]}
                camera={{ position: [4.7, 3.85, 5.2], fov: 33 }}
                gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                className="h-full w-full"
              >
                <Environment preset={isDark ? 'city' : 'studio'} />

                <ambientLight intensity={isDark ? 0.55 : 0.95} />
                <directionalLight
                  position={[5, 8.5, 5]}
                  intensity={isDark ? 1.85 : 2.35}
                  color="#FFFFFF"
                  castShadow
                  shadow-mapSize={[1024, 1024]}
                />
                <pointLight
                  position={[-4.5, 3, -3]}
                  intensity={isDark ? 4.5 : 2.2}
                  color={isDark ? '#22D3EE' : '#0891B2'}
                />
                <pointLight
                  position={[4.5, -2, -3]}
                  intensity={isDark ? 4.0 : 1.9}
                  color={isDark ? '#A78BFA' : '#6D28D9'}
                />

                <NeuralScannerStack
                  activeColorHex={activeColor}
                  pulseTrigger={pulseCount}
                  isDark={isDark}
                />

                <ContactShadows
                  position={[0, -1.16, 0]}
                  opacity={isDark ? 0.52 : 0.2}
                  scale={8.8}
                  blur={isDark ? 2.3 : 2.8}
                  far={4}
                  color={isDark ? '#000000' : '#64748B'}
                />
              </Canvas>
            </Suspense>
          </WebGLErrorBoundary>
        </div>

        {/* SVG Telemetry Callout Connector Line from Active Card to 3D Matrix */}
        <svg
          aria-hidden="true"
          viewBox="0 0 640 540"
          className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full sm:block"
        >
          <AnimatePresence mode="wait">
            <motion.g
              key={activeCard.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <motion.path
                d={activeCard.calloutPath}
                fill="none"
                stroke={activeColor}
                strokeWidth="1.5"
                strokeDasharray="4 3"
                strokeOpacity={isDark ? 0.78 : 0.7}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
              <circle
                cx={activeCard.calloutEnd.x}
                cy={activeCard.calloutEnd.y}
                r="4"
                fill={activeColor}
              />
              <circle
                cx={activeCard.calloutEnd.x}
                cy={activeCard.calloutEnd.y}
                r="9"
                fill="none"
                stroke={activeColor}
                strokeWidth="1.2"
                strokeOpacity="0.45"
              />
            </motion.g>
          </AnimatePresence>
        </svg>

        {/* Desktop Spacious Non-Overlapping Floating Chat Cards */}
        <div className="pointer-events-none hidden sm:block">
          {CHAT_CARDS.map((card, idx) => {
            const isActive = idx === activeIdx
            const cardColor = isDark ? card.darkAccent : card.lightAccent
            return (
              <motion.button
                key={card.id}
                type="button"
                onClick={() => selectCard(idx)}
                onMouseEnter={() => selectCard(idx)}
                animate={
                  prefersReduced
                    ? {
                        scale: isActive ? 1.04 : 0.94,
                        opacity: isActive ? 1 : 0.68,
                      }
                    : {
                        y: [0, idx % 2 === 0 ? -5 : 5, 0],
                        scale: isActive ? 1.04 : 0.94,
                        opacity: isActive ? 1 : 0.68,
                      }
                }
                transition={{
                  y: { duration: card.floatDuration, repeat: Infinity, ease: 'easeInOut' },
                  scale: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.3 },
                }}
                style={{
                  borderColor: isActive ? `${cardColor}95` : undefined,
                  boxShadow: isActive
                    ? `0 22px 45px rgba(0,0,0,${isDark ? '0.55' : '0.12'}), 0 0 26px ${cardColor}${isDark ? '34' : '22'}`
                    : undefined,
                }}
                className={`pointer-events-auto absolute z-20 w-[232px] overflow-hidden rounded-2xl border border-t-white/30 p-3.5 text-left shadow-2xl backdrop-blur-xl transition-colors ${card.posClass} ${
                  isActive
                    ? 'bg-white/95 dark:bg-[#0B1120]/92'
                    : 'border-slate-200/90 bg-white/75 hover:opacity-95 dark:border-white/12 dark:bg-[#0B1120]/65'
                }`}
              >
                {isActive && !prefersReduced && (
                  <motion.div
                    key={`beam-${card.id}-${pulseCount}`}
                    aria-hidden="true"
                    initial={{ left: '-20%' }}
                    animate={{ left: ['-20%', '120%'] }}
                    transition={{ duration: 1.45, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-10"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${cardColor}35, transparent)`,
                    }}
                  />
                )}

                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {card.handle}
                  </span>
                  {isActive && (
                    <span
                      className="inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase"
                      style={{ color: cardColor }}
                    >
                      <Radio className="h-3 w-3 animate-pulse" />
                      Scanning
                    </span>
                  )}
                </div>

                <p className="mt-1.5 text-xs leading-relaxed font-medium text-slate-900 dark:text-slate-100">
                  &ldquo;
                  <HighlightedComment
                    text={card.text}
                    highlights={card.highlights}
                    color={cardColor}
                  />
                  &rdquo;
                </p>

                <div className="mt-2.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${card.lightBg} ${card.darkBg}`}
                  >
                    {card.icon === 'dataset' ? (
                      <Database className="h-2.5 w-2.5" />
                    ) : card.icon === 'ai' ? (
                      <SparklesIcon className="h-2.5 w-2.5" />
                    ) : (
                      <Zap className="h-2.5 w-2.5" />
                    )}
                    {card.badge}
                  </span>
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Mobile Clean Stacked Cards */}
      <div className="mt-2 grid gap-2.5 sm:hidden">
        {CHAT_CARDS.map((card, idx) => {
          const isActive = idx === activeIdx
          const cardColor = isDark ? card.darkAccent : card.lightAccent
          return (
            <button
              key={`mob-${card.id}`}
              type="button"
              onClick={() => selectCard(idx)}
              style={{
                borderColor: isActive ? `${cardColor}90` : undefined,
              }}
              className={`relative overflow-hidden rounded-2xl border p-3.5 text-left backdrop-blur-xl transition ${
                isActive
                  ? 'bg-white/95 shadow-lg dark:bg-[#0B1120]/90'
                  : 'border-slate-200 bg-white/75 opacity-75 dark:border-white/12 dark:bg-[#0B1120]/65'
              }`}
            >
              <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                &ldquo;
                <HighlightedComment
                  text={card.text}
                  highlights={card.highlights}
                  color={cardColor}
                />
                &rdquo;
              </p>
              <span
                className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${card.lightBg} ${card.darkBg}`}
              >
                {card.badge}
              </span>
            </button>
          )
        })}
      </div>

      {/* Telemetry Caption */}
      <div className="mt-3 flex items-center justify-center gap-2 font-mono text-[10px] text-slate-500 dark:text-slate-400">
        <span
          className="h-2 w-2 rounded-full transition-colors duration-500"
          style={{ backgroundColor: activeColor, boxShadow: `0 0 8px ${activeColor}` }}
        />
        <span>Machined Neural Optics • 5×5 Live Token Matrix • Hover/klik kartu untuk scan</span>
      </div>
    </div>
  )
}
