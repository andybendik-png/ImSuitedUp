import React, { useMemo } from 'react';
import { getShowroomById } from '../../data/showrooms';
import {
  getAvailableSlotsForDate,
  getDayOfWeekFromIso,
  getUpcomingDates,
} from '../../services/availability';
import type { Booking, ShowroomId } from '../../types/booking';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface CalendarSlotStepProps {
  showroomId: ShowroomId;
  clothierId: string | 'any';
  durationMinutes: number;
  selectedDate: string;
  selectedSlot: string;
  existingBookings: Booking[];
  onSelectDate: (dateIso: string) => void;
  onSelectSlot: (slot: string, assignedClothierId: string) => void;
}

export const CalendarSlotStep: React.FC<CalendarSlotStepProps> = ({
  showroomId,
  clothierId,
  durationMinutes,
  selectedDate,
  selectedSlot,
  existingBookings,
  onSelectDate,
  onSelectSlot,
}) => {
  const showroom = getShowroomById(showroomId);
  const dates = useMemo(() => getUpcomingDates(14), []);

  const slots = useMemo(
    () =>
      getAvailableSlotsForDate({
        showroomId,
        clothierId,
        dateIso: selectedDate,
        durationMinutes,
        existingBookings,
      }),
    [showroomId, clothierId, selectedDate, durationMinutes, existingBookings]
  );

  return (
    <>
      <div>
        <span className="micro-label">Select Date (Next 14 Days)</span>
        <div className="date-ribbon" style={{ marginTop: '0.75rem' }}>
          {dates.map((iso) => {
            const dow = getDayOfWeekFromIso(iso);
            const isClosed = showroom.schedule[dow] === null;
            const dayNum = iso.split('-')[2];
            const monthNum = iso.split('-')[1];
            return (
              <button
                key={iso}
                type="button"
                disabled={isClosed}
                className={`date-chip ${
                  selectedDate === iso ? 'date-chip--selected' : ''
                } ${isClosed ? 'date-chip--closed' : ''}`}
                onClick={() => onSelectDate(iso)}
              >
                <span style={{ fontSize: '10px', textTransform: 'uppercase' }}>
                  {WEEKDAYS[dow]}
                </span>
                <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
                  {dayNum}/{monthNum}
                </strong>
                {isClosed && <span style={{ fontSize: '9px' }}>Closed</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="micro-label">
            Available Start Times ({durationMinutes} min consecutive block)
          </span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Strikethrough = fully booked
          </span>
        </div>

        {slots.length === 0 ? (
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Showroom is closed on this date. Please choose another day.
          </p>
        ) : (
          <div className="slots-grid" style={{ marginTop: '0.75rem' }}>
            {slots.map((s) => (
              <button
                key={s.slot}
                type="button"
                disabled={!s.available}
                className={`slot-btn ${
                  selectedSlot === s.slot ? 'slot-btn--selected' : ''
                } ${!s.available ? 'slot-btn--booked' : ''}`}
                onClick={() => {
                  if (s.available && s.availableClothierIds[0]) {
                    onSelectSlot(s.slot, s.availableClothierIds[0]);
                  }
                }}
              >
                {s.slot}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
