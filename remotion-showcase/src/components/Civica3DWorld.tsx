import React, { Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { Environment, RoundedBox } from '@react-three/drei';
import { ThreeCanvas } from '@remotion/three';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, getAccentColorsForFrame, mulberry32 } from '../styles/theme';

/**
 * Error boundary around <Environment preset="city" /> so offline or slow CDN
 * environments gracefully fall back to our enterprise studio rig without crashing.
 */
class EnvironmentErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface DeterministicCameraProps {
  frame: number;
  fps: number;
}

const DeterministicCamera: React.FC<DeterministicCameraProps> = ({ frame, fps }) => {
  const { camera } = useThree();

  useLayoutEffect(() => {
    // Scene 1 (0-105): Dramatic wide push-in & arc
    const s1Spring = spring({
      frame,
      fps,
      config: { damping: 24, stiffness: 45, mass: 1.3 },
      durationInFrames: 100,
    });

    // Scene 2 (105-315): Shift to dynamic isometric framing (core slightly left-center so UI cards sit cleanly on right)
    const s2Enter = spring({
      frame: Math.max(0, frame - 105),
      fps,
      config: { damping: 22, stiffness: 50, mass: 1.1 },
      durationInFrames: 45,
    });

    // Scene 3 (315-465): High-elevation analytical orbit
    const s3Enter = spring({
      frame: Math.max(0, frame - 315),
      fps,
      config: { damping: 24, stiffness: 42, mass: 1.2 },
      durationInFrames: 50,
    });

    // Scene 4 (465-600): Quest depth float -> clean centered pull-back
    const s4Enter = spring({
      frame: Math.max(0, frame - 465),
      fps,
      config: { damping: 22, stiffness: 46, mass: 1.1 },
      durationInFrames: 45,
    });

    const outroPullback = spring({
      frame: Math.max(0, frame - 515),
      fps,
      config: { damping: 26, stiffness: 38, mass: 1.2 },
      durationInFrames: 75,
    });

    // Base Scene 1 trajectory
    let camX = interpolate(s1Spring, [0, 1], [7.8, 0.8]);
    let camY = interpolate(s1Spring, [0, 1], [5.4, 3.1]);
    let camZ = interpolate(s1Spring, [0, 1], [10.8, 7.6]);

    let lookX = 0;
    let lookY = interpolate(s1Spring, [0, 1], [0.2, 0.65]);
    let lookZ = 0;

    // Blend into Scene 2 (Isometric live detection)
    if (frame >= 105) {
      const s2Orbit = Math.sin((frame - 105) * 0.018) * 0.65;
      const targetX = 4.6 + s2Orbit;
      const targetY = 3.55 + Math.cos((frame - 105) * 0.02) * 0.18;
      const targetZ = 6.7 - s2Orbit * 0.35;

      camX = interpolate(s2Enter, [0, 1], [camX, targetX]);
      camY = interpolate(s2Enter, [0, 1], [camY, targetY]);
      camZ = interpolate(s2Enter, [0, 1], [camZ, targetZ]);

      // Shift lookAt to the right slightly so the 3D scanner core sits cleanly on the left side of the 1920x1080 frame
      lookX = interpolate(s2Enter, [0, 1], [lookX, 1.85]);
      lookY = interpolate(s2Enter, [0, 1], [lookY, 0.7]);
      lookZ = interpolate(s2Enter, [0, 1], [lookZ, -0.25]);
    }

    // Blend into Scene 3 (High-elevation research analytics)
    if (frame >= 315) {
      const s3OrbitAngle = (frame - 315) * 0.008;
      const targetX = Math.sin(s3OrbitAngle) * 5.2;
      const targetY = 7.4;
      const targetZ = Math.cos(s3OrbitAngle) * 7.8;

      camX = interpolate(s3Enter, [0, 1], [camX, targetX]);
      camY = interpolate(s3Enter, [0, 1], [camY, targetY]);
      camZ = interpolate(s3Enter, [0, 1], [camZ, targetZ]);

      lookX = interpolate(s3Enter, [0, 1], [lookX, 0]);
      lookY = interpolate(s3Enter, [0, 1], [lookY, -0.45]);
      lookZ = interpolate(s3Enter, [0, 1], [lookZ, 0.2]);
    }

    // Blend into Scene 4 (Paralinguistic Quest & Outro Pull-back)
    if (frame >= 465) {
      const questX = -3.8;
      const questY = 3.2;
      const questZ = 7.4;

      camX = interpolate(s4Enter, [0, 1], [camX, questX]);
      camY = interpolate(s4Enter, [0, 1], [camY, questY]);
      camZ = interpolate(s4Enter, [0, 1], [camZ, questZ]);

      lookX = interpolate(s4Enter, [0, 1], [lookX, -0.9]);
      lookY = interpolate(s4Enter, [0, 1], [lookY, 0.65]);
      lookZ = interpolate(s4Enter, [0, 1], [lookZ, 0]);

      if (frame >= 515) {
        camX = interpolate(outroPullback, [0, 1], [camX, 0]);
        camY = interpolate(outroPullback, [0, 1], [camY, 3.1]);
        camZ = interpolate(outroPullback, [0, 1], [camZ, 9.4]);

        lookX = interpolate(outroPullback, [0, 1], [lookX, 0]);
        lookY = interpolate(outroPullback, [0, 1], [lookY, 0.55]);
        lookZ = interpolate(outroPullback, [0, 1], [lookZ, 0]);
      }
    }

    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookX, lookY, lookZ);
    camera.updateProjectionMatrix();
  }, [camera, frame, fps]);

  return null;
};

