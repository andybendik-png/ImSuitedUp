import type { ShirtConfig, SuitConfig } from './configurator';
import type { ShowroomId } from './booking';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  preferredShowroom?: ShowroomId;
  createdAt: string;
}

export interface SavedDesign {
  id: string;
  userId?: string;
  type: 'suit' | 'shirt';
  config: SuitConfig | ShirtConfig;
  priceDkk: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  cartItemId: string;
  type: 'suit' | 'shirt';
  config: SuitConfig | ShirtConfig;
  unitPriceDkk: number;
  quantity: number;
  fitProfileId: string | 'showroom-scan';
}

export type OrderStage =
  | 'Order Confirmed'
  | 'Pattern Cut'
  | 'Tailoring'
  | 'Quality Control'
  | 'Ready for Fitting';

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  items: CartItem[];
  subtotalDkk: number;
  deliveryMethod: 'shipping' | 'showroom-pickup';
  showroomId?: ShowroomId;
  shippingAddress?: {
    fullName: string;
    email: string;
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
  currentStage: OrderStage;
  createdAt: string;
  estimatedDelivery: string;
}
