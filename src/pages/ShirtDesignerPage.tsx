import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, FileText, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getFabricById, SHIRT_FABRICS } from '../data/fabrics';
import {
  createDefaultShirtConfig,
  SHIRT_BUTTON_OPTIONS,
  SHIRT_COLLAR_OPTIONS,
  SHIRT_CUFF_OPTIONS,
  SHIRT_FIT_OPTIONS,
  SHIRT_MONOGRAM_PLACEMENT_OPTIONS,
  SHIRT_PLACKET_OPTIONS,
  SHIRT_POCKET_OPTIONS,
} from '../data/options';
import {
  calculateShirtPrice,
  decodeSpecToConfig,
  encodeConfigToSpec,
  formatPrice,
} from '../services/pricing';
import { SuitScene } from '../three/SuitScene';
import type { CameraPreset, ShirtConfig } from '../types/configurator';
import { ConfiguratorLayout } from '../components/configurator/ConfiguratorLayout';
import { FabricSelector } from '../components/configurator/FabricSelector';
import { OptionGrid } from '../components/configurator/OptionGrid';
import { ViewportControls } from '../components/configurator/ViewportControls';
import { SummaryModal, type SummarySpecRow } from '../components/configurator/SummaryModal';
import { getFabricSwatchTextureUrl } from '../three/materials/pbrFabric';

const SHIRT_TABS = [
  { id: 'fabric', label: '1. Shirting' },
  { id: 'collar-cuff', label: '2. Collar & Cuff' },
  { id: 'details', label: '3. Fit & Monogram' },
];

const SHIRT_CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'full', label: 'Front' },
  { id: 'lapel', label: 'Collar Detail' },
  { id: 'back', label: 'Back' },
];

function initShirtConfig(searchParams: URLSearchParams): ShirtConfig {
  const spec = searchParams.get('spec');
  if (spec) {
    const decoded = decodeSpecToConfig<ShirtConfig>(spec);
    if (decoded && decoded.collar && decoded.cuff) {
      return decoded;
    }
  }
  const fabricId = searchParams.get('fabric');
  if (fabricId && getFabricById(fabricId)) {
    return createDefaultShirtConfig(fabricId);
  }
  return createDefaultShirtConfig();
}

