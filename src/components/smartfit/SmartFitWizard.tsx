import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  computeSmartFit,
  DEFAULT_SMARTFIT_INPUT,
} from '../../services/smartfitEngine';
import type { SmartFitInput } from '../../types/smartfit';
import {
  BodySilhouetteSelector,
  type SilhouetteOption,
} from './BodySilhouetteSelector';
import { MeasurementSheet } from './MeasurementSheet';
import './SmartFit.css';

const SHOULDER_OPTIONS: SilhouetteOption<SmartFitInput['shoulderSlope']>[] = [
  {
    value: 'sloping',
    label: 'Sloping',
    svgPath: (
      <>
        <circle cx="40" cy="14" r="6" />
        <path d="M34 22 L14 36 L14 54 M46 22 L66 36 L66 54" />
      </>
    ),
  },
  {
    value: 'average',
    label: 'Average',
    svgPath: (
      <>
        <circle cx="40" cy="14" r="6" />
        <path d="M34 22 L15 29 L15 54 M46 22 L65 29 L65 54" />
      </>
    ),
  },
  {
    value: 'square',
    label: 'Square',
    svgPath: (
      <>
        <circle cx="40" cy="14" r="6" />
        <path d="M34 22 L14 23 L14 54 M46 22 L66 23 L66 54" />
      </>
    ),
  },
];

const CHEST_OPTIONS: SilhouetteOption<SmartFitInput['chestShape']>[] = [
  {
    value: 'flat',
    label: 'Flat',
    svgPath: <path d="M34 10 L34 54 M46 10 L46 26 L45 54" />,
  },
  {
    value: 'average',
    label: 'Balanced',
    svgPath: <path d="M34 10 L34 54 M46 10 Q53 24 47 36 L46 54" />,
  },
  {
    value: 'muscular',
    label: 'Athletic',
    svgPath: <path d="M32 10 L32 54 M46 10 Q59 24 49 38 L46 54" />,
  },
];

const BELLY_OPTIONS: SilhouetteOption<SmartFitInput['bellyShape']>[] = [
  {
    value: 'flat',
    label: 'Flat',
    svgPath: <path d="M34 10 L34 54 M46 10 L46 32 L45 54" />,
  },
  {
    value: 'average',
    label: 'Average',
    svgPath: <path d="M34 10 L34 54 M46 10 L46 26 Q52 38 46 54" />,
  },
  {
    value: 'prominent',
    label: 'Prominent',
    svgPath: <path d="M34 10 L34 54 M46 10 L46 24 Q60 39 46 54" />,
  },
];

const POSTURE_OPTIONS: SilhouetteOption<SmartFitInput['posture']>[] = [
  {
    value: 'erect',
    label: 'Erect',
    svgPath: (
      <>
        <circle cx="42" cy="12" r="5" />
        <path d="M40 18 L37 36 L40 56" />
      </>
    ),
  },
  {
    value: 'average',
    label: 'Neutral',
    svgPath: (
      <>
        <circle cx="40" cy="12" r="5" />
        <path d="M40 18 L40 56" />
      </>
    ),
  },
  {
    value: 'stooped',
    label: 'Forward',
    svgPath: (
      <>
        <circle cx="46" cy="14" r="5" />
        <path d="M44 20 Q36 34 40 56" />
      </>
    ),
  },
];

const SEAT_OPTIONS: SilhouetteOption<SmartFitInput['seatShape']>[] = [
  {
    value: 'flat',
    label: 'Flat',
    svgPath: <path d="M36 10 L36 54 M48 10 L48 54" />,
  },
  {
    value: 'average',
    label: 'Average',
    svgPath: <path d="M36 10 Q30 32 36 42 L36 54 M48 10 L48 54" />,
  },
  {
    value: 'prominent',
    label: 'Full',
    svgPath: <path d="M36 10 Q23 32 36 44 L36 54 M48 10 L48 54" />,
  },
];

