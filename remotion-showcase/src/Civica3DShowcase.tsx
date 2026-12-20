import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Civica3DWorld } from './components/Civica3DWorld';
import { AtmosphereOverlay } from './components/AtmosphereOverlay';
import { Scene1BrandReveal } from './scenes/Scene1BrandReveal';
import { Scene2LiveDetection } from './scenes/Scene2LiveDetection';
import { Scene3ResearchAnalytics } from './scenes/Scene3ResearchAnalytics';
import { Scene4QuestAndOutro } from './scenes/Scene4QuestAndOutro';
import { COLORS, SCENE_TIMINGS } from './styles/theme';

/**
 * Main Composition: Civica3DShowcase
 * 1920x1080 @ 30fps, 600 frames (20 seconds), Deep Obsidian (#070B14) base.
 */
export const Civica3DShowcase: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.obsidian, overflow: 'hidden' }}>
      {/* Layer 1: Deterministic 3D World (ThreeCanvas + Lighting + Matrix + Laser + Particles) */}
      <AbsoluteFill style={{ zIndex: 1 }}>
        <Civica3DWorld />
      </AbsoluteFill>

      {/* Layer 2: Volumetric Glow, Filmic Vignette & Minimal Telemetry Frame */}
      <AbsoluteFill style={{ zIndex: 10, pointerEvents: 'none' }}>
        <AtmosphereOverlay />
      </AbsoluteFill>

      {/* Layer 3: 4 Timed Narrative UI & Motion Graphics Scenes (Strictly on Top) */}
      <AbsoluteFill style={{ zIndex: 20 }}>
        <Sequence
          name="Scene 1 - Brand Reveal"
          from={SCENE_TIMINGS.scene1Start}
          durationInFrames={SCENE_TIMINGS.scene1Duration}
        >
          <Scene1BrandReveal />
        </Sequence>

        <Sequence
          name="Scene 2 - Live Detection"
          from={SCENE_TIMINGS.scene2Start}
          durationInFrames={SCENE_TIMINGS.scene2Duration}
        >
          <Scene2LiveDetection />
        </Sequence>

        <Sequence
          name="Scene 3 - Research Analytics"
          from={SCENE_TIMINGS.scene3Start}
          durationInFrames={SCENE_TIMINGS.scene3Duration}
        >
          <Scene3ResearchAnalytics />
        </Sequence>

        <Sequence
          name="Scene 4 - Quest & Outro"
          from={SCENE_TIMINGS.scene4Start}
          durationInFrames={SCENE_TIMINGS.scene4Duration}
        >
          <Scene4QuestAndOutro />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
