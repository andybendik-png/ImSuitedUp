import { getShowroomById } from '../data/showrooms';
import type { AppointmentType, Booking, ShowroomId } from '../types/booking';

export function getDurationMinutes(
  appointmentType: AppointmentType,
  partySize: 1 | 2 | 3
): number {
  if (appointmentType === 'design-measurement') {
    return 60 * partySize;
  }
  return 30;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function buildBlockedSlots(startSlot: string, durationMinutes: number): string[] {
  const count = Math.ceil(durationMinutes / 30);
  const startMin = timeToMinutes(startSlot);
  const slots: string[] = [];
  for (let i = 0; i < count; i += 1) {
    slots.push(minutesToTime(startMin + i * 30));
  }
  return slots;
}

export function getDayOfWeekFromIso(dateIso: string): number {
  const [year, month, day] = dateIso.split('-').map(Number);
  return new Date(year, month - 1, day).getDay();
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getUpcomingDates(count = 14): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push(formatIsoDate(d));
  }
  return dates;
}

export interface SlotAvailability {
  slot: string;
  available: boolean;
  availableClothierIds: string[];
}

export function getAvailableSlotsForDate(params: {
  showroomId: ShowroomId;
  clothierId: string | 'any';
  dateIso: string;
  durationMinutes: number;
  existingBookings: Booking[];
}): SlotAvailability[] {
  const { showroomId, clothierId, dateIso, durationMinutes, existingBookings } = params;
  const showroom = getShowroomById(showroomId);
  const dayOfWeek = getDayOfWeekFromIso(dateIso);
  const dayHours = showroom.schedule[dayOfWeek];

  if (!dayHours) {
    return [];
  }

  const openMin = timeToMinutes(dayHours.open);
  const closeMin = timeToMinutes(dayHours.close);

  const candidateClothiers =
    clothierId === 'any'
      ? showroom.clothiers
      : showroom.clothiers.filter((c) => c.id === clothierId);

  const activeBookings = existingBookings.filter(
    (b) =>
      b.status !== 'cancelled' &&
      b.showroomId === showroomId &&
      b.dateIso === dateIso
  );

  // Build map of busy slots per clothier
  const busyByClothier = new Map<string, Set<string>>();
  for (const c of showroom.clothiers) {
    busyByClothier.set(c.id, new Set<string>());
  }
  for (const booking of activeBookings) {
    const set = busyByClothier.get(booking.clothierId);
    if (set) {
      for (const s of booking.blockedSlots) {
        set.add(s);
      }
    }
  }

  const results: SlotAvailability[] = [];
  for (let min = openMin; min + 30 <= closeMin; min += 30) {
    const slot = minutesToTime(min);
    const endsAtOrBeforeClose = min + durationMinutes <= closeMin;
    if (!endsAtOrBeforeClose) {
      continue;
    }

    const requiredSlots = buildBlockedSlots(slot, durationMinutes);
    const availableClothierIds: string[] = [];

    for (const c of candidateClothiers) {
      const busy = busyByClothier.get(c.id) ?? new Set<string>();
      const hasConflict = requiredSlots.some((req) => busy.has(req));
      if (!hasConflict) {
        availableClothierIds.push(c.id);
      }
    }

    results.push({
      slot,
      available: availableClothierIds.length > 0,
      availableClothierIds,
    });
  }

  return results;
}

/**
 * Generates 5 realistic pre-existing mock bookings across the next 7 days
 * so users visibly see booked vs open slots in the showroom calendar.
 */
