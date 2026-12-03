import React from 'react';
import { getFabricById, SUIT_FABRICS } from '../../data/fabrics';
import type { SuitConfig } from '../../types/configurator';
import { assetUrl } from '../../utils/assets';
import { getFabricSwatchTextureUrl } from '../../three/materials/pbrFabric';

interface RealModelViewProps {
  config: SuitConfig;
}

/**
 * 2.5D Real Model Lookbook View:
 * Pairs our real studio photograph of a male model in a neutral tailored suit
 * with a live scanned-weave cloth preview, lining & monogram card, and bespoke
 * cut callouts so clients can inspect the garment on a real human silhouette.
 */
export const RealModelView: React.FC<RealModelViewProps> = ({ config }) => {
  const fabric = getFabricById(config.fabricId) ?? SUIT_FABRICS[0];
  const weaveUrl = getFabricSwatchTextureUrl(fabric.weave);

  return (
    <div className="real-model-view">
      <div className="real-model-view__stage">
        <img
          src={assetUrl('images/configurator/model-base.jpg')}
          alt="Studio model wearing tailored suit"
          className="real-model-view__photo"
        />

        {/* Subtle cloth color-grade cast over the garment silhouette region */}
        <div
          className="real-model-view__tint"
          style={{
            backgroundColor: fabric.baseColorHex,
          }}
        />

        {/* Live Cloth Macro Swatch & Lining Card */}
        <div className="real-model-view__macro-card">
          <div
            className="real-model-view__macro-swatch"
            style={{
              backgroundColor: fabric.baseColorHex,
              backgroundImage: `url(${weaveUrl})`,
              backgroundSize: 'cover',
              backgroundBlendMode: 'multiply',
            }}
          />
          <div className="real-model-view__macro-info">
            <span className="micro-label">Selected Cloth</span>
            <strong>{fabric.name}</strong>
            <span>
              {fabric.mill} · {fabric.weightGsm} GSM · {fabric.weave}
            </span>
          </div>
          <div className="real-model-view__lining-chip">
            <span
              className="real-model-view__lining-dot"
              style={{
                backgroundColor: config.jacket.liningColorHex,
                backgroundImage: `url(${assetUrl('textures/fabrics/satin/diff.jpg')})`,
                backgroundSize: 'cover',
                backgroundBlendMode: 'multiply',
              }}
            />
            <div>
              <div className="micro-label">Lining</div>
              <div style={{ fontSize: '11px', textTransform: 'capitalize' }}>
                {config.jacket.liningStyle}
                {config.jacket.monogramText.trim()
                  ? ` · "${config.jacket.monogramText.trim()}"`
                  : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Live Architectural Tailoring Callouts */}
        <div className="real-model-view__specs-bar">
          <span>{config.pieceCount}</span>
          <span>{config.construction.replace('-', ' ')}</span>
          <span>{config.jacket.closure.toUpperCase()}</span>
          <span>
            {config.jacket.lapelStyle} ({config.jacket.lapelWidth})
          </span>
          <span>{config.trousers.fit} trouser</span>
        </div>
      </div>
    </div>
  );
};
