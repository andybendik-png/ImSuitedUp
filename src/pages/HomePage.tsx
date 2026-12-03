import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Ruler, Sparkles } from 'lucide-react';
import { COLLECTIONS } from '../data/collections';
import { SUIT_FABRICS } from '../data/fabrics';
import { useApp } from '../context/AppContext';
import { formatPrice } from '../services/pricing';
import './Storefront.css';

export const HomePage: React.FC = () => {
  const { currency } = useApp();

  return (
    <main className="page-main page-main--flush">
      {/* Editorial Full-Bleed Hero */}
      <section className="hero">
        <div className="container hero__grid">
          <div>
            <div className="hero__eyebrow">
              <span className="hero__eyebrow-line" />
              <span className="micro-label micro-label--gold">
                Scandinavian Made-to-Measure
              </span>
            </div>
            <h1 className="hero__title">
              Made-to-Measure Tailoring. Engineered to Fit.
            </h1>
            <p className="hero__lead">
              Configure your bespoke suit or two-ply dress shirt in real-time 3D
              with cloths from Vitale Barberis Canonico, Loro Piana, and
              Dormeuil. Capture your fit online with SmartFit™ or visit our
              Nordic showrooms.
            </p>
            <div className="hero__cta-row">
              <Link to="/design/suit" className="btn btn--gold">
                Design Your Suit
                <ArrowRight size={14} strokeWidth={1.5} />
              </Link>
              <Link to="/book" className="btn btn--outline-inverse">
                Book Showroom
              </Link>
              <Link to="/design/shirt" className="btn btn--outline-inverse">
                Design a Shirt
              </Link>
            </div>

            <div className="hero__metrics">
              <div>
                <div className="hero__metric-val">26+</div>
                <div className="hero__metric-label">Italian & Irish Mills</div>
              </div>
              <div>
                <div className="hero__metric-val">4–5 Wks</div>
                <div className="hero__metric-label">Tailored Delivery</div>
              </div>
              <div>
                <div className="hero__metric-val">4 Cities</div>
                <div className="hero__metric-label">CPH · AAR · OSL · STHLM</div>
              </div>
            </div>
          </div>

          <div className="hero__atelier-card">
            <span className="micro-label micro-label--gold">
              Live 3D Atelier Preview
            </span>
            <h2 className="display-title" style={{ fontSize: '2rem' }}>
              Real-Time Procedural Weave & Architectural Cut
            </h2>
            <p
              style={{
                fontSize: '0.875rem',
                color: 'rgba(248, 247, 244, 0.7)',
              }}
            >
              Inspect notch, peak, or shawl lapels, full-canvas drape, Bemberg
              linings, and custom embroidered monograms from every studio angle.
            </p>
            <div className="hero__swatch-strip">
              {SUIT_FABRICS.slice(0, 5).map((f) => (
                <Link
                  key={f.id}
                  to={`/design/suit?fabric=${f.id}`}
                  className="hero__swatch-tile"
                  style={{ backgroundColor: f.baseColorHex }}
                  title={`Customize in ${f.name}`}
                />
              ))}
            </div>
            <Link to="/design/suit" className="btn btn--outline-inverse btn--full">
              Launch 3D Studio
              <ArrowRight size={14} strokeWidth={1.25} />
            </Link>
          </div>
        </div>
      </section>

      {/* 5 Signature Collections */}
      <section className="section">
        <div className="container">
          <div className="section__header">
            <div>
              <span className="micro-label">Curated Mill Cloths</span>
              <h2 className="section__title">Signature Collections</h2>
            </div>
            <Link to="/collections" className="btn btn--outline btn--sm">
              Explore All Suits
              <ArrowRight size={14} strokeWidth={1.25} />
            </Link>
          </div>

          <div className="collections-grid">
            {COLLECTIONS.map((col) => (
              <Link
                key={col.slug}
                to={`/collections?c=${col.slug}`}
                className="collection-card"
              >
                <div
                  className="collection-card__visual"
                  style={{
                    background: `linear-gradient(155deg, ${col.accentHex} 0%, ${col.swatchHex} 100%)`,
                  }}
                >
                  <span className="micro-label micro-label--inverse">
                    {col.seasonLabel}
                  </span>
                </div>
                <div className="collection-card__body">
                  <h3 className="collection-card__title">{col.title}</h3>
                  <p className="collection-card__desc">{col.description}</p>
                  <div className="collection-card__footer">
                    <span className="micro-label">
                      From {formatPrice(col.startingPriceDkk, currency)}
                    </span>
                    <ArrowRight size={14} strokeWidth={1.25} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Step Tailoring Process */}
      <section className="section section--subtle">
        <div className="container">
          <div className="section__header">
            <div>
              <span className="micro-label">The Atelier Standard</span>
              <h2 className="section__title">From Digital Pattern to Final Fit</h2>
            </div>
          </div>

          <div className="process-grid">
            <div className="process-step">
              <span className="process-step__num">01</span>
              <h3 className="process-step__title">Design Online or In-Store</h3>
              <p className="process-step__desc">
                Select your Italian wool, lapel architecture, canvas
                construction, lining, and trouser cut in our 3D studio — or save
                designs to review with your clothier.
              </p>
            </div>
            <div className="process-step">
              <span className="process-step__num">02</span>
              <h3 className="process-step__title">
                SmartFit™ or 3D Showroom Scan
              </h3>
              <p className="process-step__desc">
                Generate your anthropometric measurement blueprint online in two
                minutes, or book a 60-minute private fitting in Copenhagen,
                Aarhus, Oslo, or Stockholm.
              </p>
            </div>
            <div className="process-step">
              <span className="process-step__num">03</span>
              <h3 className="process-step__title">Tailored in 4–5 Weeks</h3>
              <p className="process-step__desc">
                Each garment is individually cut from your unique CAD pattern,
                hand-finished, quality-checked, and delivered with complimentary
                fitting refinements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SmartFit & Showrooms Dual Callout */}
      <section className="section">
        <div className="container feature-split">
          <div className="feature-panel">
            <div>
              <Ruler size={24} strokeWidth={1.25} color="var(--accent-gold)" />
              <span
                className="micro-label"
                style={{ display: 'block', marginTop: '1rem' }}
              >
                Anthropometric Fit Engine
              </span>
              <h3
                className="display-title"
                style={{ fontSize: '2.1rem', margin: '0.5rem 0 1rem' }}
              >
                SmartFit™ Precision Sizing
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                No measuring tape required. Input your height, weight, posture,
                and shoulder slope to compute 12 bespoke garment measurements
                and tailor posture notes.
              </p>
            </div>
            <div>
              <Link to="/smartfit" className="btn btn--primary">
                <Sparkles size={14} strokeWidth={1.25} />
                Launch SmartFit™
              </Link>
            </div>
          </div>

          <div className="feature-panel feature-panel--dark">
            <div>
              <Calendar size={24} strokeWidth={1.25} color="var(--accent-gold)" />
              <span
                className="micro-label micro-label--gold"
                style={{ display: 'block', marginTop: '1rem' }}
              >
                Private Appointments
              </span>
              <h3
                className="display-title"
                style={{ fontSize: '2.1rem', margin: '0.5rem 0 1rem' }}
              >
                Visit Our Nordic Showrooms
              </h3>
              <p
                style={{
                  color: 'rgba(248, 247, 244, 0.72)',
                  fontSize: '0.9375rem',
                }}
              >
                Book a one-on-one or wedding party session in Copenhagen
                (Bredgade 45), Aarhus, Oslo, or Stockholm with live clothier
                availability.
              </p>
            </div>
            <div>
              <Link to="/book" className="btn btn--gold">
                Book an Appointment
                <ArrowRight size={14} strokeWidth={1.25} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
