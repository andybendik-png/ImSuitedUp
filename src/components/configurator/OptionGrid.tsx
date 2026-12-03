import React from 'react';
import type { OptionMeta } from '../../data/options';
import type { CurrencyCode } from '../../types/configurator';
import { formatPriceDelta } from '../../services/pricing';

interface OptionGridProps<T extends string> {
  title: string;
  options: OptionMeta<T>[];
  value: T;
  onChange: (value: T) => void;
  currency?: CurrencyCode;
  columns?: 2 | 3;
}

export function OptionGrid<T extends string>({
  title,
  options,
  value,
  onChange,
  currency = 'DKK',
  columns = 2,
}: OptionGridProps<T>): React.ReactElement {
  return (
    <div>
      <div className="configurator__section-header">
        <h3 className="configurator__section-title">{title}</h3>
      </div>
      <div className={`option-grid ${columns === 3 ? 'option-grid--3' : ''}`}>
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              className={`option-card ${selected ? 'option-card--selected' : ''}`}
              onClick={() => onChange(opt.value)}
            >
              <div className="option-card__top">
                <span className="option-card__label">{opt.label}</span>
                {opt.swatchHex && (
                  <span
                    className="option-card__swatch"
                    style={{ backgroundColor: opt.swatchHex }}
                  />
                )}
              </div>
              <span className="option-card__sub">{opt.subtitle}</span>
              {typeof opt.priceDeltaDkk === 'number' && opt.priceDeltaDkk > 0 && (
                <span className="option-card__delta">
                  {formatPriceDelta(opt.priceDeltaDkk, currency)}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
