import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, FileText, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CURATED_SUITS } from '../data/collections';
import { getFabricById, SUIT_FABRICS } from '../data/fabrics';
import {
  BREAST_POCKET_OPTIONS,
  BUTTON_COLOR_OPTIONS,
  CLOSURE_OPTIONS,
  CONSTRUCTION_OPTIONS,
  createDefaultSuitConfig,
  HIP_POCKET_OPTIONS,
  LAPEL_STYLE_OPTIONS,
  LAPEL_WIDTH_OPTIONS,
  LINING_STYLE_OPTIONS,
  LINING_SWATCHES,
  MONOGRAM_COLORS,
  PIECE_COUNT_OPTIONS,
  SHOULDER_OPTIONS,
  SLEEVE_BUTTON_OPTIONS,
  TROUSER_CUFF_OPTIONS,
  TROUSER_FIT_OPTIONS,
  TROUSER_PLEAT_OPTIONS,
  TROUSER_WAISTBAND_OPTIONS,
  VENT_OPTIONS,
  WAISTCOAT_CLOSURE_OPTIONS,
  WAISTCOAT_LAPEL_OPTIONS,
} from '../data/options';
import {
  calculateSuitPrice,
  decodeSpecToConfig,
  encodeConfigToSpec,
  formatPrice,
} from '../services/pricing';
import { SuitScene } from '../three/SuitScene';
import type { CameraPreset, SuitConfig } from '../types/configurator';
import { ConfiguratorLayout } from '../components/configurator/ConfiguratorLayout';
import { FabricSelector } from '../components/configurator/FabricSelector';
import { OptionGrid } from '../components/configurator/OptionGrid';
import { ViewportControls } from '../components/configurator/ViewportControls';
import { RealModelView } from '../components/configurator/RealModelView';
import { SummaryModal, type SummarySpecRow } from '../components/configurator/SummaryModal';
import { getFabricSwatchTextureUrl } from '../three/materials/pbrFabric';

const SUIT_TABS = [
  { id: 'fabric', label: '1. Fabric' },
  { id: 'jacket', label: '2. Jacket' },
  { id: 'details', label: '3. Lining' },
  { id: 'trousers', label: '4. Trousers' },
];

const SUIT_CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'full', label: 'Full Suit' },
  { id: 'jacket', label: 'Jacket' },
  { id: 'lapel', label: 'Lapel' },
  { id: 'back', label: 'Back' },
  { id: 'lining', label: 'Lining' },
];

function initSuitConfig(searchParams: URLSearchParams): SuitConfig {
  const specParam = searchParams.get('spec');
  if (specParam) {
    const decoded = decodeSpecToConfig<SuitConfig>(specParam);
    if (decoded && decoded.jacket && decoded.trousers) {
      return decoded;
    }
  }

  const presetId = searchParams.get('preset');
  if (presetId) {
    const preset = CURATED_SUITS.find((p) => p.id === presetId);
    if (preset) {
      const base = createDefaultSuitConfig(preset.fabricId);
      return {
        ...base,
        ...preset.presetOverrides,
        fabricId: preset.fabricId,
        jacket: {
          ...base.jacket,
          ...(preset.presetOverrides.jacket ?? {}),
        },
        trousers: {
          ...base.trousers,
          ...(preset.presetOverrides.trousers ?? {}),
        },
        waistcoat: {
          closure: preset.presetOverrides.waistcoat?.closure ?? 'sb-5',
          lapel: preset.presetOverrides.waistcoat?.lapel ?? 'none',
        },
      };
    }
  }

  const fabricParam = searchParams.get('fabric');
  if (fabricParam && getFabricById(fabricParam)) {
    return createDefaultSuitConfig(fabricParam);
  }

  return createDefaultSuitConfig();
}

