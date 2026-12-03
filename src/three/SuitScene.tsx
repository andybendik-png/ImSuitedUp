import React, { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment } from '@react-three/drei';
import * as THREE from 'three';
import type { CameraPreset, ShirtConfig, SuitConfig } from '../types/configurator';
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
            WebGL rendering is unavailable in this browser context. Your garment
            specifications remain fully active.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

class EnvironmentFallbackBoundary extends Component<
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
        camera={{ position: [0, 1.05, 3.05], fov: 36, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        style={{
          width: '100%',
          height: '100%',
          background:
            'radial-gradient(circle at 50% 35%, #FAF9F6 0%, #EFECE6 70%, #E6E2DA 100%)',
        }}
      >
        <ambientLight intensity={0.42} color="#FAF8F3" />

        {/* Key Light — Warm-Neutral Tailoring Studio */}
        <directionalLight
          color="#FFFBF2"
          intensity={2.2}
          position={[3, 5, 4]}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />

        {/* Fill Light — Cool Balanced */}
        <directionalLight
          color="#DCE6F2"
          intensity={0.9}
          position={[-4, 3, 2]}
        />

        {/* Rim Light — Separates dark wool edges from studio backdrop */}
        <spotLight
          color="#FFFFFF"
          intensity={1.4}
          position={[0, 4, -4]}
          angle={0.55}
          penumbra={0.8}
        />

        <EnvironmentFallbackBoundary>
          <Suspense fallback={null}>
            <Environment preset="studio" environmentIntensity={0.4} />
          </Suspense>
        </EnvironmentFallbackBoundary>

        <Suspense fallback={null}>
          {mode === 'suit' && suitConfig && (
            <SuitModel config={suitConfig} cameraPreset={cameraPreset} />
          )}
          {mode === 'shirt' && shirtConfig && (
            <ShirtModel config={shirtConfig} />
          )}
        </Suspense>

        <ContactShadows
          position={[0, 0.002, 0]}
          opacity={0.35}
          scale={5}
          blur={2.4}
          far={2.5}
          color="#1E2024"
        />

        <CameraRig preset={cameraPreset} presetVersion={presetVersion} />
      </Canvas>
    </SceneErrorBoundary>
  );
};