/**
 * Multi-Layer Hardware Plinth with dark metallic chassis, frosted glass plate,
 * glowing micro-grid lines, and 4 corner telemetry beacons.
 */
const HardwarePlinth: React.FC<{ frame: number; accentColor: string; secondaryColor: string }> = ({
  frame,
  accentColor,
  secondaryColor,
}) => {
  const beaconPulse = 0.65 + Math.sin(frame * 0.14) * 0.35;
  const corners: [number, number][] = [
    [-2.7, -2.7],
    [2.7, -2.7],
    [-2.7, 2.7],
    [2.7, 2.7],
  ];
  const gridOffsets = [-1.84, -0.92, 0, 0.92, 1.84];

  return (
    <group position={[0, -0.1, 0]}>
      {/* Base Dark Titanium Chassis */}
      <RoundedBox
        args={[6.3, 0.34, 6.3]}
        radius={0.09}
        smoothness={4}
        position={[0, -0.18, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial
          color="#0A101E"
          metalness={0.88}
          roughness={0.22}
        />
      </RoundedBox>

      {/* Subtle Emissive Perimeter Rim */}
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[6.12, 0.035, 6.12]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.45}
          roughness={0.2}
          metalness={0.4}
        />
      </mesh>

      {/* Upper Frosted Glass Plinth */}
      <RoundedBox
        args={[5.85, 0.16, 5.85]}
        radius={0.06}
        smoothness={4}
        position={[0, 0.08, 0]}
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#0F1C34"
          roughness={0.1}
          metalness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.08}
          transparent
          opacity={0.86}
        />
      </RoundedBox>

      {/* Glowing Micro-Grid Surface Lines */}
      <group position={[0, 0.165, 0]}>
        {gridOffsets.map((offset, idx) => (
          <React.Fragment key={`grid-${idx}`}>
            <mesh position={[offset, 0, 0]}>
              <boxGeometry args={[0.018, 0.008, 4.9]} />
              <meshBasicMaterial color={accentColor} transparent opacity={0.32} />
            </mesh>
            <mesh position={[0, 0, offset]}>
              <boxGeometry args={[4.9, 0.008, 0.018]} />
              <meshBasicMaterial color={secondaryColor} transparent opacity={0.28} />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* 4 Corner Telemetry Beacons */}
      {corners.map(([cx, cz], i) => {
        const isPrimary = i % 2 === 0;
        const color = isPrimary ? accentColor : secondaryColor;
        return (
          <group key={`beacon-${i}`} position={[cx, 0.18, cz]}>
            {/* Metallic socket */}
            <mesh position={[0, 0.04, 0]}>
              <cylinderGeometry args={[0.16, 0.2, 0.09, 24]} />
              <meshStandardMaterial color="#162238" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Glowing telemetry ring */}
            <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.11, 0.022, 12, 24]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={2.0 * beaconPulse}
              />
            </mesh>
            {/* Vertical light pin */}
            <mesh position={[0, 0.34, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.45, 12]} />
              <meshBasicMaterial color={color} transparent opacity={0.65 * beaconPulse} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * 5x5 Neural Token Matrix:
 * 25 chamfered 3D pillars oscillating in a deterministic spatial wave and reacting to the laser scanner.
 */
const NeuralTokenMatrix: React.FC<{
  frame: number;
  laserZ: number;
  accentColor: string;
  secondaryColor: string;
  energy: number;
}> = ({ frame, laserZ, accentColor, secondaryColor, energy }) => {
  const pillars = useMemo(() => {
    const items: { row: number; col: number; x: number; z: number; seed: number }[] = [];
    const rng = mulberry32(2026);
    const spacing = 0.92;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        items.push({
          row: r,
          col: c,
          x: (c - 2) * spacing,
          z: (r - 2) * spacing,
          seed: rng(),
        });
      }
    }
    return items;
  }, []);

  const primaryCol = useMemo(() => new THREE.Color(accentColor), [accentColor]);
  const secondaryCol = useMemo(() => new THREE.Color(secondaryColor), [secondaryColor]);

  return (
    <group position={[0, 0.08, 0]}>
      {pillars.map((p, idx) => {
        const distFromCenter = Math.hypot(p.x, p.z);
        const wave =
          Math.sin(frame * 0.085 - distFromCenter * 1.15 + p.seed * 1.4) * 0.42 +
          Math.cos(frame * 0.055 + p.row * 0.7 - p.col * 0.5) * 0.24;

        // Proximity reaction to the sweeping holographic laser beam
        const laserDist = Math.abs(p.z - laserZ);
        const laserBoost = Math.max(0, 1 - laserDist / 0.85);
        const laserPeak = laserBoost * laserBoost * 0.72 * energy;

        const height = Math.max(0.32, 0.88 + wave * energy + laserPeak);
        const mixFactor = Math.min(1, Math.max(0, (p.row + p.col) / 8 + laserBoost * 0.35));
        const emissiveColor = primaryCol.clone().lerp(secondaryCol, mixFactor * 0.45);
        const emissiveIntensity = 0.45 + laserBoost * 2.1 + (height / 2.2) * 0.55;

        return (
          <group key={idx} position={[p.x, 0, p.z]}>
            {/* Dark metallic base collar */}
            <mesh position={[0, 0.04, 0]}>
              <boxGeometry args={[0.58, 0.08, 0.58]} />
              <meshStandardMaterial color="#0D1628" metalness={0.85} roughness={0.25} />
            </mesh>

            {/* Main Chamfered Translucent Glass Pillar */}
            <RoundedBox
              args={[0.48, height, 0.48]}
              radius={0.07}
              smoothness={3}
              position={[0, height / 2 + 0.06, 0]}
              castShadow
              receiveShadow
            >
              <meshPhysicalMaterial
                color="#12213B"
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity * 0.55}
                roughness={0.1}
                metalness={0.2}
                clearcoat={1}
                clearcoatRoughness={0.05}
                transparent
                opacity={0.9}
              />
            </RoundedBox>

            {/* Glowing Core Cap */}
            <RoundedBox
              args={[0.38, 0.075, 0.38]}
              radius={0.025}
              smoothness={2}
              position={[0, height + 0.07, 0]}
            >
              <meshStandardMaterial
                color={emissiveColor}
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity * 1.15}
                roughness={0.15}
                metalness={0.3}
              />
            </RoundedBox>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Floating Holographic Scanner Frame with glowing corner brackets and sweeping laser beam.
 */
const HolographicScannerFrame: React.FC<{
  frame: number;
  laserZ: number;
  accentColor: string;
  secondaryColor: string;
  energy: number;
}> = ({ frame, laserZ, accentColor, secondaryColor, energy }) => {
  const hoverY = 2.48 + Math.sin(frame * 0.045) * 0.07;
  const bracketLen = 0.72;
  const halfSpan = 2.65;

  const cornerConfigs = [
    { x: -halfSpan, z: -halfSpan, dx: 1, dz: 1 },
    { x: halfSpan, z: -halfSpan, dx: -1, dz: 1 },
    { x: -halfSpan, z: halfSpan, dx: 1, dz: -1 },
    { x: halfSpan, z: halfSpan, dx: -1, dz: -1 },
  ];

  // Determine sweep direction for soft glow trail offset
  const prevLaserZ = Math.sin((frame - 1) * 0.062) * 2.15;
  const sweepDir = laserZ >= prevLaserZ ? 1 : -1;

  return (
    <group position={[0, hoverY, 0]}>
      {/* Thin Holographic Perimeter Rails */}
      <mesh position={[0, 0, -halfSpan]}>
        <boxGeometry args={[halfSpan * 2, 0.02, 0.02]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, 0, halfSpan]}>
        <boxGeometry args={[halfSpan * 2, 0.02, 0.02]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.35} />
      </mesh>
      <mesh position={[-halfSpan, 0, 0]}>
        <boxGeometry args={[0.02, 0.02, halfSpan * 2]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={0.35} />
      </mesh>
      <mesh position={[halfSpan, 0, 0]}>
        <boxGeometry args={[0.02, 0.02, halfSpan * 2]} />
        <meshBasicMaterial color={secondaryColor} transparent opacity={0.35} />
      </mesh>

      {/* Glowing Corner Brackets */}
      {cornerConfigs.map((c, idx) => (
        <group key={`bracket-${idx}`} position={[c.x, 0, c.z]}>
          <mesh position={[(c.dx * bracketLen) / 2, 0, 0]}>
            <boxGeometry args={[bracketLen, 0.055, 0.055]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={2.2}
            />
          </mesh>
          <mesh position={[0, 0, (c.dz * bracketLen) / 2]}>
            <boxGeometry args={[0.055, 0.055, bracketLen]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={2.2}
            />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <boxGeometry args={[0.045, 0.36, 0.045]} />
            <meshStandardMaterial
              color={secondaryColor}
              emissive={secondaryColor}
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}

      {/* Sweeping Laser Scan Assembly */}
      <group position={[0, 0, laserZ]}>
        {/* Bright Laser Emitter Bar */}
        <mesh>
          <boxGeometry args={[halfSpan * 1.96, 0.045, 0.045]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive={accentColor}
            emissiveIntensity={3.5 * energy}
          />
        </mesh>

        {/* Vertical Translucent Laser Scan Plane projecting onto the matrix */}
        <mesh position={[0, -1.12, 0]}>
          <planeGeometry args={[halfSpan * 1.92, 2.24]} />
          <meshBasicMaterial
            color={accentColor}
            transparent
            opacity={0.18 * energy}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Soft Horizontal Glow Trail behind the laser sweep */}
        <mesh position={[0, 0, -sweepDir * 0.32]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[halfSpan * 1.92, 0.65]} />
          <meshBasicMaterial
            color={accentColor}
            transparent
            opacity={0.14 * energy}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
};

/**
 * 120 Deterministic Orbiting Knowledge Base Micro-Particles (3,441+ Pola Knowledge Base).
 */
const KnowledgeBaseParticles: React.FC<{
  frame: number;
  accentColor: string;
  secondaryColor: string;
}> = ({ frame, accentColor, secondaryColor }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 120;

  const particles = useMemo(() => {
    const rng = mulberry32(3441);
    return Array.from({ length: count }, (_, i) => ({
      radius: 3.3 + rng() * 3.6,
      angleOffset: rng() * Math.PI * 2,
      speed: (0.004 + rng() * 0.009) * (rng() > 0.5 ? 1 : -1),
      yBase: 0.2 + rng() * 3.6,
      yAmp: 0.15 + rng() * 0.45,
      yFreq: 0.02 + rng() * 0.03,
      scale: 0.028 + rng() * 0.042,
      isPrimary: i % 2 === 0,
    }));
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorA = useMemo(() => new THREE.Color(), []);
  const colorB = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    colorA.set(accentColor);
    colorB.set(secondaryColor);

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const theta = p.angleOffset + frame * p.speed;
      const x = Math.cos(theta) * p.radius;
      const z = Math.sin(theta) * p.radius;
      const y = p.yBase + Math.sin(frame * p.yFreq + p.angleOffset) * p.yAmp;
      const pulse = 0.78 + Math.sin(frame * 0.09 + i) * 0.28;

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(p.scale * pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, p.isPrimary ? colorA : colorB);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [frame, particles, dummy, accentColor, secondaryColor, colorA, colorB]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshBasicMaterial transparent opacity={0.85} blending={THREE.AdditiveBlending} />
    </instancedMesh>
  );
};

/**
 * Moving Digital Grid Floor fading seamlessly into the Deep Obsidian horizon.
 */
const MovingDigitalGridFloor: React.FC<{ frame: number }> = ({ frame }) => {
  const zShift = (frame * 0.045) % 1.2;

  return (
    <group position={[0, -0.42, zShift]}>
      <gridHelper args={[44, 36, '#1E3A5F', '#0F1E36']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color={COLORS.obsidian} roughness={0.85} metalness={0.15} />
      </mesh>
    </group>
  );
};

export const Civica3DWorld: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const { primary, secondary, energy } = getAccentColorsForFrame(frame);

  // Deterministic laser Z sweep
  const laserZ = Math.sin(frame * 0.062) * 2.15;

  // Pulsing dynamic point lights
  const cyanIntensity = (18 + Math.sin(frame * 0.09) * 5) * energy;
  const violetIntensity = (16 + Math.cos(frame * 0.075) * 4.5) * energy;

  // Subtle turntable rotation of the entire core for cinematic life
  const coreRotationY = Math.sin(frame * 0.008) * 0.14;

  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      dpr={[1, 2]}
      camera={{ fov: 38, near: 0.1, far: 100, position: [7.8, 5.4, 10.8] }}
      gl={{
        antialias: true,
        alpha: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: COLORS.obsidian,
      }}
    >
      <color attach="background" args={[COLORS.obsidian]} />
      <fog attach="fog" args={[COLORS.obsidian, 11, 28]} />

      {/* Enterprise Studio Environment + Lighting Rig */}
      <EnvironmentErrorBoundary>
        <Suspense fallback={null}>
          <Environment preset="city" />
        </Suspense>
      </EnvironmentErrorBoundary>

      <ambientLight intensity={0.35} color="#CBD5E1" />
      <hemisphereLight args={['#38BDF8', '#070B14', 0.45]} />

      <directionalLight
        position={[6, 12, 8]}
        intensity={1.35}
        color="#E2E8F0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />

      {/* Dynamic Cyan Wave & Electric Violet Point Lights */}
      <pointLight
        position={[-4.5, 4.2, 4.2]}
        color={primary}
        intensity={cyanIntensity}
        distance={18}
        decay={2}
      />
      <pointLight
        position={[4.8, 3.8, -3.6]}
        color={secondary}
        intensity={violetIntensity}
        distance={18}
        decay={2}
      />

      {/* Deterministic Camera Choreography */}
      <DeterministicCamera frame={frame} fps={fps} />

      {/* Core 3D Assembly */}
      <group rotation={[0, coreRotationY, 0]}>
        <HardwarePlinth frame={frame} accentColor={primary} secondaryColor={secondary} />
        <NeuralTokenMatrix
          frame={frame}
          laserZ={laserZ}
          accentColor={primary}
          secondaryColor={secondary}
          energy={energy}
        />
        <HolographicScannerFrame
          frame={frame}
          laserZ={laserZ}
          accentColor={primary}
          secondaryColor={secondary}
          energy={energy}
        />
        <KnowledgeBaseParticles frame={frame} accentColor={primary} secondaryColor={secondary} />
      </group>

      {/* Moving Digital Grid Floor */}
      <MovingDigitalGridFloor frame={frame} />
    </ThreeCanvas>
  );
};
