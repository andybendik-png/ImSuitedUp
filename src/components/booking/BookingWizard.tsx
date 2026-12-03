import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { APPOINTMENT_SERVICES, getShowroomById } from '../../data/showrooms';
import {
  downloadBookingIcs,
  getDayOfWeekFromIso,
  getDurationMinutes,
  getUpcomingDates,
} from '../../services/availability';
import type { AppointmentType, Booking, ShowroomId } from '../../types/booking';
import { ShowroomStep } from './ShowroomStep';
import { ServiceStep } from './ServiceStep';
import { CalendarSlotStep } from './CalendarSlotStep';
import { GuestDetailsStep } from './GuestDetailsStep';
import './Booking.css';

function getFirstOpenDate(showroomId: ShowroomId): string {
  const showroom = getShowroomById(showroomId);
  const dates = getUpcomingDates(14);
  return (
    dates.find((iso) => showroom.schedule[getDayOfWeekFromIso(iso)] !== null) ??
    dates[0]
  );
}

export const BookingWizard: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { bookings, savedDesigns, createShowroomBooking } = useApp();

  const initialShowroom = (searchParams.get('showroom') as ShowroomId | null) ?? 'cph';
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [showroomId, setShowroomId] = useState<ShowroomId>(initialShowroom);
  const [clothierId, setClothierId] = useState<string | 'any'>('any');
  const [appointmentType, setAppointmentType] =
    useState<AppointmentType>('design-measurement');
  const [partySize, setPartySize] = useState<1 | 2 | 3>(1);
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    getFirstOpenDate(initialShowroom)
  );
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [resolvedClothierId, setResolvedClothierId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [linkedDesignIds, setLinkedDesignIds] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  const showroom = getShowroomById(showroomId);
  const durationMinutes = getDurationMinutes(appointmentType, partySize);
  const serviceMeta = APPOINTMENT_SERVICES.find(
    (s) => s.type === appointmentType
  );

  const assignedClothier = useMemo(() => {
    const id = clothierId === 'any' ? resolvedClothierId : clothierId;
    return showroom.clothiers.find((c) => c.id === id);
  }, [showroom, clothierId, resolvedClothierId]);

  const handleConfirm = async () => {
    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setErrorMsg('Please complete your name, email, and mobile phone.');
      return;
    }
    if (!selectedSlot || !resolvedClothierId) {
      setErrorMsg('Please select an available time slot first.');
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const booking = await createShowroomBooking({
        showroomId,
        clothierId: resolvedClothierId,
        appointmentType,
        partySize,
        durationMinutes,
        dateIso: selectedDate,
        startSlot: selectedSlot,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        notes: notes.trim(),
        linkedDesignIds,
      });
      setConfirmed(booking);
    } catch (err) {
      if (err instanceof Error && err.message === 'SLOT_CONFLICT') {
        setErrorMsg(
          'That slot was just reserved. Please select another available time.'
        );
        setStep(3);
        setSelectedSlot('');
      } else {
        setErrorMsg('Unable to complete booking. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    const confirmedShowroom = getShowroomById(confirmed.showroomId);
    const clothier = confirmedShowroom.clothiers.find(
      (c) => c.id === confirmed.clothierId
    );
    return (
      <div className="booking-confirmation">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <CalendarCheck size={28} strokeWidth={1.25} color="var(--status-success)" />
          <div>
            <span className="micro-label" style={{ color: 'var(--status-success)' }}>
              Appointment Confirmed
            </span>
            <h2 className="display-title" style={{ fontSize: '2rem' }}>
              We look forward to welcoming you, {confirmed.customerName}
            </h2>
          </div>
        </div>

        <table className="spec-table">
          <tbody>
            <tr>
              <th>Showroom</th>
              <td>
                {confirmedShowroom.city} · {confirmedShowroom.address}
              </td>
            </tr>
            <tr>
              <th>Clothier</th>
              <td>{clothier?.name ?? 'Assigned Specialist'}</td>
            </tr>
            <tr>
              <th>Date & Time</th>
              <td>
                {confirmed.dateIso} at {confirmed.startSlot} ({confirmed.durationMinutes} min)
              </td>
            </tr>
            <tr>
              <th>Service</th>
              <td>
                {serviceMeta?.title} · Party of {confirmed.partySize}
              </td>
            </tr>
            <tr>
              <th>Reserved Slots</th>
              <td>{confirmed.blockedSlots.join(', ')}</td>
            </tr>
          </tbody>
        </table>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => downloadBookingIcs(confirmed)}
          >
            <Download size={14} strokeWidth={1.25} />
            Download Calendar Invite (.ics)
          </button>
          <Link to="/account?tab=bookings" className="btn btn--outline">
            Manage in Account Portal
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-wizard">
      <div className="booking-panel">
        <div className="booking-progress">
          {[
            { num: 1, label: '1. Showroom' },
            { num: 2, label: '2. Service' },
            { num: 3, label: '3. Date & Time' },
            { num: 4, label: '4. Details' },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              className={`booking-progress__step ${
                step === item.num ? 'booking-progress__step--active' : ''
              } ${step > item.num ? 'booking-progress__step--done' : ''}`}
              onClick={() => {
                if (item.num <= step) setStep(item.num as 1 | 2 | 3 | 4);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {step === 1 && (
          <ShowroomStep
            showroomId={showroomId}
            clothierId={clothierId}
            onSelectShowroom={(id) => {
              setShowroomId(id);
              setSelectedDate(getFirstOpenDate(id));
              setSelectedSlot('');
            }}
            onSelectClothier={(cid) => {
              setClothierId(cid);
              setSelectedSlot('');
            }}
          />
        )}

        {step === 2 && (
          <ServiceStep
            appointmentType={appointmentType}
            partySize={partySize}
            onSelectType={(t) => {
              setAppointmentType(t);
              setSelectedSlot('');
            }}
            onSelectPartySize={(s) => {
              setPartySize(s);
              setSelectedSlot('');
            }}
          />
        )}

        {step === 3 && (
          <CalendarSlotStep
            showroomId={showroomId}
            clothierId={clothierId}
            durationMinutes={durationMinutes}
            selectedDate={selectedDate}
            selectedSlot={selectedSlot}
            existingBookings={bookings}
            onSelectDate={(d) => {
              setSelectedDate(d);
              setSelectedSlot('');
            }}
            onSelectSlot={(slot, assignedCid) => {
              setSelectedSlot(slot);
              setResolvedClothierId(assignedCid);
            }}
          />
        )}

        {step === 4 && (
          <GuestDetailsStep
            customerName={customerName}
            customerEmail={customerEmail}
            customerPhone={customerPhone}
            notes={notes}
            savedDesigns={savedDesigns}
            linkedDesignIds={linkedDesignIds}
            onChangeField={(field, val) => {
              if (field === 'customerName') setCustomerName(val);
              if (field === 'customerEmail') setCustomerEmail(val);
              if (field === 'customerPhone') setCustomerPhone(val);
              if (field === 'notes') setNotes(val);
            }}
            onToggleDesign={(id) =>
              setLinkedDesignIds((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
              )
            }
          />
        )}

        {errorMsg && <div className="badge badge--error">{errorMsg}</div>}

        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem' }}>
          {step > 1 ? (
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
            >
              Back
            </button>
          ) : (
            <span />
          )}

          {step < 4 ? (
            <button
              type="button"
              className="btn btn--primary"
              disabled={step === 3 && !selectedSlot}
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
            >
              Continue
              <ArrowRight size={14} strokeWidth={1.25} />
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--primary"
              disabled={submitting}
              onClick={() => void handleConfirm()}
            >
              {submitting ? 'Reserving Slots...' : 'Confirm Appointment'}
            </button>
          )}
        </div>
      </div>

      <aside className="booking-summary">
        <span className="micro-label">Appointment Summary</span>
        <h3 className="display-title" style={{ fontSize: '1.5rem' }}>
          {showroom.city} Showroom
        </h3>
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
          {showroom.address}, {showroom.postalCode}
        </p>
        <hr className="divider" />
        <table className="spec-table">
          <tbody>
            <tr>
              <th>Service</th>
              <td>{serviceMeta?.title}</td>
            </tr>
            <tr>
              <th>Duration</th>
              <td>{durationMinutes} min</td>
            </tr>
            <tr>
              <th>Party Size</th>
              <td>{partySize}</td>
            </tr>
            <tr>
              <th>Clothier</th>
              <td>
                {assignedClothier?.name ??
                  (clothierId === 'any' ? 'First Available' : 'Selected')}
              </td>
            </tr>
            <tr>
              <th>Date</th>
              <td>{selectedDate}</td>
            </tr>
            <tr>
              <th>Start Time</th>
              <td>{selectedSlot || 'Not selected'}</td>
            </tr>
          </tbody>
        </table>
      </aside>
    </div>
  );
};
