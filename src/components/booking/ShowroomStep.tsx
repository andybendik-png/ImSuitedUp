import React from 'react';
import { MapPin, Clock } from 'lucide-react';
import { getShowroomById, SHOWROOMS } from '../../data/showrooms';
import { assetUrl } from '../../utils/assets';
import type { ShowroomId } from '../../types/booking';

const SHOWROOM_IMAGES: Record<ShowroomId, string> = {
  cph: 'images/editorial/showroom-cph.jpg',
  aarhus: 'images/editorial/showroom-aarhus.jpg',
  oslo: 'images/editorial/showroom-oslo.jpg',
  stockholm: 'images/editorial/showroom-stockholm.jpg',
};

interface ShowroomStepProps {
  showroomId: ShowroomId;
  clothierId: string | 'any';
  onSelectShowroom: (id: ShowroomId) => void;
  onSelectClothier: (id: string | 'any') => void;
}

export const ShowroomStep: React.FC<ShowroomStepProps> = ({
  showroomId,
  clothierId,
  onSelectShowroom,
  onSelectClothier,
}) => {
  const activeShowroom = getShowroomById(showroomId);

  return (
    <>
      <div>
        <span className="micro-label">Select Showroom</span>
        <div className="booking-cards-grid" style={{ marginTop: '0.75rem' }}>
          {SHOWROOMS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`booking-card booking-card--photo ${
                showroomId === s.id ? 'booking-card--selected' : ''
              }`}
              onClick={() => {
                onSelectShowroom(s.id);
                onSelectClothier('any');
              }}
            >
              <div className="booking-card__media">
                <img
                  src={assetUrl(SHOWROOM_IMAGES[s.id])}
                  alt={`${s.city} Showroom`}
                  className="booking-card__img"
                  loading="lazy"
                />
              </div>
              <div className="booking-card__body">
                <span className="micro-label">{s.country}</span>
                <span className="booking-card__title">{s.city}</span>
                <span className="booking-card__sub" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={12} strokeWidth={1.25} />
                  {s.address}, {s.postalCode}
                </span>
                <span className="booking-card__sub" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} strokeWidth={1.25} />
                  {s.hoursLabel}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="micro-label">Choose Your Clothier (Optional)</span>
        <div className="booking-cards-grid" style={{ marginTop: '0.75rem' }}>
          <button
            type="button"
            className={`booking-card ${
              clothierId === 'any' ? 'booking-card--selected' : ''
            }`}
            onClick={() => onSelectClothier('any')}
          >
            <span className="booking-card__title">First Available Clothier</span>
            <span className="booking-card__sub">
              Maximizes available time slots across all {activeShowroom.city} specialists
            </span>
          </button>

          {activeShowroom.clothiers.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`booking-card ${
                clothierId === c.id ? 'booking-card--selected' : ''
              }`}
              onClick={() => onSelectClothier(c.id)}
            >
              <span className="micro-label">{c.title}</span>
              <span className="booking-card__title">{c.name}</span>
              <span className="booking-card__sub">{c.specialty}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
};
