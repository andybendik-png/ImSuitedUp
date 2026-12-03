import React from 'react';
import { Link } from 'react-router-dom';
import { SHOWROOMS } from '../../data/showrooms';
import './Footer.css';

export const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <div className="footer__brand-title">Atelier Nord</div>
            <p className="footer__brand-desc">
              Scandinavian made-to-measure tailoring engineered through 3D
              configuration, Italian mill cloths, and SmartFit™ anthropometrics.
            </p>
          </div>

          <div>
            <h3 className="footer__heading">Atelier</h3>
            <ul className="footer__list">
              <li>
                <Link to="/design/suit">3D Suit Configurator</Link>
              </li>
              <li>
                <Link to="/design/shirt">3D Shirt Configurator</Link>
              </li>
              <li>
                <Link to="/collections">Signature Collections</Link>
              </li>
              <li>
                <Link to="/smartfit">SmartFit™ Engine</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Showrooms</h3>
            <ul className="footer__list">
              {SHOWROOMS.map((s) => (
                <li key={s.id}>
                  <Link to={`/book?showroom=${s.id}`}>
                    {s.city} — {s.address}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Client Services</h3>
            <ul className="footer__list">
              <li>
                <Link to="/book">Book Private Consultation</Link>
              </li>
              <li>
                <Link to="/account">Client Portal & Orders</Link>
              </li>
              <li>
                <Link to="/checkout">Garment Bag & Checkout</Link>
              </li>
              <li>4–5 Week Tailored Delivery</li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Atelier Nord ApS. All rights reserved.</span>
          <span>Vitale Barberis Canonico · Loro Piana · Drago · Dormeuil · Albini</span>
        </div>
      </div>
    </footer>
  );
};
