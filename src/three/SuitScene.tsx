import React, { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { CameraPreset, ShirtConfig, SuitConfig } from '../types/configurator';
import { assetUrl } from '../utils/assets';
import { CameraRig } from './CameraRig';
import { SuitModel } from './SuitModel';
import { ShirtModel } from './ShirtModel';

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#F2F0EB',
            color: '#5C5B57',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <p className="micro-label">3D Studio Viewport</p>
          <p style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
            WebGL rendering is unavailable in this browser. Switch to Real Model
            View to inspect your suit.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

class HdriFallbackBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const StudioLoader: React.FC = () => (
  <Html center>
    <div
      style={{
        background: 'rgba(248, 247, 244, 0.94)',
        border: '1px solid #E2DFD9',
        padding: '0.75rem 1.25rem',
        fontSize: '11px',
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: '#181818',
        whiteSpace: 'nowrap',
      }}
    >
      Loading Sculpted 3D Garment…
    </div>
  </Html>
);

export interface SuitSceneProps {
  mode: 'suit' | 'shirt';
  suitConfig?: SuitConfig;
  shirtConfig?: ShirtConfig;
  cameraPreset: CameraPreset;
  presetVersion: number;
}

export const SuitScene: React.FC<SuitSceneProps> = ({
  mode,
  suitConfig,
  shirtConfig,
  cameraPreset,
  presetVersion,
}) => {
  return (
    <SceneErrorBoundary>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.85, 2.35], fov: 35, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        style={{
          width: '100%',
          height: '100%',
          background:
            'radial-gradient(circle at 50% 32%, #FAF9F6 0%, #EFECE6 68%, #E4DFD6 100%)',
        }}
      >
        <ambientLight intensity={0.35} color="#FAF8F3" />

        {/* Key Softbox Light */}
        <directionalLight
          color="#FFFBF2"
          intensity={1.9}
          position={[3, 4.5, 4]}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />

        {/* Cool Fill Light */}
        <directionalLight
          color="#DCE6F2"
          intensity={0.75}
          position={[-4, 3, 2]}
        />

        {/* Back Rim Light */}
        <spotLight
          color="#FFFFFF"
          intensity={1.3}
          position={[0, 3.8, -3.6]}
          angle={0.55}
          penumbra={0.85}
        />

        {/* Real Local Scanned 1K Studio Softbox HDRI */}
        <HdriFallbackBoundary>
          <Suspense fallback={null}>
            <Environment
              files={assetUrl('hdri/studio.hdr')}
              environmentIntensity={0.85}
            />
          </Suspense>
        </HdriFallbackBoundary>

        <Suspense fallback={<StudioLoader />}>
          {mode === 'suit' && suitConfig && (
            <SuitModel config={suitConfig} cameraPreset={cameraPreset} />
          )}
          {mode === 'shirt' && shirtConfig && (
            <ShirtModel config={shirtConfig} />
          )}
        </Suspense>

        <ContactShadows
          position={[0, 0.01, 0]}
          frames={1}
          opacity={0.38}
          scale={4.2}
          blur={2.4}
          far={2.4}
          color="#1E2024"
        />

        <CameraRig preset={cameraPreset} presetVersion={presetVersion} />
      </Canvas>
    </SceneErrorBoundary>
  );
};