export const SuitDesignerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { currency, addToCart, saveUserDesign, fitProfiles } = useApp();

  const [config, setConfig] = useState<SuitConfig>(() =>
    initSuitConfig(searchParams)
  );
  const [activeTab, setActiveTab] = useState<string>('fabric');
  const [viewMode, setViewMode] = useState<'3d' | 'model'>('3d');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('full');
  const [presetVersion, setPresetVersion] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const fabric = useMemo(
    () => getFabricById(config.fabricId) ?? SUIT_FABRICS[0],
    [config.fabricId]
  );

  const breakdown = useMemo(() => calculateSuitPrice(config), [config]);

  const selectCamera = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setPresetVersion((v) => v + 1);
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === 'fabric') selectCamera('full');
    if (tabId === 'jacket') selectCamera('jacket');
    if (tabId === 'details') selectCamera('lining');
    if (tabId === 'trousers') selectCamera('full');
  };

  const shareUrl = useMemo(() => {
    const encoded = encodeConfigToSpec(config);
    const isHash = window.location.hostname.endsWith('github.io');
    return isHash
      ? `${window.location.origin}${window.location.pathname}#/design/suit?spec=${encoded}`
      : `${window.location.origin}/design/suit?spec=${encoded}`;
  }, [config]);

  const specRows: SummarySpecRow[] = useMemo(
    () => [
      { label: 'Fabric', value: `${fabric.name} (${fabric.mill})` },
      { label: 'Piece Count', value: config.pieceCount },
      { label: 'Construction', value: config.construction.replace('-', ' ') },
      { label: 'Closure', value: config.jacket.closure.toUpperCase() },
      {
        label: 'Lapel',
        value: `${config.jacket.lapelStyle} · ${config.jacket.lapelWidth}`,
      },
      { label: 'Shoulder', value: config.jacket.shoulder.replace('-', ' ') },
      { label: 'Vents', value: config.jacket.vents },
      {
        label: 'Pockets',
        value: `${config.jacket.hipPockets}${
          config.jacket.ticketPocket ? ' + ticket pocket' : ''
        }`,
      },
      { label: 'Sleeve Cuffs', value: config.jacket.sleeveButtons },
      { label: 'Lining', value: `${config.jacket.liningStyle} (${config.jacket.liningColorHex})` },
      {
        label: 'Monogram',
        value: config.jacket.monogramText.trim() || 'None',
      },
      {
        label: 'Trousers',
        value: `${config.trousers.fit} · ${config.trousers.pleats} · ${config.trousers.waistband} · ${config.trousers.cuff}`,
      },
    ],
    [config, fabric]
  );

  const handleSave = () => {
    void saveUserDesign('suit', config, breakdown.totalDkk);
  };

  const handleAddToCart = () => {
    addToCart({
      type: 'suit',
      config: { ...config, id: `suit-${Date.now()}` },
      unitPriceDkk: breakdown.totalDkk,
      quantity: 1,
      fitProfileId: fitProfiles[0]?.id ?? 'showroom-scan',
    });
    setSummaryOpen(false);
  };

  const viewport = (
    <>
      <div className="configurator__viewport-header">
        <div className="configurator__fabric-pill">
          <span
            className="configurator__fabric-dot"
            style={{
              backgroundColor: fabric.baseColorHex,
              backgroundImage: `url(${getFabricSwatchTextureUrl(fabric.weave)})`,
              backgroundSize: 'cover',
              backgroundBlendMode: 'multiply',
            }}
          />
          <div>
            <div className="configurator__fabric-title">{fabric.name}</div>
            <div className="configurator__fabric-sub">
              {fabric.mill} · {fabric.weightGsm} GSM · {fabric.weave}
            </div>
          </div>
        </div>

        <div className="viewport-mode-toggle" role="group" aria-label="Studio view mode">
          <button
            type="button"
            className={`viewport-mode-toggle__btn ${
              viewMode === '3d' ? 'viewport-mode-toggle__btn--active' : ''
            }`}
            onClick={() => setViewMode('3d')}
          >
            3D Sculpted
          </button>
          <button
            type="button"
            className={`viewport-mode-toggle__btn ${
              viewMode === 'model' ? 'viewport-mode-toggle__btn--active' : ''
            }`}
            onClick={() => setViewMode('model')}
          >
            Real Model
          </button>
        </div>
      </div>

      {viewMode === '3d' ? (
        <>
          <SuitScene
            mode="suit"
            suitConfig={config}
            cameraPreset={cameraPreset}
            presetVersion={presetVersion}
          />
          <ViewportControls
            presets={SUIT_CAMERA_PRESETS}
            activePreset={cameraPreset}
            onSelectPreset={selectCamera}
          />
        </>
      ) : (
        <RealModelView config={config} />
      )}
    </>
  );

  const drawerContent = (
    <>
      {activeTab === 'fabric' && (
        <>
          <div className="field">
            <label className="field__label" htmlFor="suit-design-name">
              Design Name
            </label>
            <input
              id="suit-design-name"
              type="text"
              className="field__input"
              value={config.name}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, name: e.target.value }))
              }
            />
          </div>

          <FabricSelector
            fabrics={SUIT_FABRICS}
            selectedFabricId={config.fabricId}
            onSelect={(fabricId) =>
              setConfig((prev) => ({ ...prev, fabricId }))
            }
            currency={currency}
            mode="suit"
          />

          <OptionGrid
            title="Piece Configuration"
            options={PIECE_COUNT_OPTIONS}
            value={config.pieceCount}
            currency={currency}
            onChange={(pieceCount) =>
              setConfig((prev) => ({ ...prev, pieceCount }))
            }
          />

          {config.pieceCount === '3-piece' && (
            <>
              <OptionGrid
                title="Waistcoat Closure"
                options={WAISTCOAT_CLOSURE_OPTIONS}
                value={config.waistcoat?.closure ?? 'sb-5'}
                onChange={(closure) =>
                  setConfig((prev) => ({
                    ...prev,
                    waistcoat: {
                      closure,
                      lapel: prev.waistcoat?.lapel ?? 'none',
                    },
                  }))
                }
              />
              <OptionGrid
                title="Waistcoat Lapel"
                options={WAISTCOAT_LAPEL_OPTIONS}
                value={config.waistcoat?.lapel ?? 'none'}
                columns={3}
                onChange={(lapel) =>
                  setConfig((prev) => ({
                    ...prev,
                    waistcoat: {
                      closure: prev.waistcoat?.closure ?? 'sb-5',
                      lapel,
                    },
                  }))
                }
              />
            </>
          )}

          <OptionGrid
            title="Internal Canvas Construction"
            options={CONSTRUCTION_OPTIONS}
            value={config.construction}
            currency={currency}
            onChange={(construction) =>
              setConfig((prev) => ({ ...prev, construction }))
            }
          />
        </>
      )}

      {activeTab === 'jacket' && (
        <>
          <OptionGrid
            title="Front Closure"
            options={CLOSURE_OPTIONS}
            value={config.jacket.closure}
            onChange={(closure) => {
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, closure },
              }));
              selectCamera('jacket');
            }}
          />

          <OptionGrid
            title="Lapel Style"
            options={LAPEL_STYLE_OPTIONS}
            value={config.jacket.lapelStyle}
            columns={3}
            onChange={(lapelStyle) => {
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, lapelStyle },
              }));
              selectCamera('lapel');
            }}
          />

          <OptionGrid
            title="Lapel Width"
            options={LAPEL_WIDTH_OPTIONS}
            value={config.jacket.lapelWidth}
            columns={3}
            onChange={(lapelWidth) => {
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, lapelWidth },
              }));
              selectCamera('lapel');
            }}
          />

          <OptionGrid
            title="Shoulder Architecture"
            options={SHOULDER_OPTIONS}
            value={config.jacket.shoulder}
            columns={3}
            onChange={(shoulder) =>
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, shoulder },
              }))
            }
          />

          <OptionGrid
            title="Hip Pockets"
            options={HIP_POCKET_OPTIONS}
            value={config.jacket.hipPockets}
            onChange={(hipPockets) =>
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, hipPockets },
              }))
            }
          />

          <div className="toggle-row">
            <div>
              <div className="option-card__label">Add Ticket Pocket</div>
              <div className="option-card__sub">
                Traditional right-hip pocket above main flap
              </div>
            </div>
            <input
              type="checkbox"
              checked={config.jacket.ticketPocket}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  jacket: { ...prev.jacket, ticketPocket: e.target.checked },
                }))
              }
            />
          </div>

          <OptionGrid
            title="Breast Pocket"
            options={BREAST_POCKET_OPTIONS}
            value={config.jacket.breastPocket}
            columns={3}
            onChange={(breastPocket) =>
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, breastPocket },
              }))
            }
          />

          <OptionGrid
            title="Back Vents"
            options={VENT_OPTIONS}
            value={config.jacket.vents}
            columns={3}
            onChange={(vents) => {
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, vents },
              }));
              selectCamera('back');
            }}
          />
        </>
      )}

      {activeTab === 'details' && (
        <>
          <OptionGrid
            title="Sleeve Cuffs & Buttonholes"
            options={SLEEVE_BUTTON_OPTIONS}
            value={config.jacket.sleeveButtons}
            currency={currency}
            columns={3}
            onChange={(sleeveButtons) =>
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, sleeveButtons },
              }))
            }
          />

          <OptionGrid
            title="Button Material"
            options={BUTTON_COLOR_OPTIONS}
            value={config.jacket.buttonColor}
            onChange={(buttonColor) =>
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, buttonColor },
              }))
            }
          />

          <OptionGrid
            title="Interior Lining Structure"
            options={LINING_STYLE_OPTIONS}
            value={config.jacket.liningStyle}
            columns={3}
            onChange={(liningStyle) => {
              setConfig((prev) => ({
                ...prev,
                jacket: { ...prev.jacket, liningStyle },
              }));
              selectCamera('lining');
            }}
          />

          <div>
            <div className="configurator__section-header">
              <h3 className="configurator__section-title">Bemberg Lining Shade</h3>
              <span className="micro-label">{config.jacket.liningColorHex}</span>
            </div>
            <div className="color-swatch-row">
              {LINING_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.name}
                  aria-label={sw.name}
                  className={`color-swatch-btn ${
                    config.jacket.liningColorHex === sw.hex
                      ? 'color-swatch-btn--active'
                      : ''
                  }`}
                  style={{ backgroundColor: sw.hex }}
                  onClick={() => {
                    setConfig((prev) => ({
                      ...prev,
                      jacket: { ...prev.jacket, liningColorHex: sw.hex },
                    }));
                    selectCamera('lining');
                  }}
                />
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="suit-monogram">
              Interior Monogram Embroidery (+150 DKK · max 18 chars)
            </label>
            <input
              id="suit-monogram"
              type="text"
              maxLength={18}
              className="field__input"
              placeholder="e.g. A. Bendik"
              value={config.jacket.monogramText}
              onChange={(e) => {
                setConfig((prev) => ({
                  ...prev,
                  jacket: { ...prev.jacket, monogramText: e.target.value },
                }));
                selectCamera('lining');
              }}
            />
          </div>

          <div>
            <div className="configurator__section-header">
              <h3 className="configurator__section-title">Monogram Thread</h3>
            </div>
            <div className="color-swatch-row">
              {MONOGRAM_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  aria-label={c.name}
                  className={`color-swatch-btn ${
                    config.jacket.monogramColorHex === c.hex
                      ? 'color-swatch-btn--active'
                      : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                  onClick={() => {
                    setConfig((prev) => ({
                      ...prev,
                      jacket: { ...prev.jacket, monogramColorHex: c.hex },
                    }));
                    selectCamera('lining');
                  }}
                />
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'trousers' && (
        <>
          <OptionGrid
            title="Trouser Silhouette Fit"
            options={TROUSER_FIT_OPTIONS}
            value={config.trousers.fit}
            columns={3}
            onChange={(fit) => {
              setConfig((prev) => ({
                ...prev,
                trousers: { ...prev.trousers, fit },
              }));
              selectCamera('trousers');
            }}
          />

          <OptionGrid
            title="Front Pleats"
            options={TROUSER_PLEAT_OPTIONS}
            value={config.trousers.pleats}
            columns={3}
            onChange={(pleats) => {
              setConfig((prev) => ({
                ...prev,
                trousers: { ...prev.trousers, pleats },
              }));
              selectCamera('trousers');
            }}
          />

          <OptionGrid
            title="Waistband Closure"
            options={TROUSER_WAISTBAND_OPTIONS}
            value={config.trousers.waistband}
            columns={3}
            onChange={(waistband) => {
              setConfig((prev) => ({
                ...prev,
                trousers: { ...prev.trousers, waistband },
              }));
              selectCamera('trousers');
            }}
          />

          <OptionGrid
            title="Hem Finishing"
            options={TROUSER_CUFF_OPTIONS}
            value={config.trousers.cuff}
            columns={3}
            onChange={(cuff) => {
              setConfig((prev) => ({
                ...prev,
                trousers: { ...prev.trousers, cuff },
              }));
              selectCamera('trousers');
            }}
          />

          <div className="toggle-row">
            <div>
              <div className="option-card__label">
                Add Extra Pair of Trousers (+35% base)
              </div>
              <div className="option-card__sub">
                Doubles suit longevity · +
                {formatPrice(Math.round(fabric.baseSuitPriceDkk * 0.35), currency)}
              </div>
            </div>
            <input
              type="checkbox"
              checked={config.trousers.extraPair}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  trousers: { ...prev.trousers, extraPair: e.target.checked },
                }))
              }
            />
          </div>
        </>
      )}
    </>
  );

  const footer = (
    <>
      <div className="configurator__price-row">
        <div>
          <span className="micro-label">Made-to-Measure Total</span>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Tailored in 4–5 weeks · Free alterations
          </div>
        </div>
        <div className="configurator__price-val">
          {formatPrice(breakdown.totalDkk, currency)}
        </div>
      </div>

      <div className="configurator__footer-actions">
        <button
          type="button"
          className="btn btn--outline btn--sm"
          onClick={() => setSummaryOpen(true)}
          title="View Full Specification & Share"
        >
          <FileText size={14} strokeWidth={1.25} />
          Specs
        </button>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          onClick={handleSave}
        >
          <Bookmark size={14} strokeWidth={1.25} />
          Save
        </button>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={handleAddToCart}
        >
          <ShoppingBag size={14} strokeWidth={1.25} />
          Add to Bag
        </button>
      </div>
    </>
  );

  return (
    <main className="page-main">
      <ConfiguratorLayout
        viewport={viewport}
        tabs={SUIT_TABS}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        drawerContent={drawerContent}
        footer={footer}
      />

      <SummaryModal
        open={summaryOpen}
        title={config.name}
        subtitle={`${fabric.name} · ${fabric.composition}`}
        specs={specRows}
        breakdown={breakdown}
        currency={currency}
        shareUrl={shareUrl}
        onClose={() => setSummaryOpen(false)}
        onSave={handleSave}
        onAddToCart={handleAddToCart}
      />
    </main>
  );
};
