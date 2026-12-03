import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getFabricById } from '../../data/fabrics';
import { formatPrice } from '../../services/pricing';
import { getFabricSwatchTextureUrl } from '../../three/materials/pbrFabric';
import type { SuitConfig } from '../../types/configurator';
import './CartDrawer.css';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    isCartOpen,
    setCartOpen,
    currency,
    removeFromCart,
    updateCartQuantity,
    updateCartFitProfile,
    fitProfiles,
  } = useApp();

  if (!isCartOpen) return null;

  const subtotalDkk = cart.reduce(
    (sum, item) => sum + item.unitPriceDkk * item.quantity,
    0
  );

  return (
    <div
      className="cart-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartOpen(false);
      }}
    >
      <aside className="cart-drawer" aria-label="Garment bag">
        <div className="cart-drawer__header">
          <div>
            <span className="micro-label">Garment Bag</span>
            <h2 className="cart-drawer__title">Your Tailored Selection</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close garment bag"
          >
            <X size={20} strokeWidth={1.25} />
          </button>
        </div>

        <div className="cart-drawer__body">
          {cart.length === 0 ? (
            <div className="cart-drawer__empty">
              <ShoppingBag size={32} strokeWidth={1.1} />
              <p>Your garment bag is currently empty.</p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/design/suit');
                }}
              >
                Open 3D Suit Studio
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const fabric = getFabricById(item.config.fabricId);
              const isSuit = item.type === 'suit';
              const suitCfg = isSuit ? (item.config as SuitConfig) : null;

              return (
                <div key={item.cartItemId} className="cart-item">
                  <div className="cart-item__top">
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
                    <div className="cart-item__info">
                      <div className="cart-item__name">{item.config.name}</div>
                      <div className="cart-item__meta">
                        {fabric?.name ?? item.config.fabricId}
                        {suitCfg &&
                          ` · ${suitCfg.pieceCount} · ${suitCfg.construction}`}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartItemId)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={15} strokeWidth={1.25} />
                    </button>
                  </div>

                  <div className="field">
                    <label className="field__label">Measurement Profile</label>
                    <select
                      className="field__select"
                      value={item.fitProfileId}
                      onChange={(e) =>
                        updateCartFitProfile(item.cartItemId, e.target.value)
                      }
                    >
                      <option value="showroom-scan">
                        Measure in Showroom (3D Scan)
                      </option>
                      {fitProfiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          SmartFit™ · {p.input.profileName} ({p.computed.chestCm} cm chest)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="cart-item__controls">
                    <div className="cart-item__qty">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateCartQuantity(item.cartItemId, item.quantity - 1)
                        }
                      >
                        <Minus size={12} strokeWidth={1.25} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          updateCartQuantity(item.cartItemId, item.quantity + 1)
                        }
                      >
                        <Plus size={12} strokeWidth={1.25} />
                      </button>
                    </div>
                    <strong>
                      {formatPrice(item.unitPriceDkk * item.quantity, currency)}
                    </strong>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-drawer__footer">
            <div className="cart-drawer__subtotal">
              <span className="micro-label">Estimated Total</span>
              <span className="cart-drawer__subtotal-val">
                {formatPrice(subtotalDkk, currency)}
              </span>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={() => {
                setCartOpen(false);
                navigate('/checkout');
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
