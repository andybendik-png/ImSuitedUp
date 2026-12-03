import React from 'react';
import type { CameraPreset } from '../../types/configurator';
import './Configurator.css';

export interface ConfiguratorTab {
  id: string;
  label: string;
}

interface ConfiguratorLayoutProps {
  viewport: React.ReactNode;
  tabs: ConfiguratorTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  drawerContent: React.ReactNode;
  footer: React.ReactNode;
}

export const ConfiguratorLayout: React.FC<ConfiguratorLayoutProps> = ({
  viewport,
  tabs,
  activeTab,
  onTabChange,
  drawerContent,
  footer,
}) => {
  return (
    <div className="configurator">
      <section className="configurator__viewport" aria-label="3D Garment Studio">
        <div className="configurator__canvas-wrap">{viewport}</div>
      </section>

      <aside className="configurator__drawer" aria-label="Customization controls">
        <div className="configurator__tabs" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`configurator__tab ${
                activeTab === tab.id ? 'configurator__tab--active' : ''
              }`}
              onClick={() => onTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="configurator__body">{drawerContent}</div>

        <div className="configurator__footer">{footer}</div>
      </aside>
    </div>
  );
};

export type { CameraPreset };
