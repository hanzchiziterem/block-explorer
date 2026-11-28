import React from 'react';
import { X } from 'lucide-react';
import type {
  ActiveLocation,
  GeospatialErrorState,
  PresetDestination,
  RecentExpedition,
} from '../types/geospatial';
import { CoordinatesDisplay } from './CoordinatesDisplay';
import { DesignHighlights } from './DesignHighlights';
import { EditorialFocus } from './EditorialFocus';
import { LocationSearch } from './LocationSearch';
import { PresetDestinations } from './PresetDestinations';
import { RecentExpeditions } from './RecentExpeditions';
import { UrbanPlanningInsight } from './UrbanPlanningInsight';

interface EditorialSidebarProps {
  presets: PresetDestination[];
  activeLocation: ActiveLocation | null;
  pendingPreset: PresetDestination | null;
  loadingPresetId: string | null;
  isSearching: boolean;
  searchError: GeospatialErrorState | null;
  recentExpeditions: RecentExpedition[];
  onSearch: (query: string) => void;
  onDismissError: () => void;
  onSelectPreset: (preset: PresetDestination) => void;
  onSelectExpedition: (expedition: RecentExpedition) => void;
  onCloseMobileDrawer?: () => void;
}

export const EditorialSidebar: React.FC<EditorialSidebarProps> = ({
  presets,
  activeLocation,
  pendingPreset,
  loadingPresetId,
  isSearching,
  searchError,
  recentExpeditions,
  onSearch,
  onDismissError,
  onSelectPreset,
  onSelectExpedition,
  onCloseMobileDrawer,
}) => {
  // Show active location's editorial copy, or the pending preset's copy immediately while geocoding
  const headline =
    activeLocation?.editorialHeadline ??
    pendingPreset?.editorialHeadline ??
    'Geospatial Intelligence Ready';
  const description =
    activeLocation?.editorialDescription ??
    pendingPreset?.editorialDescription ??
    'Search any city, neighborhood, landmark, or address to inspect its coordinates and urban structure.';
  const insight =
    activeLocation?.urbanPlanningInsight ??
    pendingPreset?.urbanPlanningInsight ??
    'Select a curated preset destination or search a custom address to inspect spatial layout and urban morphology.';
  const highlights =
    activeLocation?.designHighlights ??
    pendingPreset?.designHighlights ??
    [];

  const activePresetId = activeLocation?.presetId ?? pendingPreset?.id ?? null;

  return (
    <aside
      aria-label="Block Explorer Editorial Sidebar"
      className="h-full w-full flex flex-col bg-[#F8FAFC] border-r border-[#E2E8F0] select-none md:select-auto"
    >
      {/* Application Header */}
      <header className="shrink-0 px-6 py-5 border-b border-[#E2E8F0] bg-white/75 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[19px] font-extrabold tracking-[-0.02em] text-[#0F172A] leading-none">
            BLOCK EXPLORER
          </h1>
          <p className="mt-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#94A3B8] uppercase">
            GEOSPATIAL INTELLIGENCE INTERFACE
          </p>
        </div>

        {onCloseMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            aria-label="Close editorial panel"
            className="md:hidden -mt-0.5 -mr-1.5 p-1.5 rounded-md text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </header>

      {/* Independent Scrollable Editorial Body */}
      <div className="flex-1 overflow-y-auto sidebar-scroll px-6 py-5 space-y-5">
        <LocationSearch
          isLoading={isSearching && !loadingPresetId}
          error={searchError}
          onSearch={onSearch}
          onDismissError={onDismissError}
        />

        <PresetDestinations
          presets={presets}
          activePresetId={activePresetId}
          loadingPresetId={loadingPresetId}
          disabled={isSearching}
          onSelectPreset={onSelectPreset}
        />

        <EditorialFocus
          headline={headline}
          description={description}
          isLoading={!activeLocation && !pendingPreset && isSearching}
        />

        <UrbanPlanningInsight
          insight={insight}
          isLoading={!activeLocation && !pendingPreset && isSearching}
        />

        {highlights.length > 0 && (
          <DesignHighlights
            highlights={highlights}
            isLoading={!activeLocation && !pendingPreset && isSearching}
          />
        )}

        <RecentExpeditions
          expeditions={recentExpeditions}
          activeLocationId={activeLocation?.id ?? null}
          onSelectExpedition={onSelectExpedition}
        />
      </div>

      {/* Pinned Retrieved Coordinates Footer */}
      <CoordinatesDisplay
        coordinates={activeLocation?.coordinates ?? null}
        isLoading={isSearching}
      />
    </aside>
  );
};