export const ShirtDesignerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { currency, addToCart, saveUserDesign, fitProfiles } = useApp();

  const [config, setConfig] = useState<ShirtConfig>(() =>
    initShirtConfig(searchParams)
  );
  const [activeTab, setActiveTab] = useState('fabric');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('full');
  const [presetVersion, setPresetVersion] = useState(0);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const fabric = useMemo(
    () => getFabricById(config.fabricId) ?? SHIRT_FABRICS[0],
    [config.fabricId]
  );

  const breakdown = useMemo(() => calculateShirtPrice(config), [config]);

  const selectCamera = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setPresetVersion((v) => v + 1);
  };

  const shareUrl = useMemo(() => {
    const encoded = encodeConfigToSpec(config);
    const isHash = window.location.hostname.endsWith('github.io');
    return isHash
      ? `${window.location.origin}${window.location.pathname}#/design/shirt?spec=${encoded}`
      : `${window.location.origin}/design/shirt?spec=${encoded}`;
  }, [config]);

  const specRows: SummarySpecRow[] = useMemo(
    () => [
      { label: 'Shirting Cloth', value: `${fabric.name} (${fabric.mill})` },
      { label: 'Collar', value: config.collar.replace('-', ' ') },
      { label: 'Cuff', value: config.cuff.replace('-', ' ') },
      { label: 'Placket', value: config.placket.replace('-', ' ') },
      { label: 'Chest Pocket', value: config.pocket },
      { label: 'Silhouette Fit', value: config.fit },
      { label: 'Buttons', value: config.buttons.replace('-', ' ') },
      {
        label: 'Monogram',
        value:
          config.monogramPlacement === 'none' || !config.monogramText.trim()
            ? 'None'
            : `${config.monogramText.toUpperCase()} (${config.monogramPlacement})`,
      },
    ],
    [config, fabric]
  );

  const handleSave = () => {
    void saveUserDesign('shirt', config, breakdown.totalDkk);
  };

  const handleAddToCart = () => {
    addToCart({
      type: 'shirt',
      config: { ...config, id: `shirt-${Date.now()}` },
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
      </div>

      <SuitScene
        mode="shirt"
        shirtConfig={config}
        cameraPreset={cameraPreset}
        presetVersion={presetVersion}
      />

      <ViewportControls
        presets={SHIRT_CAMERA_PRESETS}
        activePreset={cameraPreset}
        onSelectPreset={selectCamera}
      />
    </>
  );

  const drawerContent = (
    <>
      {activeTab === 'fabric' && (
        <>
          <div className="field">
            <label className="field__label" htmlFor="shirt-design-name">
              Shirt Name
            </label>
            <input
              id="shirt-design-name"
              type="text"
              className="field__input"
              value={config.name}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, name: e.target.value }))
              }
            />
          </div>

          <FabricSelector
            fabrics={SHIRT_FABRICS}
            selectedFabricId={config.fabricId}
            onSelect={(fabricId) =>
              setConfig((prev) => ({ ...prev, fabricId }))
            }
            currency={currency}
            mode="shirt"
          />
        </>
      )}

      {activeTab === 'collar-cuff' && (
        <>
          <OptionGrid
            title="Collar Architecture"
            options={SHIRT_COLLAR_OPTIONS}
            value={config.collar}
            onChange={(collar) => {
              setConfig((prev) => ({ ...prev, collar }));
              selectCamera('lapel');
            }}
          />

          <OptionGrid
            title="Cuff Style"
            options={SHIRT_CUFF_OPTIONS}
            value={config.cuff}
            currency={currency}
            columns={3}
            onChange={(cuff) => {
              setConfig((prev) => ({ ...prev, cuff }));
              selectCamera('jacket');
            }}
          />

          <OptionGrid
            title="Front Placket"
            options={SHIRT_PLACKET_OPTIONS}
            value={config.placket}
            columns={3}
            onChange={(placket) => setConfig((prev) => ({ ...prev, placket }))}
          />

          <OptionGrid
            title="Chest Pocket"
            options={SHIRT_POCKET_OPTIONS}
            value={config.pocket}
            columns={3}
            onChange={(pocket) => setConfig((prev) => ({ ...prev, pocket }))}
          />
        </>
      )}

      {activeTab === 'details' && (
        <>
          <OptionGrid
            title="Torso Silhouette Fit"
            options={SHIRT_FIT_OPTIONS}
            value={config.fit}
            columns={3}
            onChange={(fit) => setConfig((prev) => ({ ...prev, fit }))}
          />

          <OptionGrid
            title="Mother-of-Pearl Buttons"
            options={SHIRT_BUTTON_OPTIONS}
            value={config.buttons}
            columns={3}
            onChange={(buttons) => setConfig((prev) => ({ ...prev, buttons }))}
          />

          <OptionGrid
            title="Monogram Placement"
            options={SHIRT_MONOGRAM_PLACEMENT_OPTIONS}
            value={config.monogramPlacement}
            currency={currency}
            onChange={(monogramPlacement) =>
              setConfig((prev) => ({ ...prev, monogramPlacement }))
            }
          />

          {config.monogramPlacement !== 'none' && (
            <div className="field">
              <label className="field__label" htmlFor="shirt-monogram">
                Monogram Initials (max 4 chars)
              </label>
              <input
                id="shirt-monogram"
                type="text"
                maxLength={4}
                className="field__input"
                placeholder="e.g. A.B."
                value={config.monogramText}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    monogramText: e.target.value.toUpperCase(),
                  }))
                }
              />
            </div>
          )}
        </>
      )}
    </>
  );

  const footer = (
    <>
      <div className="configurator__price-row">
        <div>
          <span className="micro-label">Made-to-Measure Shirt</span>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Two-ply Italian cotton · 3–4 weeks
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
        tabs={SHIRT_TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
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
