export type ShowroomId = 'cph' | 'aarhus' | 'oslo' | 'stockholm';

export type AppointmentType =
  | 'design-measurement'
  | 'style-consultation'
  | 'shirts-only'
  | 'fitting-pickup';

export interface Clothier {
  id: string;
  name: string;
  title: string;
  specialty: string;
  initials: string;
}

export interface DayHours {
  open: string;  // "HH:mm"
  close: string; // "HH:mm"
}

export interface Showroom {
  id: ShowroomId;
  city: string;
  country: string;
  address: string;
  postalCode: string;
  phone: string;
  email: string;
  hoursLabel: string;
  /** 0 = Sun, 1 = Mon, ..., 6 = Sat; null = closed */
  schedule: Record<number, DayHours | null>;
  clothiers: Clothier[];
}

export interface Booking {
  id: string;
  showroomId: ShowroomId;
  clothierId: string;
  appointmentType: AppointmentType;
  partySize: 1 | 2 | 3;
  durationMinutes: number;
  dateIso: string;
  startSlot: string;
  blockedSlots: string[];
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string;
  linkedDesignIds: string[];
  status: 'confirmed' | 'cancelled' | 'completed';
  userId?: string;
  createdAt: string;
}
