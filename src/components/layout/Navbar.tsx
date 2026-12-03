import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/collections', label: 'Collections' },
  { to: '/design/suit', label: '3D Suit Studio' },
  { to: '/design/shirt', label: 'Shirt Studio' },
  { to: '/smartfit', label: 'SmartFit™' },
  { to: '/book', label: 'Showrooms' },
];

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { currency, setCurrency, cart, setCartOpen } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';
  const isTransparent = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header
        className={`navbar ${
          isTransparent ? 'navbar--transparent' : 'navbar--solid'
        }`}
      >
        <div className="container navbar__inner">
          <Link to="/" className="navbar__brand" aria-label="Atelier Nord Home">
            <span className="navbar__logo">Atelier Nord</span>
            <span className="navbar__sub">Copenhagen · Oslo · Stockholm</span>
          </Link>

          <nav className="navbar__nav" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => {
              const active = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`navbar__link ${active ? 'navbar__link--active' : ''}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="navbar__actions">
            <div className="navbar__currency" role="group" aria-label="Currency">
              <button
                type="button"
                className={`navbar__currency-btn ${
                  currency === 'DKK' ? 'navbar__currency-btn--active' : ''
                }`}
                onClick={() => setCurrency('DKK')}
              >
                DKK
              </button>
              <button
                type="button"
                className={`navbar__currency-btn ${
                  currency === 'EUR' ? 'navbar__currency-btn--active' : ''
                }`}
                onClick={() => setCurrency('EUR')}
              >
                EUR
              </button>
            </div>

            <Link
              to="/account"
              className="navbar__icon-btn"
              aria-label="Customer Portal"
              title="Atelier Account"
            >
              <User size={18} strokeWidth={1.25} />
            </Link>

            <button
              type="button"
              className="navbar__icon-btn"
              aria-label="Open garment bag"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={18} strokeWidth={1.25} />
              {totalItems > 0 && <span className="navbar__badge">{totalItems}</span>}
            </button>

            <button
              type="button"
              className="navbar__icon-btn navbar__menu-toggle"
              aria-label="Toggle menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? (
                <X size={20} strokeWidth={1.25} />
              ) : (
                <Menu size={20} strokeWidth={1.25} />
              )}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="navbar__mobile-drawer">
          {NAV_LINKS.map((item) => (
            <Link key={item.to} to={item.to} className="navbar__link">
              {item.label}
            </Link>
          ))}
          <hr className="divider" />
          <Link to="/account" className="navbar__link">
            Customer Portal
          </Link>
        </div>
      )}
    </>
  );
};
