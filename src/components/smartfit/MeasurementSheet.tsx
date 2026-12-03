import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { ComputedMeasurements } from '../../types/smartfit';

interface MeasurementSheetProps {
  profileName: string;
  measurements: ComputedMeasurements;
  actionSlot?: React.ReactNode;
}

export const MeasurementSheet: React.FC<MeasurementSheetProps> = ({
  profileName,
  measurements,
  actionSlot,
}) => {
  const rows: Array<{ label: string; value: string }> = [
    { label: 'Chest', value: `${measurements.chestCm} cm` },
    { label: 'Natural Waist', value: `${measurements.waistNaturalCm} cm` },
    { label: 'Trouser Waist', value: `${measurements.trouserWaistCm} cm` },
    { label: 'Seat / Hip', value: `${measurements.seatCm} cm` },
    { label: 'Shoulder Width', value: `${measurements.shoulderWidthCm} cm` },
    { label: 'Sleeve Length', value: `${measurements.sleeveLengthCm} cm` },
    { label: 'Jacket Back', value: `${measurements.jacketBackLengthCm} cm` },
    { label: 'Bicep', value: `${measurements.bicepCm} cm` },
    { label: 'Thigh', value: `${measurements.thighCm} cm` },
    { label: 'Inseam', value: `${measurements.inseamCm} cm` },
    { label: 'Hem Opening', value: `${measurements.hemOpeningCm} cm` },
    { label: 'Collar / Neck', value: `${measurements.neckCm} cm` },
  ];

  return (
    <aside className="measurement-sheet" aria-label="Computed SmartFit measurements">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
        <div>
          <span className="micro-label">Live Pattern Blueprint</span>
          <h2 className="display-title" style={{ fontSize: '1.65rem', marginTop: '4px' }}>
            {profileName || 'Untitled Profile'}
          </h2>
        </div>
        <span className="badge badge--success">
          <CheckCircle2 size={12} strokeWidth={1.5} />
          {measurements.confidenceScore}% Confidence
        </span>
      </div>

      <div className="measurement-grid">
        {rows.map((r) => (
          <div key={r.label} className="measurement-cell">
            <span className="measurement-cell__label">{r.label}</span>
            <span className="measurement-cell__val">{r.value}</span>
          </div>
        ))}
      </div>

      <div className="tailor-notes">
        <span className="micro-label">Auto-Generated Tailor Adjustments</span>
        {measurements.tailorNotes.map((note, idx) => (
          <p key={idx} className="tailor-notes__item">
            {note}
          </p>
        ))}
      </div>

      <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
        Tolerance: ±0.5 cm across primary circumference points. Complimentary
        first-fit showroom refinement included.
      </p>

      {actionSlot}
    </aside>
  );
};
