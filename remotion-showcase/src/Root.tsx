import React from 'react';
import { Composition } from 'remotion';
import { Civica3DShowcase } from './Civica3DShowcase';
import { SCENE_TIMINGS } from './styles/theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Civica3DShowcase"
        component={Civica3DShowcase}
        durationInFrames={SCENE_TIMINGS.totalFrames}
        fps={SCENE_TIMINGS.fps}
        width={SCENE_TIMINGS.width}
        height={SCENE_TIMINGS.height}
      />
    </>
  );
};