export const SmartFitWizard: React.FC = () => {
  const navigate = useNavigate();
  const { saveUserFitProfile } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [input, setInput] = useState<SmartFitInput>(DEFAULT_SMARTFIT_INPUT);
  const [saving, setSaving] = useState(false);

  const computed = useMemo(() => computeSmartFit(input), [input]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await saveUserFitProfile({
        id: `fit-${Date.now()}`,
        input,
        computed,
        createdAt: new Date().toISOString(),
      });
      navigate('/account?tab=profiles');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="smartfit-layout">
      <div className="smartfit-card">
        <div className="smartfit-steps">
          <button
            type="button"
            className={`smartfit-step-tab ${step === 1 ? 'smartfit-step-tab--active' : ''}`}
            onClick={() => setStep(1)}
          >
            1. Biometrics
          </button>
          <button
            type="button"
            className={`smartfit-step-tab ${step === 2 ? 'smartfit-step-tab--active' : ''}`}
            onClick={() => setStep(2)}
          >
            2. Posture & Shape
          </button>
          <button
            type="button"
            className={`smartfit-step-tab ${step === 3 ? 'smartfit-step-tab--active' : ''}`}
            onClick={() => setStep(3)}
          >
            3. Fit Preference
          </button>
        </div>

        {step === 1 && (
          <>
            <div className="field">
              <label className="field__label" htmlFor="fit-profile-name">
                Profile Name
              </label>
              <input
                id="fit-profile-name"
                type="text"
                className="field__input"
                value={input.profileName}
                onChange={(e) =>
                  setInput((prev) => ({ ...prev, profileName: e.target.value }))
                }
              />
            </div>

            <div className="smartfit-sliders">
              <div className="field">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label className="field__label" htmlFor="sf-height">
                    Height
                  </label>
                  <span className="smartfit-slider-val">{input.heightCm} cm</span>
                </div>
                <input
                  id="sf-height"
                  type="range"
                  className="smartfit-range"
                  min={155}
                  max={210}
                  value={input.heightCm}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      heightCm: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="field">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label className="field__label" htmlFor="sf-weight">
                    Weight
                  </label>
                  <span className="smartfit-slider-val">{input.weightKg} kg</span>
                </div>
                <input
                  id="sf-weight"
                  type="range"
                  className="smartfit-range"
                  min={50}
                  max={140}
                  value={input.weightKg}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      weightKg: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="field">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label className="field__label" htmlFor="sf-age">
                    Age
                  </label>
                  <span className="smartfit-slider-val">{input.age} yrs</span>
                </div>
                <input
                  id="sf-age"
                  type="range"
                  className="smartfit-range"
                  min={18}
                  max={85}
                  value={input.age}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      age: Number(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="field">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <label className="field__label" htmlFor="sf-shoe">
                    Shoe Size (EU Frame Proxy)
                  </label>
                  <span className="smartfit-slider-val">EU {input.shoeSizeEu}</span>
                </div>
                <input
                  id="sf-shoe"
                  type="range"
                  className="smartfit-range"
                  min={38}
                  max={48}
                  value={input.shoeSizeEu}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      shoeSizeEu: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setStep(2)}
              >
                Continue to Posture
                <ArrowRight size={14} strokeWidth={1.25} />
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <BodySilhouetteSelector
              title="Shoulder Slope"
              options={SHOULDER_OPTIONS}
              value={input.shoulderSlope}
              onChange={(shoulderSlope) =>
                setInput((prev) => ({ ...prev, shoulderSlope }))
              }
            />
            <BodySilhouetteSelector
              title="Chest Profile"
              options={CHEST_OPTIONS}
              value={input.chestShape}
              onChange={(chestShape) =>
                setInput((prev) => ({ ...prev, chestShape }))
              }
            />
            <BodySilhouetteSelector
              title="Midsection / Belly"
              options={BELLY_OPTIONS}
              value={input.bellyShape}
              onChange={(bellyShape) =>
                setInput((prev) => ({ ...prev, bellyShape }))
              }
            />
            <BodySilhouetteSelector
              title="Spinal Posture"
              options={POSTURE_OPTIONS}
              value={input.posture}
              onChange={(posture) => setInput((prev) => ({ ...prev, posture }))}
            />
            <BodySilhouetteSelector
              title="Seat Profile"
              options={SEAT_OPTIONS}
              value={input.seatShape}
              onChange={(seatShape) =>
                setInput((prev) => ({ ...prev, seatShape }))
              }
            />

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setStep(1)}
              >
                Back
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => setStep(3)}
              >
                Continue to Fit Preference
                <ArrowRight size={14} strokeWidth={1.25} />
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <span className="micro-label">Tailoring Ease Preference</span>
              <div className="silhouette-grid" style={{ marginTop: '0.75rem' }}>
                {(
                  [
                    {
                      value: 'slim',
                      label: 'Slim Fit',
                      desc: 'Close architectural drape (-1.5 cm ease · 17.5 cm hem)',
                    },
                    {
                      value: 'tailored',
                      label: 'Tailored Fit',
                      desc: 'Signature Nordic balance (0 cm ease · 19.0 cm hem)',
                    },
                    {
                      value: 'relaxed',
                      label: 'Relaxed Fit',
                      desc: 'Generous drape & comfort (+2.5 cm ease · 20.5 cm hem)',
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`silhouette-card ${
                      input.fitPreference === opt.value
                        ? 'silhouette-card--active'
                        : ''
                    }`}
                    onClick={() =>
                      setInput((prev) => ({ ...prev, fitPreference: opt.value }))
                    }
                  >
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
                      {opt.label}
                    </strong>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {opt.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setStep(2)}
              >
                Back
              </button>
              <button
                type="button"
                className="btn btn--primary"
                disabled={saving}
                onClick={() => void handleSaveProfile()}
              >
                <Save size={14} strokeWidth={1.25} />
                {saving ? 'Saving Profile...' : 'Save SmartFit™ Profile'}
              </button>
            </div>
          </>
        )}
      </div>

      <MeasurementSheet
        profileName={input.profileName}
        measurements={computed}
        actionSlot={
          <button
            type="button"
            className="btn btn--primary btn--full"
            disabled={saving}
            onClick={() => void handleSaveProfile()}
          >
            <Save size={14} strokeWidth={1.25} />
            Save Profile to Account
          </button>
        }
      />
    </div>
  );
};
