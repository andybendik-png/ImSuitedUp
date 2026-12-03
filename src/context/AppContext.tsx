import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { CurrencyCode, ShirtConfig, SuitConfig } from '../types/configurator';
import type { Booking } from '../types/booking';
import type { FitProfile } from '../types/smartfit';
import type { CartItem, Order, SavedDesign } from '../types/user';
import {
  cancelBookingAtomic,
  createBookingAtomic,
  createOrder,
  deleteFitProfile,
  deleteSavedDesign,
  listAllBookings,
  listFitProfiles,
  listOrders,
  listSavedDesigns,
  loadCart,
  saveCart,
  saveDesign,
  saveFitProfile,
} from '../services/repository';
import { isFirebaseConfigured } from '../services/firebase';

interface ToastState {
  id: number;
  message: string;
}

interface AppContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  cart: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'cartItemId'>) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, qty: number) => void;
  updateCartFitProfile: (cartItemId: string, fitProfileId: string) => void;
  clearCart: () => void;
  savedDesigns: SavedDesign[];
  saveUserDesign: (
    type: 'suit' | 'shirt',
    config: SuitConfig | ShirtConfig,
    priceDkk: number
  ) => Promise<SavedDesign>;
  removeSavedDesign: (id: string) => Promise<void>;
  fitProfiles: FitProfile[];
  saveUserFitProfile: (profile: FitProfile) => Promise<FitProfile>;
  removeFitProfile: (id: string) => Promise<void>;
  bookings: Booking[];
  createShowroomBooking: (
    input: Omit<Booking, 'id' | 'blockedSlots' | 'status' | 'createdAt'>
  ) => Promise<Booking>;
  cancelShowroomBooking: (bookingId: string) => Promise<void>;
  orders: Order[];
  placeOrder: (order: Order) => Promise<Order>;
  notify: (message: string) => void;
  storageMode: 'firebase' | 'local';
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currency, setCurrency] = useState<CurrencyCode>('DKK');
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [isCartOpen, setCartOpen] = useState(false);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);
  const [fitProfiles, setFitProfiles] = useState<FitProfile[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  useEffect(() => {
    void (async () => {
      const [designs, profiles, bks, ords] = await Promise.all([
        listSavedDesigns(),
        listFitProfiles(),
        listAllBookings(),
        listOrders(),
      ]);
      setSavedDesigns(designs);
      setFitProfiles(profiles);
      setBookings(bks);
      setOrders(ords);
    })();
  }, []);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'cartItemId'>) => {
      const cartItemId = `ci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setCart((prev) => [...prev, { ...item, cartItemId }]);
      setCartOpen(true);
      notify(`Added "${item.config.name}" to your garment bag.`);
    },
    [notify]
  );

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const updateCartQuantity = useCallback((cartItemId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity: qty } : item
      )
    );
  }, []);

  const updateCartFitProfile = useCallback(
    (cartItemId: string, fitProfileId: string) => {
      setCart((prev) =>
        prev.map((item) =>
          item.cartItemId === cartItemId ? { ...item, fitProfileId } : item
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const saveUserDesign = useCallback(
    async (
      type: 'suit' | 'shirt',
      config: SuitConfig | ShirtConfig,
      priceDkk: number
    ) => {
      const now = new Date().toISOString();
      const saved = await saveDesign({
        id: config.id || `des-${Date.now()}`,
        type,
        config,
        priceDkk,
        createdAt: now,
        updatedAt: now,
      });
      setSavedDesigns((prev) => {
        const filtered = prev.filter((d) => d.id !== saved.id);
        return [saved, ...filtered];
      });
      notify(`Saved "${config.name}" to your Atelier archive.`);
      return saved;
    },
    [notify]
  );

  const removeSavedDesign = useCallback(
    async (id: string) => {
      await deleteSavedDesign(id);
      setSavedDesigns((prev) => prev.filter((d) => d.id !== id));
      notify('Design removed from archive.');
    },
    [notify]
  );

  const saveUserFitProfile = useCallback(
    async (profile: FitProfile) => {
      const saved = await saveFitProfile(profile);
      setFitProfiles((prev) => {
        const filtered = prev.filter((p) => p.id !== saved.id);
        return [saved, ...filtered];
      });
      notify(`SmartFit™ profile "${saved.input.profileName}" saved.`);
      return saved;
    },
    [notify]
  );

  const removeFitProfile = useCallback(
    async (id: string) => {
      await deleteFitProfile(id);
      setFitProfiles((prev) => prev.filter((p) => p.id !== id));
      notify('Fit profile deleted.');
    },
    [notify]
  );

  const createShowroomBooking = useCallback(
    async (
      input: Omit<Booking, 'id' | 'blockedSlots' | 'status' | 'createdAt'>
    ) => {
      const created = await createBookingAtomic(input);
      setBookings((prev) => [created, ...prev]);
      notify('Showroom appointment confirmed.');
      return created;
    },
    [notify]
  );

  const cancelShowroomBooking = useCallback(
    async (bookingId: string) => {
      await cancelBookingAtomic(bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
        )
      );
      notify('Appointment cancelled and showroom slots released.');
    },
    [notify]
  );

  const placeOrder = useCallback(
    async (order: Order) => {
      const created = await createOrder(order);
      setOrders((prev) => [created, ...prev]);
      setCart([]);
      notify(`Order ${created.orderNumber} confirmed.`);
      return created;
    },
    [notify]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      currency,
      setCurrency,
      cart,
      isCartOpen,
      setCartOpen,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      updateCartFitProfile,
      clearCart,
      savedDesigns,
      saveUserDesign,
      removeSavedDesign,
      fitProfiles,
      saveUserFitProfile,
      removeFitProfile,
      bookings,
      createShowroomBooking,
      cancelShowroomBooking,
      orders,
      placeOrder,
      notify,
      storageMode: isFirebaseConfigured ? 'firebase' : 'local',
    }),
    [
      currency,
      cart,
      isCartOpen,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      updateCartFitProfile,
      clearCart,
      savedDesigns,
      saveUserDesign,
      removeSavedDesign,
      fitProfiles,
      saveUserFitProfile,
      removeFitProfile,
      bookings,
      createShowroomBooking,
      cancelShowroomBooking,
      orders,
      placeOrder,
      notify,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast.message}</span>
        </div>
      )}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
