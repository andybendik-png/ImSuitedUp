import React from 'react';

export interface SilhouetteOption<T extends string> {
  value: T;
  label: string;
  svgPath: React.ReactNode;
}

interface BodySilhouetteSelectorProps<T extends string> {
  title: string;
  options: SilhouetteOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function BodySilhouetteSelector<T extends string>({
  title,
  options,
  value,
  onChange,
}: BodySilhouetteSelectorProps<T>): React.ReactElement {
  return (
    <div className="silhouette-group">
      <span className="micro-label">{title}</span>
      <div className="silhouette-grid">
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              className={`silhouette-card ${active ? 'silhouette-card--active' : ''}`}
              onClick={() => onChange(opt.value)}
            >
              <svg
                viewBox="0 0 80 64"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="silhouette-card__svg"
                aria-hidden="true"
              >
                {opt.svgPath}
              </svg>
              <span className="silhouette-card__label">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
