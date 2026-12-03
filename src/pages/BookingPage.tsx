import React from 'react';
import { BookingWizard } from '../components/booking/BookingWizard';

export const BookingPage: React.FC = () => {
  return (
    <main className="page-main booking-page">
      <div className="container">
        <span className="micro-label">Private Showroom Consultations</span>
        <h1
          className="display-title"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.25rem)', marginTop: '0.5rem' }}
        >
          Book Your Tailoring Session
        </h1>
        <p
          style={{
            color: 'var(--text-secondary)',
            maxWidth: '640px',
            marginTop: '0.75rem',
          }}
        >
          Reserve a private one-on-one or group appointment with our clothiers
          in Copenhagen, Aarhus, Oslo, or Stockholm. All consecutive time slots
          are locked atomically upon confirmation.
        </p>

        <BookingWizard />
      </div>
    </main>
  );
};
