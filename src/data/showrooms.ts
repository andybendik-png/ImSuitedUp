import type { AppointmentType, Showroom, ShowroomId } from '../types/booking';

export const SHOWROOMS: Showroom[] = [
  {
    id: 'cph',
    city: 'Copenhagen',
    country: 'Denmark',
    address: 'Bredgade 45',
    postalCode: '1260 København K',
    phone: '+45 33 14 45 20',
    email: 'cph@ateliernord.com',
    hoursLabel: 'Mon–Fri 10:00–18:00 · Sat 10:00–16:00',
    schedule: {
      0: null,
      1: { open: '10:00', close: '18:00' },
      2: { open: '10:00', close: '18:00' },
      3: { open: '10:00', close: '18:00' },
      4: { open: '10:00', close: '18:00' },
      5: { open: '10:00', close: '18:00' },
      6: { open: '10:00', close: '16:00' },
    },
    clothiers: [
      {
        id: 'cph-mads',
        name: 'Mads Lindholm',
        title: 'Head Clothier',
        specialty: 'Full-Canvas & Formalwear',
        initials: 'ML',
      },
      {
        id: 'cph-freja',
        name: 'Freja Nørgaard',
        title: 'Senior Tailor',
        specialty: 'Wedding & Group Styling',
        initials: 'FN',
      },
      {
        id: 'cph-kasper',
        name: 'Kasper Vestergaard',
        title: 'Master Fitter',
        specialty: '3D Body Scan & Posture Balance',
        initials: 'KV',
      },
    ],
  },
  {
    id: 'aarhus',
    city: 'Aarhus',
    country: 'Denmark',
    address: 'Søndergade 22',
    postalCode: '8000 Aarhus C',
    phone: '+45 86 12 22 40',
    email: 'aarhus@ateliernord.com',
    hoursLabel: 'Tue–Fri 10:00–18:00 · Sat 10:00–15:00',
    schedule: {
      0: null,
      1: null,
      2: { open: '10:00', close: '18:00' },
      3: { open: '10:00', close: '18:00' },
      4: { open: '10:00', close: '18:00' },
      5: { open: '10:00', close: '18:00' },
      6: { open: '10:00', close: '15:00' },
    },
    clothiers: [
      {
        id: 'aarhus-emil',
        name: 'Emil Dalgaard',
        title: 'Lead Clothier',
        specialty: 'Business & Travel Tailoring',
        initials: 'ED',
      },
      {
        id: 'aarhus-sofie',
        name: 'Sofie Holm',
        title: 'Style Advisor',
        specialty: 'Shirting & Seasonal Wardrobes',
        initials: 'SH',
      },
    ],
  },
  {
    id: 'oslo',
    city: 'Oslo',
    country: 'Norway',
    address: 'Prinsens gate 18',
    postalCode: '0152 Oslo',
    phone: '+47 22 41 18 90',
    email: 'oslo@ateliernord.com',
    hoursLabel: 'Mon–Sat 10:00–17:00',
    schedule: {
      0: null,
      1: { open: '10:00', close: '17:00' },
      2: { open: '10:00', close: '17:00' },
      3: { open: '10:00', close: '17:00' },
      4: { open: '10:00', close: '17:00' },
      5: { open: '10:00', close: '17:00' },
      6: { open: '10:00', close: '17:00' },
    },
    clothiers: [
      {
        id: 'oslo-henrik',
        name: 'Henrik Solberg',
        title: 'Showroom Director',
        specialty: 'Winter Flannel & Overcoats',
        initials: 'HS',
      },
      {
        id: 'oslo-ingrid',
        name: 'Ingrid Bakke',
        title: 'Senior Clothier',
        specialty: 'Black Tie & Ceremonial',
        initials: 'IB',
      },
    ],
  },
  {
    id: 'stockholm',
    city: 'Stockholm',
    country: 'Sweden',
    address: 'Biblioteksgatan 11',
    postalCode: '111 46 Stockholm',
    phone: '+46 8 611 11 30',
    email: 'stockholm@ateliernord.com',
    hoursLabel: 'Mon–Sat 10:00–18:00',
    schedule: {
      0: null,
      1: { open: '10:00', close: '18:00' },
      2: { open: '10:00', close: '18:00' },
      3: { open: '10:00', close: '18:00' },
      4: { open: '10:00', close: '18:00' },
      5: { open: '10:00', close: '18:00' },
      6: { open: '10:00', close: '18:00' },
    },
    clothiers: [
      {
        id: 'sthlm-viktor',
        name: 'Viktor Ekström',
        title: 'Master Clothier',
        specialty: 'Italian Construction & Drape',
        initials: 'VE',
      },
      {
        id: 'sthlm-astrid',
        name: 'Astrid Lindqvist',
        title: 'Senior Stylist',
        specialty: 'Capsule Wardrobes & Linen',
        initials: 'AL',
      },
    ],
  },
];

export interface AppointmentServiceMeta {
  type: AppointmentType;
  title: string;
  description: string;
  baseDurationMinutes: number;
  supportsPartySize: boolean;
}

export const APPOINTMENT_SERVICES: AppointmentServiceMeta[] = [
  {
    type: 'design-measurement',
    title: 'Design & 3D Measurement',
    description:
      'Full fabric selection, 3D body scan, posture fitting, and bespoke garment configuration with a dedicated clothier.',
    baseDurationMinutes: 60,
    supportsPartySize: true,
  },
  {
    type: 'style-consultation',
    title: 'Style & Fabric Consultation',
    description:
      'Explore mill books from Vitale Barberis Canonico, Loro Piana, and Dormeuil over espresso with no obligation.',
    baseDurationMinutes: 30,
    supportsPartySize: false,
  },
  {
    type: 'shirts-only',
    title: 'Made-to-Measure Shirts',
    description:
      'Collar profiling, cuff measurements, and Albini / Thomas Mason shirting selection.',
    baseDurationMinutes: 30,
    supportsPartySize: false,
  },
  {
    type: 'fitting-pickup',
    title: 'Final Fitting & Pickup',
    description:
      'Try on your completed garment with your fitter to verify drape, sleeve pitch, and trouser break.',
    baseDurationMinutes: 30,
    supportsPartySize: false,
  },
];

export function getShowroomById(id: ShowroomId): Showroom {
  return SHOWROOMS.find((s) => s.id === id) ?? SHOWROOMS[0];
}
