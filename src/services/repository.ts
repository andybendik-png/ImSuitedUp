import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  runTransaction,
  setDoc,
  where,
} from 'firebase/firestore';
import { getFirebase } from './firebase';
import { buildBlockedSlots, generateSeedBookings } from './availability';
import type { Booking } from '../types/booking';
import type { FitProfile } from '../types/smartfit';
import type { CartItem, Order, SavedDesign } from '../types/user';

const KEYS = {
  DESIGNS: 'mond_designs_v1',
  PROFILES: 'mond_fit_profiles_v1',
  BOOKINGS: 'mond_bookings_v1',
  ORDERS: 'mond_orders_v1',
  CART: 'mond_cart_v1',
  BOOKINGS_SEEDED: 'mond_bookings_seeded_v1',
} as const;

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

function getActiveUid(): string | null {
  const fb = getFirebase();
  return fb?.auth.currentUser?.uid ?? null;
}

// --- SAVED DESIGNS ---
export async function listSavedDesigns(): Promise<SavedDesign[]> {
  const fb = getFirebase();
  const uid = getActiveUid();
  if (fb && uid) {
    const snap = await getDocs(
      query(collection(fb.db, 'designs'), where('userId', '==', uid))
    );
    return snap.docs.map((d) => d.data() as SavedDesign);
  }
  return readLocal<SavedDesign[]>(KEYS.DESIGNS, []);
}

export async function saveDesign(design: SavedDesign): Promise<SavedDesign> {
  const fb = getFirebase();
  const uid = getActiveUid();
  const record: SavedDesign = {
    ...design,
    userId: uid ?? design.userId,
    updatedAt: new Date().toISOString(),
  };

  if (fb && uid) {
    await setDoc(doc(fb.db, 'designs', record.id), record);
    return record;
  }

  const current = readLocal<SavedDesign[]>(KEYS.DESIGNS, []);
  const idx = current.findIndex((d) => d.id === record.id);
  if (idx >= 0) {
    current[idx] = record;
  } else {
    current.unshift(record);
  }
  writeLocal(KEYS.DESIGNS, current);
  return record;
}

export async function deleteSavedDesign(designId: string): Promise<void> {
  const fb = getFirebase();
  const uid = getActiveUid();
  if (fb && uid) {
    await deleteDoc(doc(fb.db, 'designs', designId));
    return;
  }
  const current = readLocal<SavedDesign[]>(KEYS.DESIGNS, []);
  writeLocal(
    KEYS.DESIGNS,
    current.filter((d) => d.id !== designId)
  );
}

// --- FIT PROFILES ---
export async function listFitProfiles(): Promise<FitProfile[]> {
  const fb = getFirebase();
  const uid = getActiveUid();
  if (fb && uid) {
    const snap = await getDocs(
      query(collection(fb.db, 'fitProfiles'), where('userId', '==', uid))
    );
    return snap.docs.map((d) => d.data() as FitProfile);
  }
  return readLocal<FitProfile[]>(KEYS.PROFILES, []);
}

export async function saveFitProfile(profile: FitProfile): Promise<FitProfile> {
  const fb = getFirebase();
  const uid = getActiveUid();
  const record: FitProfile = { ...profile, userId: uid ?? profile.userId };

  if (fb && uid) {
    await setDoc(doc(fb.db, 'fitProfiles', record.id), record);
    return record;
  }

  const current = readLocal<FitProfile[]>(KEYS.PROFILES, []);
  const idx = current.findIndex((p) => p.id === record.id);
  if (idx >= 0) {
    current[idx] = record;
  } else {
    current.unshift(record);
  }
  writeLocal(KEYS.PROFILES, current);
  return record;
}

export async function deleteFitProfile(profileId: string): Promise<void> {
  const fb = getFirebase();
  const uid = getActiveUid();
  if (fb && uid) {
    await deleteDoc(doc(fb.db, 'fitProfiles', profileId));
    return;
  }
  const current = readLocal<FitProfile[]>(KEYS.PROFILES, []);
  writeLocal(
    KEYS.PROFILES,
    current.filter((p) => p.id !== profileId)
  );
}

