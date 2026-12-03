import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Ruler, Sparkles } from 'lucide-react';
import { COLLECTIONS } from '../data/collections';
import { SUIT_FABRICS } from '../data/fabrics';
import { useApp } from '../context/AppContext';
import { formatPrice } from '../services/pricing';
import { assetUrl } from '../utils/assets';
import { getFabricSwatchTextureUrl } from '../three/materials/pbrFabric';
import type { CollectionSlug } from '../types/fabric';
import './Storefront.css';

const COLLECTION_IMAGES: Record<Exclude<CollectionSlug, 'shirting'>, string> = {
  twistair: 'images/editorial/col-twistair.jpg',
  wool2: 'images/editorial/col-wool2.jpg',
  flannel: 'images/editorial/col-flannel.jpg',
  linen: 'images/editorial/col-linen.jpg',
  tuxedo: 'images/editorial/col-tuxedo.jpg',
};

export const HomePage: React.FC = () => {
  const { currency } = useApp();

  return (
    <main className="page-main page-main--flush">
      {/* Editorial Full-Bleed Photographic Hero */}
      <section className="hero">
        <img
          src={assetUrl('images/editorial/hero-tailoring.jpg')}
          alt="Bespoke Scandinavian tailored midnight navy wool suit"
          className="hero__bg-img"
        />
        <div className="hero__scrim" />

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
              with scanned Italian mill cloths from Vitale Barberis Canonico,
              Loro Piana, and Dormeuil. Capture your fit online with SmartFit™
              or visit our Nordic showrooms.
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
              Live 3D & Real Model Studio
            </span>
            <h2 className="display-title" style={{ fontSize: '1.9rem' }}>
              Scanned Mill Weaves & Sculpted Drape
            </h2>
            <p
              style={{
                fontSize: '0.875rem',
                color: 'rgba(248, 247, 244, 0.78)',
              }}
            >
              Select a cloth below to jump straight into our 3D Sculpted
              Garment Studio with real normal-mapped wool, flannel, linen, and
              silk satin linings.
            </p>
            <div className="hero__swatch-strip">
              {SUIT_FABRICS.slice(0, 5).map((f) => (
                <Link
                  key={f.id}
                  to={`/design/suit?fabric=${f.id}`}
                  className="hero__swatch-tile"
                  style={{
                    backgroundColor: f.baseColorHex,
                    backgroundImage: `url(${getFabricSwatchTextureUrl(f.weave)})`,
                    backgroundSize: 'cover',
                    backgroundBlendMode: 'multiply',
                  }}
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

      {/* 5 Signature Collections — Real Editorial Photography */}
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
                <div className="collection-card__visual">
                  <img
                    src={assetUrl(COLLECTION_IMAGES[col.slug])}
                    alt={col.title}
                    className="collection-card__img"
                    loading="lazy"
                  />
                  <div className="collection-card__scrim" />
                  <span className="micro-label micro-label--inverse collection-card__season">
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

      {/* 3-Step Tailoring Craftsmanship Process */}
      <section className="section section--subtle">
        <div className="container">
          <div className="section__header">
            <div>
              <span className="micro-label">The Atelier Standard</span>
              <h2 className="section__title">From Digital Pattern to Final Fit</h2>
            </div>
          </div>

          <div className="process-grid">
            <article className="process-step">
              <div className="process-step__media">
                <img
                  src={assetUrl('images/editorial/craft-fabric.jpg')}
                  alt="Italian mill wool fabric selection"
                  className="process-step__img"
                  loading="lazy"
                />
              </div>
              <div className="process-step__content">
                <span className="process-step__num">01</span>
                <h3 className="process-step__title">Design Online or In-Store</h3>
                <p className="process-step__desc">
                  Select your Italian wool, lapel architecture, canvas
                  construction, lining, and trouser cut in our 3D studio — or
                  save designs to review with your clothier.
                </p>
              </div>
            </article>

            <article className="process-step">
              <div className="process-step__media">
                <img
                  src={assetUrl('images/editorial/craft-measure.jpg')}
                  alt="Master tailor measuring suit shoulder"
                  className="process-step__img"
                  loading="lazy"
                />
              </div>
              <div className="process-step__content">
                <span className="process-step__num">02</span>
                <h3 className="process-step__title">
                  SmartFit™ or 3D Showroom Scan
                </h3>
                <p className="process-step__desc">
                  Generate your anthropometric measurement blueprint online in
                  two minutes, or book a 60-minute private fitting in
                  Copenhagen, Aarhus, Oslo, or Stockholm.
                </p>
              </div>
            </article>

            <article className="process-step">
              <div className="process-step__media">
                <img
                  src={assetUrl('images/editorial/craft-stitch.jpg')}
                  alt="Bespoke hand-finished tailoring"
                  className="process-step__img"
                  loading="lazy"
                />
              </div>
              <div className="process-step__content">
                <span className="process-step__num">03</span>
                <h3 className="process-step__title">Tailored in 4–5 Weeks</h3>
                <p className="process-step__desc">
                  Each garment is individually cut from your unique CAD pattern,
                  hand-finished, quality-checked, and delivered with
                  complimentary fitting refinements.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* SmartFit & Showrooms Dual Editorial Split */}
      <section className="section">
        <div className="container feature-split">
          <div className="feature-panel">
            <div className="feature-panel__media">
              <img
                src={assetUrl('images/editorial/craft-measure.jpg')}
                alt="SmartFit bespoke measurement session"
                className="feature-panel__img"
                loading="lazy"
              />
            </div>
            <div className="feature-panel__body">
              <div>
                <Ruler size={22} strokeWidth={1.25} color="var(--accent-gold)" />
                <span
                  className="micro-label"
                  style={{ display: 'block', marginTop: '0.75rem' }}
                >
                  Anthropometric Fit Engine
                </span>
                <h3
                  className="display-title"
                  style={{ fontSize: '2rem', margin: '0.5rem 0 0.75rem' }}
                >
                  SmartFit™ Precision Sizing
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                  No measuring tape required. Input your height, weight,
                  posture, and shoulder slope to compute 12 bespoke garment
                  measurements and tailor posture notes.
                </p>
              </div>
              <div>
                <Link to="/smartfit" className="btn btn--primary">
                  <Sparkles size={14} strokeWidth={1.25} />
                  Launch SmartFit™
                </Link>
              </div>
            </div>
          </div>

          <div className="feature-panel feature-panel--dark">
            <div className="feature-panel__media">
              <img
                src={assetUrl('images/editorial/showroom-cph.jpg')}
                alt="Atelier Nord Copenhagen Bredgade showroom"
                className="feature-panel__img"
                loading="lazy"
              />
            </div>
            <div className="feature-panel__body">
              <div>
                <Calendar size={22} strokeWidth={1.25} color="var(--accent-gold)" />
                <span
                  className="micro-label micro-label--gold"
                  style={{ display: 'block', marginTop: '0.75rem' }}
                >
                  Private Appointments
                </span>
                <h3
                  className="display-title"
                  style={{ fontSize: '2rem', margin: '0.5rem 0 0.75rem' }}
                >
                  Visit Our Nordic Showrooms
                </h3>
                <p
                  style={{
                    color: 'rgba(248, 247, 244, 0.76)',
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
        </div>
      </section>
    </main>
  );
};
