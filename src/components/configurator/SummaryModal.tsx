import React, { useState } from 'react';
import { Bookmark, Check, Copy, ShoppingBag, X } from 'lucide-react';
import type { CurrencyCode } from '../../types/configurator';
import { formatPrice, type PriceBreakdown } from '../../services/pricing';

export interface SummarySpecRow {
  label: string;
  value: string;
}

interface SummaryModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  specs: SummarySpecRow[];
  breakdown: PriceBreakdown;
  currency: CurrencyCode;
  shareUrl: string;
  onClose: () => void;
  onSave: () => void;
  onAddToCart: () => void;
}

export const SummaryModal: React.FC<SummaryModalProps> = ({
  open,
  title,
  subtitle,
  specs,
  breakdown,
  currency,
  shareUrl,
  onClose,
  onSave,
  onAddToCart,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = () => {
    void navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card" role="dialog" aria-modal="true" aria-label="Garment specification summary">
        <div className="modal-card__header">
          <div>
            <span className="micro-label">Tailoring Dossier</span>
            <h2 className="display-title" style={{ fontSize: '1.85rem', marginTop: '4px' }}>
              {title}
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              {subtitle}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close summary">
            <X size={20} strokeWidth={1.25} />
          </button>
        </div>

        <div className="modal-card__body">
          <div>
            <div className="micro-label" style={{ marginBottom: '0.5rem' }}>
              Garment Specification
            </div>
            <table className="spec-table">
              <tbody>
                {specs.map((row) => (
                  <tr key={row.label}>
                    <th>{row.label}</th>
                    <td style={{ textTransform: 'capitalize' }}>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <div className="micro-label" style={{ marginBottom: '0.5rem' }}>
              Price Breakdown
            </div>
            <table className="spec-table">
              <tbody>
                {breakdown.items.map((item) => (
                  <tr key={item.label}>
                    <th>{item.label}</th>
                    <td>{formatPrice(item.amountDkk, currency)}</td>
                  </tr>
                ))}
                <tr>
                  <th>
                    <strong>Total Made-to-Measure</strong>
                  </th>
                  <td>
                    <strong style={{ fontSize: '1.05rem' }}>
                      {formatPrice(breakdown.totalDkk, currency)}
                    </strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="field">
            <label className="field__label">Shareable Configuration Link</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="field__input"
                value={shareUrl}
                readOnly
              />
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={handleCopy}
              >
                {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.25} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <button type="button" className="btn btn--outline" onClick={onSave}>
              <Bookmark size={14} strokeWidth={1.25} />
              Save to Archive
            </button>
            <button type="button" className="btn btn--primary" onClick={onAddToCart}>
              <ShoppingBag size={14} strokeWidth={1.25} />
              Add to Garment Bag
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