// --- BOOKINGS WITH ATOMIC SLOT LOCKING ---
export async function listAllBookings(): Promise<Booking[]> {
  const fb = getFirebase();
  if (fb && getActiveUid()) {
    const snap = await getDocs(collection(fb.db, 'bookings'));
    return snap.docs.map((d) => d.data() as Booking);
  }

  const seeded = localStorage.getItem(KEYS.BOOKINGS_SEEDED);
  if (!seeded) {
    const seeds = generateSeedBookings();
    writeLocal(KEYS.BOOKINGS, seeds);
    localStorage.setItem(KEYS.BOOKINGS_SEEDED, '1');
    return seeds;
  }
  return readLocal<Booking[]>(KEYS.BOOKINGS, []);
}

export async function createBookingAtomic(
  input: Omit<Booking, 'id' | 'blockedSlots' | 'status' | 'createdAt'>
): Promise<Booking> {
  const blockedSlots = buildBlockedSlots(input.startSlot, input.durationMinutes);
  const bookingId = `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const fb = getFirebase();
  const uid = getActiveUid();

  const newBooking: Booking = {
    ...input,
    id: bookingId,
    blockedSlots,
    status: 'confirmed',
    userId: uid ?? input.userId,
    createdAt: new Date().toISOString(),
  };

  if (fb && uid) {
    await runTransaction(fb.db, async (tx) => {
      const lockRefs = blockedSlots.map((slot) =>
        doc(
          fb.db,
          'slotLocks',
          `${newBooking.showroomId}_${newBooking.clothierId}_${newBooking.dateIso}_${slot}`
        )
      );
      const lockSnaps = await Promise.all(lockRefs.map((ref) => tx.get(ref)));
      if (lockSnaps.some((snap) => snap.exists())) {
        throw new Error('SLOT_CONFLICT');
      }
      for (const ref of lockRefs) {
        tx.set(ref, { bookingId: newBooking.id, createdAt: newBooking.createdAt });
      }
      tx.set(doc(fb.db, 'bookings', newBooking.id), newBooking);
    });
    return newBooking;
  }

  // Synchronous localStorage conflict check mirroring Firestore transaction
  const existing = await listAllBookings();
  const conflict = existing.some(
    (b) =>
      b.status !== 'cancelled' &&
      b.showroomId === newBooking.showroomId &&
      b.clothierId === newBooking.clothierId &&
      b.dateIso === newBooking.dateIso &&
      b.blockedSlots.some((s) => blockedSlots.includes(s))
  );

  if (conflict) {
    throw new Error('SLOT_CONFLICT');
  }

  writeLocal(KEYS.BOOKINGS, [newBooking, ...existing]);
  return newBooking;
}

export async function cancelBookingAtomic(bookingId: string): Promise<void> {
  const fb = getFirebase();
  const uid = getActiveUid();

  if (fb && uid) {
    await runTransaction(fb.db, async (tx) => {
      const bookingRef = doc(fb.db, 'bookings', bookingId);
      const snap = await tx.get(bookingRef);
      if (!snap.exists()) return;
      const booking = snap.data() as Booking;
      tx.update(bookingRef, { status: 'cancelled' });
      for (const slot of booking.blockedSlots) {
        const lockRef = doc(
          fb.db,
          'slotLocks',
          `${booking.showroomId}_${booking.clothierId}_${booking.dateIso}_${slot}`
        );
        tx.delete(lockRef);
      }
    });
    return;
  }

  const current = await listAllBookings();
  const updated = current.map((b) =>
    b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
  );
  writeLocal(KEYS.BOOKINGS, updated);
}

// --- ORDERS ---
export async function listOrders(): Promise<Order[]> {
  const fb = getFirebase();
  const uid = getActiveUid();
  if (fb && uid) {
    const snap = await getDocs(
      query(collection(fb.db, 'orders'), where('userId', '==', uid))
    );
    return snap.docs.map((d) => d.data() as Order);
  }
  return readLocal<Order[]>(KEYS.ORDERS, []);
}

export async function createOrder(order: Order): Promise<Order> {
  const fb = getFirebase();
  const uid = getActiveUid();
  const record: Order = { ...order, userId: uid ?? order.userId };

  if (fb && uid) {
    await setDoc(doc(fb.db, 'orders', record.id), record);
    return record;
  }

  const current = readLocal<Order[]>(KEYS.ORDERS, []);
  writeLocal(KEYS.ORDERS, [record, ...current]);
  return record;
}

// --- CART (local persistence) ---
export function loadCart(): CartItem[] {
  return readLocal<CartItem[]>(KEYS.CART, []);
}

export function saveCart(items: CartItem[]): void {
  writeLocal(KEYS.CART, items);
}
