import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getFabricById } from '../data/fabrics';
import { SHOWROOMS } from '../data/showrooms';
import { formatPrice } from '../services/pricing';
import type { ShowroomId } from '../types/booking';
import type { Order, OrderStage } from '../types/user';
import './Portal.css';

const STAGES: OrderStage[] = [
  'Order Confirmed',
  'Pattern Cut',
  'Tailoring',
  'Quality Control',
  'Ready for Fitting',
];

export const CheckoutPage: React.FC = () => {
  const { cart, currency, fitProfiles, updateCartFitProfile, placeOrder } = useApp();

  const [deliveryMethod, setDeliveryMethod] = useState<'shipping' | 'showroom-pickup'>(
    'showroom-pickup'
  );
  const [showroomId, setShowroomId] = useState<ShowroomId>('cph');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('Denmark');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8821');
  const [cardExpiry, setCardExpiry] = useState('09/28');
  const [cardCvc, setCardCvc] = useState('412');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const subtotalDkk = cart.reduce(
    (sum, item) => sum + item.unitPriceDkk * item.quantity,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    try {
      const est = new Date();
      est.setDate(est.getDate() + 32);
      const order: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: `AN-${String(Math.floor(100000 + Math.random() * 900000))}`,
        items: cart,
        subtotalDkk,
        deliveryMethod,
        showroomId: deliveryMethod === 'showroom-pickup' ? showroomId : undefined,
        shippingAddress: {
          fullName: fullName.trim() || 'Atelier Client',
          email: email.trim() || 'client@ateliernord.com',
          street,
          city,
          postalCode,
          country,
        },
        currentStage: 'Order Confirmed',
        createdAt: new Date().toISOString(),
        estimatedDelivery: est.toISOString().slice(0, 10),
      };
      const saved = await placeOrder(order);
      setCompletedOrder(saved);
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <main className="page-main portal-page">
        <div className="container">
          <div className="booking-confirmation">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <CheckCircle2 size={28} strokeWidth={1.25} color="var(--status-success)" />
              <div>
                <span className="micro-label" style={{ color: 'var(--status-success)' }}>
                  Order Placed · {completedOrder.orderNumber}
                </span>
                <h1 className="display-title" style={{ fontSize: '2rem' }}>
                  Your Bespoke Order Is Confirmed
                </h1>
              </div>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Your CAD pattern has been queued for our master cutters. Estimated
              completion: <strong>{completedOrder.estimatedDelivery}</strong>.
            </p>

            <div>
              <span className="micro-label">5-Stage Production Tracker</span>
              <div className="order-timeline">
                {STAGES.map((stage, idx) => (
                  <div
                    key={stage}
                    className={`order-stage ${
                      idx === 0 ? 'order-stage--current' : ''
                    }`}
                  >
                    {idx + 1}. {stage}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/account?tab=orders" className="btn btn--primary">
                Track in Customer Portal
              </Link>
              <Link to="/book" className="btn btn--outline">
                Book Fitting Appointment
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-main portal-page">
      <div className="container">
        <span className="micro-label">Atelier Checkout</span>
        <h1 className="display-title" style={{ fontSize: 'clamp(2.25rem, 4vw, 3rem)', marginTop: '0.5rem' }}>
          Complete Your Bespoke Order
        </h1>

        {cart.length === 0 ? (
          <div className="portal-card" style={{ marginTop: '2rem', alignItems: 'center', padding: '4rem 2rem' }}>
            <ShoppingBag size={32} strokeWidth={1.1} />
            <p style={{ color: 'var(--text-secondary)' }}>
              Your garment bag is empty. Configure a suit or shirt to proceed.
            </p>
            <Link to="/design/suit" className="btn btn--primary">
              Launch 3D Suit Studio
            </Link>
          </div>
        ) : (
          <form className="checkout-grid" onSubmit={(e) => void handleSubmit(e)}>
            <div className="checkout-panel">
              <div>
                <span className="micro-label">1. Fulfillment Method</span>
                <div className="booking-cards-grid" style={{ marginTop: '0.75rem' }}>
                  <button
                    type="button"
                    className={`booking-card ${
                      deliveryMethod === 'showroom-pickup' ? 'booking-card--selected' : ''
                    }`}
                    onClick={() => setDeliveryMethod('showroom-pickup')}
                  >
                    <span className="booking-card__title">Showroom Fitting & Pickup</span>
                    <span className="booking-card__sub">
                      Complimentary final fitting with your clothier
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`booking-card ${
                      deliveryMethod === 'shipping' ? 'booking-card--selected' : ''
                    }`}
                    onClick={() => setDeliveryMethod('shipping')}
                  >
                    <span className="booking-card__title">Direct Insured Courier</span>
                    <span className="booking-card__sub">
                      Delivered in breathable garment carrier (EU/Nordics)
                    </span>
                  </button>
                </div>
              </div>

              {deliveryMethod === 'showroom-pickup' && (
                <div className="field">
                  <label className="field__label" htmlFor="co-showroom">
                    Select Pickup Showroom
                  </label>
                  <select
                    id="co-showroom"
                    className="field__select"
                    value={showroomId}
                    onChange={(e) => setShowroomId(e.target.value as ShowroomId)}
                  >
                    {SHOWROOMS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.city} — {s.address}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <span className="micro-label">2. Client Details</span>
                <div className="checkout-row-2" style={{ marginTop: '0.75rem' }}>
                  <div className="field">
                    <label className="field__label" htmlFor="co-name">
                      Full Name *
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      required
                      className="field__input"
                      placeholder="Anders Lindholm"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="co-email">
                      Email *
                    </label>
                    <input
                      id="co-email"
                      type="email"
                      required
                      className="field__input"
                      placeholder="anders@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {deliveryMethod === 'shipping' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                    <div className="field">
                      <label className="field__label" htmlFor="co-street">
                        Street Address *
                      </label>
                      <input
                        id="co-street"
                        type="text"
                        required
                        className="field__input"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                      />
                    </div>
                    <div className="checkout-row-2">
                      <div className="field">
                        <label className="field__label" htmlFor="co-postal">
                          Postal Code *
                        </label>
                        <input
                          id="co-postal"
                          type="text"
                          required
                          className="field__input"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                        />
                      </div>
                      <div className="field">
                        <label className="field__label" htmlFor="co-city">
                          City *
                        </label>
                        <input
                          id="co-city"
                          type="text"
                          required
                          className="field__input"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="co-country">
                        Country
                      </label>
                      <input
                        id="co-country"
                        type="text"
                        className="field__input"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <span className="micro-label">
                  3. Payment Details (Mock Demo Checkout)
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.75rem' }}>
                  <div className="field">
                    <label className="field__label" htmlFor="co-card">
                      Card Number
                    </label>
                    <input
                      id="co-card"
                      type="text"
                      className="field__input"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                    />
                  </div>
                  <div className="checkout-row-2">
                    <div className="field">
                      <label className="field__label" htmlFor="co-exp">
                        Expiry
                      </label>
                      <input
                        id="co-exp"
                        type="text"
                        className="field__input"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label className="field__label" htmlFor="co-cvc">
                        CVC
                      </label>
                      <input
                        id="co-cvc"
                        type="text"
                        className="field__input"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--full"
                disabled={submitting}
              >
                <Lock size={14} strokeWidth={1.25} />
                {submitting
                  ? 'Confirming Order...'
                  : `Place Bespoke Order · ${formatPrice(subtotalDkk, currency)}`}
              </button>
            </div>

            <aside className="booking-summary">
              <span className="micro-label">Order Summary ({cart.length})</span>
              {cart.map((item) => {
                const fabric = getFabricById(item.config.fabricId);
                return (
                  <div
                    key={item.cartItemId}
                    style={{
                      paddingBottom: '0.75rem',
                      borderBottom: '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <div>
                        <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
                          {item.config.name}
                        </strong>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                          {fabric?.name} · Qty {item.quantity}
                        </div>
                      </div>
                      <strong>
                        {formatPrice(item.unitPriceDkk * item.quantity, currency)}
                      </strong>
                    </div>

                    <select
                      className="field__select"
                      style={{ fontSize: '12px', padding: '0.45rem 0.6rem' }}
                      value={item.fitProfileId}
                      onChange={(e) =>
                        updateCartFitProfile(item.cartItemId, e.target.value)
                      }
                    >
                      <option value="showroom-scan">Measure in Showroom</option>
                      {fitProfiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          SmartFit™ · {p.input.profileName}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span className="micro-label">Total (incl. VAT)</span>
                <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>
                  {formatPrice(subtotalDkk, currency)}
                </strong>
              </div>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
};
