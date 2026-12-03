import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { COLLECTIONS, CURATED_SUITS } from '../data/collections';
import { getFabricById } from '../data/fabrics';
import { useApp } from '../context/AppContext';
import { formatPrice } from '../services/pricing';
import { assetUrl } from '../utils/assets';
import { getFabricSwatchTextureUrl } from '../three/materials/pbrFabric';
import type { CollectionSlug, SeasonTag, WeaveType } from '../types/fabric';
import './Storefront.css';

const COLLECTION_IMAGES: Record<Exclude<CollectionSlug, 'shirting'>, string> = {
  twistair: 'images/editorial/col-twistair.jpg',
  wool2: 'images/editorial/col-wool2.jpg',
  flannel: 'images/editorial/col-flannel.jpg',
  linen: 'images/editorial/col-linen.jpg',
  tuxedo: 'images/editorial/col-tuxedo.jpg',
};

export const CollectionsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { currency } = useApp();

  const activeCollection =
    (searchParams.get('c') as Exclude<CollectionSlug, 'shirting'> | null) ??
    'all';
  const [seasonFilter, setSeasonFilter] = useState<'all' | SeasonTag>('all');
  const [weaveFilter, setWeaveFilter] = useState<'all' | WeaveType>('all');
  const [millFilter, setMillFilter] = useState<string>('all');
  const [maxPriceDkk, setMaxPriceDkk] = useState<number>(12000);

  const mills = useMemo(() => {
    const set = new Set<string>();
    for (const preset of CURATED_SUITS) {
      const f = getFabricById(preset.fabricId);
      if (f) set.add(f.mill);
    }
    return Array.from(set);
  }, []);

  const filteredSuits = useMemo(() => {
    return CURATED_SUITS.filter((preset) => {
      const fabric = getFabricById(preset.fabricId);
      if (!fabric) return false;
      if (activeCollection !== 'all' && preset.collection !== activeCollection) {
        return false;
      }
      if (seasonFilter !== 'all' && fabric.season !== seasonFilter) return false;
      if (weaveFilter !== 'all' && fabric.weave !== weaveFilter) return false;
      if (millFilter !== 'all' && fabric.mill !== millFilter) return false;
      if (fabric.baseSuitPriceDkk > maxPriceDkk) return false;
      return true;
    });
  }, [activeCollection, seasonFilter, weaveFilter, millFilter, maxPriceDkk]);

  const activeMeta = COLLECTIONS.find((c) => c.slug === activeCollection);

  return (
    <main className="page-main">
      <div className="container">
        <header className="catalog-header">
          <span className="micro-label">Made-to-Measure Archive</span>
          <h1 className="display-title" style={{ fontSize: 'clamp(2.25rem, 4vw, 3.25rem)', marginTop: '0.5rem' }}>
            {activeMeta ? activeMeta.title : 'Signature Suit Collections'}
          </h1>
          <p
            style={{
              color: 'var(--text-secondary)',
              maxWidth: '640px',
              marginTop: '0.75rem',
            }}
          >
            {activeMeta
              ? activeMeta.description
              : 'Every suit below can be opened directly in our 3D Configurator to modify lapels, canvas construction, lining, and trouser silhouette.'}
          </p>
        </header>

        {/* Collection Tabs & Filters */}
        <div className="catalog-filters">
          <button
            type="button"
            className={`fabric-selector__chip ${
              activeCollection === 'all' ? 'fabric-selector__chip--active' : ''
            }`}
            onClick={() => setSearchParams({})}
          >
            All Collections
          </button>
          {COLLECTIONS.map((col) => (
            <button
              key={col.slug}
              type="button"
              className={`fabric-selector__chip ${
                activeCollection === col.slug
                  ? 'fabric-selector__chip--active'
                  : ''
              }`}
              onClick={() => setSearchParams({ c: col.slug })}
            >
              {col.title}
            </button>
          ))}

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select
              className="field__select"
              style={{ width: 'auto', padding: '0.4rem 0.7rem', fontSize: '12px' }}
              value={seasonFilter}
              onChange={(e) => setSeasonFilter(e.target.value as 'all' | SeasonTag)}
              aria-label="Filter by season"
            >
              <option value="all">All Seasons</option>
              <option value="all-season">All-Season</option>
              <option value="summer">Summer</option>
              <option value="winter">Winter</option>
              <option value="formal">Formal</option>
            </select>

            <select
              className="field__select"
              style={{ width: 'auto', padding: '0.4rem 0.7rem', fontSize: '12px' }}
              value={weaveFilter}
              onChange={(e) => setWeaveFilter(e.target.value as 'all' | WeaveType)}
              aria-label="Filter by weave"
            >
              <option value="all">All Weaves</option>
              <option value="twill">Twill</option>
              <option value="hopsack">Hopsack</option>
              <option value="flannel">Flannel</option>
              <option value="linen">Linen</option>
              <option value="pinstripe">Pinstripe</option>
              <option value="glen-check">Glen Check</option>
              <option value="birdseye">Birdseye</option>
            </select>

            <select
              className="field__select"
              style={{ width: 'auto', padding: '0.4rem 0.7rem', fontSize: '12px' }}
              value={millFilter}
              onChange={(e) => setMillFilter(e.target.value)}
              aria-label="Filter by mill"
            >
              <option value="all">All Mills</option>
              {mills.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <select
              className="field__select"
              style={{ width: 'auto', padding: '0.4rem 0.7rem', fontSize: '12px' }}
              value={maxPriceDkk}
              onChange={(e) => setMaxPriceDkk(Number(e.target.value))}
              aria-label="Filter by maximum price"
            >
              <option value={12000}>Any Price</option>
              <option value={6500}>Up to {formatPrice(6500, currency)}</option>
              <option value={7500}>Up to {formatPrice(7500, currency)}</option>
              <option value={9000}>Up to {formatPrice(9000, currency)}</option>
            </select>
          </div>
        </div>

        {filteredSuits.length === 0 ? (
          <div style={{ padding: '4rem 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p>No curated suits match your selected filters.</p>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              style={{ marginTop: '1rem' }}
              onClick={() => {
                setSearchParams({});
                setSeasonFilter('all');
                setWeaveFilter('all');
                setMillFilter('all');
                setMaxPriceDkk(12000);
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="catalog-grid">
            {filteredSuits.map((preset) => {
              const fabric = getFabricById(preset.fabricId);
              if (!fabric) return null;
              return (
                <article key={preset.id} className="suit-card">
                  <div className="suit-card__banner">
                    <img
                      src={assetUrl(COLLECTION_IMAGES[preset.collection])}
                      alt={preset.title}
                      className="suit-card__img"
                      loading="lazy"
                    />
                    <div className="suit-card__scrim" />

                    <div className="suit-card__overlay-row">
                      <span className="micro-label micro-label--inverse">
                        {fabric.mill}
                      </span>
                      {preset.badge && (
                        <span className="badge badge--gold">{preset.badge}</span>
                      )}
                    </div>

                    <div className="suit-card__overlay-row">
                      <span className="micro-label micro-label--inverse">
                        {fabric.weightGsm} GSM · {fabric.weave} · {fabric.season}
                      </span>
                      <span
                        className="suit-card__weave-chip"
                        title={fabric.name}
                        style={{
                          backgroundColor: fabric.baseColorHex,
                          backgroundImage: `url(${getFabricSwatchTextureUrl(fabric.weave)})`,
                          backgroundSize: 'cover',
                          backgroundBlendMode: 'multiply',
                        }}
                      />
                    </div>
                  </div>

                  <div className="suit-card__body">
                    <h2 className="suit-card__title">{preset.title}</h2>
                    <p className="suit-card__meta">{preset.subtitle}</p>
                    <p className="suit-card__meta">{fabric.composition}</p>

                    <div className="suit-card__price-row">
                      <div>
                        <div className="micro-label">Starting From</div>
                        <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
                          {formatPrice(fabric.baseSuitPriceDkk, currency)}
                        </strong>
                      </div>
                      <Link
                        to={`/design/suit?preset=${preset.id}`}
                        className="btn btn--primary btn--sm"
                      >
                        Customize This Suit
                        <ArrowRight size={13} strokeWidth={1.5} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};