export function generateSeedBookings(): Booking[] {
  const today = new Date();
  const addDays = (offset: number): string => {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    // Skip Sundays
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return formatIsoDate(d);
  };

  return [
    {
      id: 'seed-bk-1',
      showroomId: 'cph',
      clothierId: 'cph-mads',
      appointmentType: 'design-measurement',
      partySize: 2,
      durationMinutes: 120,
      dateIso: addDays(1),
      startSlot: '10:30',
      blockedSlots: ['10:30', '11:00', '11:30', '12:00'],
      customerName: 'Søren K.',
      customerEmail: 'private@ateliernord.com',
      customerPhone: '+45 20 00 00 01',
      notes: 'Wedding party measurement',
      linkedDesignIds: [],
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-bk-2',
      showroomId: 'cph',
      clothierId: 'cph-freja',
      appointmentType: 'design-measurement',
      partySize: 1,
      durationMinutes: 60,
      dateIso: addDays(1),
      startSlot: '11:00',
      blockedSlots: ['11:00', '11:30'],
      customerName: 'Mikkel H.',
      customerEmail: 'private@ateliernord.com',
      customerPhone: '+45 20 00 00 02',
      notes: 'TwistAir travel suit',
      linkedDesignIds: [],
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-bk-3',
      showroomId: 'cph',
      clothierId: 'cph-kasper',
      appointmentType: 'design-measurement',
      partySize: 1,
      durationMinutes: 60,
      dateIso: addDays(1),
      startSlot: '11:00',
      blockedSlots: ['11:00', '11:30'],
      customerName: 'Anders B.',
      customerEmail: 'private@ateliernord.com',
      customerPhone: '+45 20 00 00 03',
      notes: '3D scan fitting',
      linkedDesignIds: [],
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-bk-4',
      showroomId: 'aarhus',
      clothierId: 'aarhus-emil',
      appointmentType: 'design-measurement',
      partySize: 1,
      durationMinutes: 60,
      dateIso: addDays(2),
      startSlot: '13:00',
      blockedSlots: ['13:00', '13:30'],
      customerName: 'Jonas R.',
      customerEmail: 'private@ateliernord.com',
      customerPhone: '+45 20 00 00 04',
      notes: 'Flannel 3-piece',
      linkedDesignIds: [],
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-bk-5',
      showroomId: 'oslo',
      clothierId: 'oslo-henrik',
      appointmentType: 'design-measurement',
      partySize: 2,
      durationMinutes: 120,
      dateIso: addDays(2),
      startSlot: '11:00',
      blockedSlots: ['11:00', '11:30', '12:00', '12:30'],
      customerName: 'Lars M.',
      customerEmail: 'private@ateliernord.com',
      customerPhone: '+47 90 00 00 05',
      notes: 'Black tie tuxedo',
      linkedDesignIds: [],
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-bk-6',
      showroomId: 'stockholm',
      clothierId: 'sthlm-viktor',
      appointmentType: 'style-consultation',
      partySize: 1,
      durationMinutes: 30,
      dateIso: addDays(3),
      startSlot: '14:00',
      blockedSlots: ['14:00'],
      customerName: 'Erik S.',
      customerEmail: 'private@ateliernord.com',
      customerPhone: '+46 70 00 00 06',
      notes: 'Spring linen fabrics',
      linkedDesignIds: [],
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    },
  ];
}

/**
 * Generates and downloads an RFC 5545 .ics calendar invite for a confirmed booking.
 */
export function downloadBookingIcs(booking: Booking): void {
  const showroom = getShowroomById(booking.showroomId);
  const clothier = showroom.clothiers.find((c) => c.id === booking.clothierId);
  const [y, m, d] = booking.dateIso.split('-');
  const startMin = timeToMinutes(booking.startSlot);
  const endMin = startMin + booking.durationMinutes;

  const formatIcsTime = (totalMin: number): string => {
    const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
    const mm = String(totalMin % 60).padStart(2, '0');
    return `${y}${m}${d}T${hh}${mm}00`;
  };

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Atelier Nord//Bespoke Tailoring//EN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@ateliernord.com`,
    `DTSTART:${formatIcsTime(startMin)}`,
    `DTEND:${formatIcsTime(endMin)}`,
    `SUMMARY:Atelier Nord — ${showroom.city} Showroom Appointment`,
    `LOCATION:${showroom.address}, ${showroom.postalCode}, ${showroom.country}`,
    `DESCRIPTION:Clothier: ${clothier?.name ?? 'Assigned Specialist'}\\nParty Size: ${booking.partySize}\\nNotes: ${booking.notes || 'None'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `atelier-nord-${booking.dateIso}-${booking.startSlot.replace(':', '')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
