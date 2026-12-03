import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Copy,
  Download,
  ExternalLink,
  Plus,
  ShoppingBag,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getFabricById } from '../data/fabrics';
import { getShowroomById } from '../data/showrooms';
import { downloadBookingIcs } from '../services/availability';
import { encodeConfigToSpec, formatPrice } from '../services/pricing';
import { getFabricSwatchTextureUrl } from '../three/materials/pbrFabric';
import type { OrderStage } from '../types/user';
import './Portal.css';

type PortalTab = 'designs' | 'profiles' | 'bookings' | 'orders';

const ORDER_STAGES: OrderStage[] = [
  'Order Confirmed',
  'Pattern Cut',
  'Tailoring',
  'Quality Control',
  'Ready for Fitting',
];

export const AccountPortalPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    currency,
    savedDesigns,
    saveUserDesign,
    removeSavedDesign,
    fitProfiles,
    removeFitProfile,
    bookings,
    cancelShowroomBooking,
    orders,
    addToCart,
    storageMode,
  } = useApp();

  const initialTab = (searchParams.get('tab') as PortalTab | null) ?? 'designs';
  const [activeTab, setActiveTab] = useState<PortalTab>(initialTab);

  const switchTab = (tab: PortalTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Filter out seeded showcase bookings from user's own booking list unless they created them
  const userBookings = bookings.filter((b) => !b.id.startsWith('seed-bk-'));

  return (
    <main className="page-main portal-page">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="micro-label">Client Atelier Archive</span>
            <h1 className="display-title" style={{ fontSize: 'clamp(2.25rem, 4vw, 3.25rem)', marginTop: '0.5rem' }}>
              Your Customer Portal
            </h1>
          </div>
          <span className="badge badge--gold">
            {storageMode === 'firebase'
              ? 'Cloud Sync · Firebase'
              : 'Guest Mode · Local Persistence Active'}
          </span>
        </div>

        <div className="portal-tabs" role="tablist">
          <button
            type="button"
            className={`portal-tab ${activeTab === 'designs' ? 'portal-tab--active' : ''}`}
            onClick={() => switchTab('designs')}
          >
            Saved Designs ({savedDesigns.length})
          </button>
          <button
            type="button"
            className={`portal-tab ${activeTab === 'profiles' ? 'portal-tab--active' : ''}`}
            onClick={() => switchTab('profiles')}
          >
            SmartFit™ Profiles ({fitProfiles.length})
          </button>
          <button
            type="button"
            className={`portal-tab ${activeTab === 'bookings' ? 'portal-tab--active' : ''}`}
            onClick={() => switchTab('bookings')}
          >
            Showroom Bookings ({userBookings.length})
          </button>
          <button
            type="button"
            className={`portal-tab ${activeTab === 'orders' ? 'portal-tab--active' : ''}`}
            onClick={() => switchTab('orders')}
          >
            Orders ({orders.length})
          </button>
        </div>

        {/* SAVED DESIGNS */}
        {activeTab === 'designs' && (
          <>
            {savedDesigns.length === 0 ? (
              <div className="portal-card" style={{ alignItems: 'center', padding: '3.5rem 2rem' }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                  No saved garment configurations yet.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <Link to="/design/suit" className="btn btn--primary btn--sm">
                    Design a Suit
                  </Link>
                  <Link to="/design/shirt" className="btn btn--outline btn--sm">
                    Design a Shirt
                  </Link>
                </div>
              </div>
            ) : (
              <div className="portal-grid">
                {savedDesigns.map((d) => {
                  const fabric = getFabricById(d.config.fabricId);
                  const spec = encodeConfigToSpec(d.config);
                  const targetPath =
                    d.type === 'suit'
                      ? `/design/suit?spec=${spec}`
                      : `/design/shirt?spec=${spec}`;

                  return (
                    <article key={d.id} className="portal-card">
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div
                          className="cart-item__swatch"
                          style={{
                            backgroundColor: fabric?.baseColorHex ?? '#1E2A3A',
                            backgroundImage: fabric
                              ? `url(${getFabricSwatchTextureUrl(fabric.weave)})`
                              : undefined,
                            backgroundSize: 'cover',
                            backgroundBlendMode: 'multiply',
                          }}
                        />
                        <div>
                          <span className="micro-label">
                            {d.type === 'suit' ? 'Bespoke Suit' : 'Bespoke Shirt'}
                          </span>
                          <h2 className="display-title" style={{ fontSize: '1.45rem' }}>
                            {d.config.name}
                          </h2>
                          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            {fabric?.name ?? d.config.fabricId} ·{' '}
                            <strong>{formatPrice(d.priceDkk, currency)}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="portal-card__actions">
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => navigate(targetPath)}
                        >
                          <ExternalLink size={13} strokeWidth={1.25} />
                          Open in 3D
                        </button>
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() =>
                            addToCart({
                              type: d.type,
                              config: d.config,
                              unitPriceDkk: d.priceDkk,
                              quantity: 1,
                              fitProfileId: fitProfiles[0]?.id ?? 'showroom-scan',
                            })
                          }
                        >
                          <ShoppingBag size={13} strokeWidth={1.25} />
                          Add to Bag
                        </button>
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() =>
                            void saveUserDesign(
                              d.type,
                              {
                                ...d.config,
                                id: `${d.type}-${Date.now()}`,
                                name: `${d.config.name} (Copy)`,
                              },
                              d.priceDkk
                            )
                          }
                        >
                          <Copy size={13} strokeWidth={1.25} />
                          Duplicate
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => void removeSavedDesign(d.id)}
                          aria-label="Delete saved design"
                        >
                          <Trash2 size={14} strokeWidth={1.25} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* FIT PROFILES */}
        {activeTab === 'profiles' && (
          <>
            <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
              <Link to="/smartfit" className="btn btn--primary btn--sm">
                <Plus size={14} strokeWidth={1.25} />
                New SmartFit™ Profile
              </Link>
            </div>
            {fitProfiles.length === 0 ? (
              <div className="portal-card" style={{ alignItems: 'center', padding: '3.5rem 2rem' }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                  You have not generated a SmartFit™ measurement profile yet.
                </p>
                <Link to="/smartfit" className="btn btn--primary btn--sm">
                  Create SmartFit™ Profile
                </Link>
              </div>
            ) : (
              <div className="portal-grid">
                {fitProfiles.map((p) => (
                  <article key={p.id} className="portal-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <span className="micro-label">
                          {p.input.heightCm} cm · {p.input.weightKg} kg · {p.input.fitPreference} fit
                        </span>
                        <h2 className="display-title" style={{ fontSize: '1.45rem', marginTop: '4px' }}>
                          {p.input.profileName}
                        </h2>
                      </div>
                      <span className="badge badge--success">
                        {p.computed.confidenceScore}% Match
                      </span>
                    </div>

                    <div className="measurement-grid">
                      <div className="measurement-cell">
                        <span className="measurement-cell__label">Chest</span>
                        <span className="measurement-cell__val">{p.computed.chestCm} cm</span>
                      </div>
                      <div className="measurement-cell">
                        <span className="measurement-cell__label">Trouser Waist</span>
                        <span className="measurement-cell__val">{p.computed.trouserWaistCm} cm</span>
                      </div>
                      <div className="measurement-cell">
                        <span className="measurement-cell__label">Shoulder</span>
                        <span className="measurement-cell__val">{p.computed.shoulderWidthCm} cm</span>
                      </div>
                      <div className="measurement-cell">
                        <span className="measurement-cell__label">Inseam</span>
                        <span className="measurement-cell__val">{p.computed.inseamCm} cm</span>
                      </div>
                    </div>

                    <div className="portal-card__actions">
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => void removeFitProfile(p.id)}
                      >
                        <Trash2 size={13} strokeWidth={1.25} />
                        Delete Profile
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {/* BOOKINGS */}
        {activeTab === 'bookings' && (
          <>
            <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
              <Link to="/book" className="btn btn--primary btn--sm">
                <Plus size={14} strokeWidth={1.25} />
                Book Showroom Visit
              </Link>
            </div>
            {userBookings.length === 0 ? (
              <div className="portal-card" style={{ alignItems: 'center', padding: '3.5rem 2rem' }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                  No showroom appointments scheduled.
                </p>
                <Link to="/book" className="btn btn--primary btn--sm">
                  Book Appointment
                </Link>
              </div>
            ) : (
              <div className="portal-grid">
                {userBookings.map((b) => {
                  const showroom = getShowroomById(b.showroomId);
                  const clothier = showroom.clothiers.find(
                    (c) => c.id === b.clothierId
                  );
                  return (
                    <article key={b.id} className="portal-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="micro-label">
                          {showroom.city} · {b.dateIso} · {b.startSlot}
                        </span>
                        <span
                          className={`badge ${
                            b.status === 'cancelled'
                              ? 'badge--error'
                              : 'badge--success'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <h2 className="display-title" style={{ fontSize: '1.45rem' }}>
                        {showroom.address} ({b.durationMinutes} min)
                      </h2>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        Clothier: {clothier?.name ?? 'Specialist'} · Party of {b.partySize}
                      </p>

                      {b.status !== 'cancelled' && (
                        <div className="portal-card__actions">
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => downloadBookingIcs(b)}
                          >
                            <Download size={13} strokeWidth={1.25} />
                            Download .ics
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={() => void cancelShowroomBooking(b.id)}
                          >
                            <XCircle size={13} strokeWidth={1.25} />
                            Cancel & Release Slots
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ORDERS */}
        {activeTab === 'orders' && (
          <>
            {orders.length === 0 ? (
              <div className="portal-card" style={{ alignItems: 'center', padding: '3.5rem 2rem' }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                  No bespoke orders placed yet.
                </p>
                <Link to="/design/suit" className="btn btn--primary btn--sm">
                  Start Designing
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {orders.map((ord) => {
                  const stageIdx = ORDER_STAGES.indexOf(ord.currentStage);
                  return (
                    <article key={ord.id} className="portal-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                        <div>
                          <span className="micro-label">
                            Order {ord.orderNumber} · Placed {ord.createdAt.slice(0, 10)}
                          </span>
                          <h2 className="display-title" style={{ fontSize: '1.5rem', marginTop: '4px' }}>
                            {ord.items.map((i) => i.config.name).join(', ')}
                          </h2>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className="micro-label">Est. Ready {ord.estimatedDelivery}</div>
                          <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>
                            {formatPrice(ord.subtotalDkk, currency)}
                          </strong>
                        </div>
                      </div>

                      <div className="order-timeline">
                        {ORDER_STAGES.map((stage, idx) => (
                          <div
                            key={stage}
                            className={`order-stage ${
                              idx < stageIdx
                                ? 'order-stage--done'
                                : idx === stageIdx
                                ? 'order-stage--current'
                                : ''
                            }`}
                          >
                            {idx + 1}. {stage}
                          </div>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
};
