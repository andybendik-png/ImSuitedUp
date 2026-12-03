import React from 'react';
import { APPOINTMENT_SERVICES } from '../../data/showrooms';
import { getDurationMinutes } from '../../services/availability';
import type { AppointmentType } from '../../types/booking';

interface ServiceStepProps {
  appointmentType: AppointmentType;
  partySize: 1 | 2 | 3;
  onSelectType: (type: AppointmentType) => void;
  onSelectPartySize: (size: 1 | 2 | 3) => void;
}

export const ServiceStep: React.FC<ServiceStepProps> = ({
  appointmentType,
  partySize,
  onSelectType,
  onSelectPartySize,
}) => {
  const activeService = APPOINTMENT_SERVICES.find(
    (s) => s.type === appointmentType
  );

  return (
    <>
      <div>
        <span className="micro-label">Appointment Type</span>
        <div className="booking-cards-grid" style={{ marginTop: '0.75rem' }}>
          {APPOINTMENT_SERVICES.map((svc) => (
            <button
              key={svc.type}
              type="button"
              className={`booking-card ${
                appointmentType === svc.type ? 'booking-card--selected' : ''
              }`}
              onClick={() => {
                onSelectType(svc.type);
                if (!svc.supportsPartySize) {
                  onSelectPartySize(1);
                }
              }}
            >
              <span className="micro-label">
                {svc.supportsPartySize ? '60–180 min' : `${svc.baseDurationMinutes} min`}
              </span>
              <span className="booking-card__title">{svc.title}</span>
              <span className="booking-card__sub">{svc.description}</span>
            </button>
          ))}
        </div>
      </div>

      {activeService?.supportsPartySize && (
        <div>
          <span className="micro-label">
            Party Size (60 min per person · Wedding & Group Bookings)
          </span>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '0.75rem',
              marginTop: '0.75rem',
            }}
          >
            {([1, 2, 3] as const).map((size) => (
              <button
                key={size}
                type="button"
                className={`booking-card ${
                  partySize === size ? 'booking-card--selected' : ''
                }`}
                onClick={() => onSelectPartySize(size)}
              >
                <span className="booking-card__title">
                  {size} {size === 1 ? 'Person' : 'People'}
                </span>
                <span className="booking-card__sub">
                  {getDurationMinutes(appointmentType, size)} minutes reserved
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};
