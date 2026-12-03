import React from 'react';
import { SmartFitWizard } from '../components/smartfit/SmartFitWizard';

export const SmartFitPage: React.FC = () => {
  return (
    <main className="page-main smartfit-page">
      <div className="container">
        <span className="micro-label">Anthropometric Pattern Engine</span>
        <h1
          className="display-title"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.25rem)', marginTop: '0.5rem' }}
        >
          SmartFit™ Measurement Studio
        </h1>
        <p
          style={{
            color: 'var(--text-secondary)',
            maxWidth: '640px',
            marginTop: '0.75rem',
          }}
        >
          Enter your core biometrics and posture profile to compute 12
          made-to-measure pattern dimensions rounded to 0.5 cm. Save your
          profile to attach directly to any suit or shirt order.
        </p>

        <SmartFitWizard />
      </div>
    </main>
  );
};
