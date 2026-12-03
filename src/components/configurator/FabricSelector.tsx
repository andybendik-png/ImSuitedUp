import React, { useMemo, useState } from 'react';
import type { Fabric, SeasonTag } from '../../types/fabric';
import type { CurrencyCode } from '../../types/configurator';
import { formatPrice } from '../../services/pricing';
import { getFabricSwatchTextureUrl } from '../../three/materials/pbrFabric';

interface FabricSelectorProps {
  fabrics: Fabric[];
  selectedFabricId: string;
  onSelect: (fabricId: string) => void;
  currency: CurrencyCode;
  mode: 'suit' | 'shirt';
}

const SEASON_FILTERS: Array<{ id: 'all' | SeasonTag; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'all-season', label: 'All-Season' },
  { id: 'summer', label: 'Summer' },
  { id: 'winter', label: 'Winter' },
  { id: 'formal', label: 'Formal' },
];

export const FabricSelector: React.FC<FabricSelectorProps> = ({
  fabrics,
  selectedFabricId,
  onSelect,
  currency,
  mode,
}) => {
  const [seasonFilter, setSeasonFilter] = useState<'all' | SeasonTag>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fabrics.filter((f) => {
      if (seasonFilter !== 'all' && f.season !== seasonFilter) return false;
      if (
        q &&
        !f.name.toLowerCase().includes(q) &&
        !f.mill.toLowerCase().includes(q) &&
        !f.weave.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [fabrics, seasonFilter, query]);

  const activeFabric =
    fabrics.find((f) => f.id === selectedFabricId) ?? fabrics[0];

  return (
    <div>
      <div className="configurator__section-header">
        <h3 className="configurator__section-title">Select Mill Cloth</h3>
        <span className="micro-label">{filtered.length} Fabrics</span>
      </div>

      <div className="field" style={{ marginBottom: '0.75rem' }}>
        <input
          type="search"
          className="field__input"
          placeholder="Filter by mill, weave, or color (e.g., Loro Piana, flannel)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="fabric-selector__filters">
        {SEASON_FILTERS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`fabric-selector__chip ${
              seasonFilter === s.id ? 'fabric-selector__chip--active' : ''
            }`}
            onClick={() => setSeasonFilter(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="fabric-selector__grid">
        {filtered.map((fabric) => {
          const isSelected = fabric.id === selectedFabricId;
          const priceDkk =
            mode === 'suit'
              ? fabric.baseSuitPriceDkk
              : fabric.baseShirtPriceDkk ?? 1299;
          const weaveUrl = getFabricSwatchTextureUrl(fabric.weave);

          return (
            <button
              key={fabric.id}
              type="button"
              className={`fabric-swatch-card ${
                isSelected ? 'fabric-swatch-card--selected' : ''
              }`}
              onClick={() => onSelect(fabric.id)}
              title={`${fabric.name} · ${fabric.weightGsm} GSM · ${fabric.weave}`}
            >
              <span
                className="fabric-swatch-card__circle"
                style={{
                  backgroundColor: fabric.baseColorHex,
                  backgroundImage: `url(${weaveUrl})`,
                  backgroundSize: 'cover',
                  backgroundBlendMode: 'multiply',
                }}
              />
              <span className="fabric-swatch-card__name">{fabric.name}</span>
              <span className="fabric-swatch-card__meta">
                {fabric.weightGsm} GSM · {formatPrice(priceDkk, currency)}
              </span>
            </button>
          );
        })}
      </div>

      {activeFabric && (
        <div className="fabric-selector__detail">
          <div>
            <div className="micro-label">Mill</div>
            <div>{activeFabric.mill}</div>
          </div>
          <div>
            <div className="micro-label">Weight & Weave</div>
            <div style={{ textTransform: 'capitalize' }}>
              {activeFabric.weightGsm} GSM · {activeFabric.weave}
            </div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <div className="micro-label">Composition</div>
            <div>{activeFabric.composition}</div>
          </div>
        </div>
      )}
    </div>
  );
};
