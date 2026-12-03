import React from 'react';
import type { CameraPreset } from '../../types/configurator';

interface ViewportControlsProps {
  presets: Array<{ id: CameraPreset; label: string }>;
  activePreset: CameraPreset;
  onSelectPreset: (preset: CameraPreset) => void;
}

export const ViewportControls: React.FC<ViewportControlsProps> = ({
  presets,
  activePreset,
  onSelectPreset,
}) => {
  return (
    <div className="viewport-controls" role="group" aria-label="Camera angles">
      {presets.map((p) => (
        <button
          key={p.id}
          type="button"
          className={`viewport-controls__btn ${
            activePreset === p.id ? 'viewport-controls__btn--active' : ''
          }`}
          onClick={() => onSelectPreset(p.id)}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
};
