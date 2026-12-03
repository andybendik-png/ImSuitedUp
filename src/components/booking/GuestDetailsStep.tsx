import React from 'react';
import type { SavedDesign } from '../../types/user';

interface GuestDetailsStepProps {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string;
  savedDesigns: SavedDesign[];
  linkedDesignIds: string[];
  onChangeField: (
    field: 'customerName' | 'customerEmail' | 'customerPhone' | 'notes',
    value: string
  ) => void;
  onToggleDesign: (designId: string) => void;
}

export const GuestDetailsStep: React.FC<GuestDetailsStepProps> = ({
  customerName,
  customerEmail,
  customerPhone,
  notes,
  savedDesigns,
  linkedDesignIds,
  onChangeField,
  onToggleDesign,
}) => {
  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="field">
          <label className="field__label" htmlFor="bk-name">
            Full Name *
          </label>
          <input
            id="bk-name"
            type="text"
            className="field__input"
            required
            placeholder="e.g. Henrik Lind"
            value={customerName}
            onChange={(e) => onChangeField('customerName', e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="bk-email">
            Email Address *
          </label>
          <input
            id="bk-email"
            type="email"
            className="field__input"
            required
            placeholder="henrik@example.com"
            value={customerEmail}
            onChange={(e) => onChangeField('customerEmail', e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="bk-phone">
          Mobile Phone *
        </label>
        <input
          id="bk-phone"
          type="tel"
          className="field__input"
          required
          placeholder="+45 20 12 34 56"
          value={customerPhone}
          onChange={(e) => onChangeField('customerPhone', e.target.value)}
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="bk-notes">
          Occasion or Styling Notes
        </label>
        <textarea
          id="bk-notes"
          className="field__textarea"
          placeholder="e.g. Summer wedding in July, interested in navy TwistAir or sand linen..."
          value={notes}
          onChange={(e) => onChangeField('notes', e.target.value)}
        />
      </div>

      {savedDesigns.length > 0 && (
        <div>
          <span className="micro-label">
            Attach Saved 3D Designs for Your Clothier
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
            {savedDesigns.map((d) => (
              <label key={d.id} className="toggle-row" style={{ cursor: 'pointer' }}>
                <div>
                  <div className="option-card__label">{d.config.name}</div>
                  <div className="option-card__sub">
                    {d.type === 'suit' ? 'Bespoke Suit' : 'Made-to-Measure Shirt'} ·{' '}
                    {d.config.fabricId}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={linkedDesignIds.includes(d.id)}
                  onChange={() => onToggleDesign(d.id)}
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </>
  );
};
