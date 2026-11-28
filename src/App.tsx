import { useCallback, useEffect, useRef, useState } from 'react';
import { ApplicationLayout } from './components/ApplicationLayout';
import { EditorialSidebar } from './components/EditorialSidebar';
import { InteractiveMap } from './components/InteractiveMap';
import { QuotaBanner } from './components/QuotaBanner';
import {
  DEFAULT_PRESET_ID,
  PRESET_DESTINATIONS,
  findPresetById,
} from './data/presets';
import { geocodeAddressV4, resolveMapsApiKey } from './services/geocodingService';
import { buildActiveLocation } from './services/locationResolver';
import type {
  ActiveLocation,
  GeospatialErrorState,
  MapTypeOption,
  PresetDestination,
  RecentExpedition,
} from './types/geospatial';
import { normalizeGeospatialError } from './utils/errors';

const MAX_RECENT_EXPEDITIONS = 6;

export default function App() {
  const defaultPreset = findPresetById(DEFAULT_PRESET_ID) ?? PRESET_DESTINATIONS[0];

  const [mapsApiKey, setMapsApiKey] = useState<string>('');
  const [isConfigLoading, setIsConfigLoading] = useState<boolean>(true);
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);

  const [activeLocation, setActiveLocation] = useState<ActiveLocation | null>(null);
  const [pendingPreset, setPendingPreset] = useState<PresetDestination | null>(defaultPreset);
  const [loadingPresetId, setLoadingPresetId] = useState<string | null>(defaultPreset.id);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<GeospatialErrorState | null>(null);

  const [recentExpeditions, setRecentExpeditions] = useState<RecentExpedition[]>([]);
  const [mapType, setMapType] = useState<MapTypeOption>('roadmap');
  const [isInsightsOpen, setIsInsightsOpen] = useState<boolean>(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Listen for global Google Maps Platform quota-exceeded events (Tier 1 & Tier 2)
  useEffect(() => {
    const handleQuotaExceeded = () => {
      setQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const recordExpedition = useCallback((location: ActiveLocation) => {
    setRecentExpeditions((prev) => {
      const nextEntry: RecentExpedition = {
        id: location.id,
        presetId: location.presetId,
        name: location.name,
        formattedAddress: location.formattedAddress,
        query: location.query,
        coordinates: location.coordinates,
        timestamp: Date.now(),
      };
      const filtered = prev.filter(
        (item) =>
          item.id !== nextEntry.id &&
          item.formattedAddress.toLowerCase() !== nextEntry.formattedAddress.toLowerCase(),
      );
      return [nextEntry, ...filtered].slice(0, MAX_RECENT_EXPEDITIONS);
    });
  }, []);

  const executeGeocode = useCallback(
    async (query: string, explicitPreset?: PresetDestination) => {
      const trimmed = query.trim();
      if (!trimmed) {
        setSearchError({
          code: 'EMPTY_QUERY',
          message: 'Please enter a city, neighborhood, landmark, or address to search.',
        });
        return;
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsSearching(true);
      setSearchError(null);
      setLoadingPresetId(explicitPreset?.id ?? null);
      if (explicitPreset) {
        setPendingPreset(explicitPreset);
      }

      try {
        const { result } = await geocodeAddressV4(trimmed, {
          signal: controller.signal,
        });
        const resolvedLocation = buildActiveLocation(result, trimmed, explicitPreset);

        setActiveLocation(resolvedLocation);
        setPendingPreset(null);
        recordExpedition(resolvedLocation);
        setIsMobileDrawerOpen(false);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setSearchError(normalizeGeospatialError(err));
      } finally {
        if (abortControllerRef.current === controller) {
          setIsSearching(false);
          setLoadingPresetId(null);
        }
      }
    },
    [recordExpedition],
  );

  // Resolve browser Maps JS API key and load default destination (Buenos Aires) via Geocoding API v4
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const key = await resolveMapsApiKey();
      if (!active) return;
      setMapsApiKey(key);
      setIsConfigLoading(false);
      await executeGeocode(defaultPreset.geocodeQuery, defaultPreset);
    }

    void bootstrap();

    return () => {
      active = false;
      abortControllerRef.current?.abort();
    };
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = useCallback(
    (query: string) => {
      void executeGeocode(query);
    },
    [executeGeocode],
  );

  const handleSelectPreset = useCallback(
    (preset: PresetDestination) => {
      void executeGeocode(preset.geocodeQuery, preset);
    },
    [executeGeocode],
  );

  const handleSelectExpedition = useCallback(
    (expedition: RecentExpedition) => {
      const preset = findPresetById(expedition.presetId);
      void executeGeocode(expedition.query, preset);
    },
    [executeGeocode],
  );

  const handleRetryInitialLoad = useCallback(() => {
    const target = pendingPreset ?? defaultPreset;
    void executeGeocode(target.geocodeQuery, target);
  }, [defaultPreset, executeGeocode, pendingPreset]);

  const activeName = activeLocation?.name ?? pendingPreset?.name ?? defaultPreset.name;

  return (
    <ApplicationLayout
      topBanner={
        <QuotaBanner
          visible={quotaExceeded}
          onDismiss={() => setQuotaExceeded(false)}
        />
      }
      mobileLocationLabel={activeName}
      isMobileDrawerOpen={isMobileDrawerOpen}
      onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
      onCloseMobileDrawer={() => setIsMobileDrawerOpen(false)}
      sidebar={
        <EditorialSidebar
          presets={PRESET_DESTINATIONS}
          activeLocation={activeLocation}
          pendingPreset={pendingPreset}
          loadingPresetId={loadingPresetId}
          isSearching={isSearching}
          searchError={searchError}
          recentExpeditions={recentExpeditions}
          onSearch={handleSearch}
          onDismissError={() => setSearchError(null)}
          onSelectPreset={handleSelectPreset}
          onSelectExpedition={handleSelectExpedition}
          onCloseMobileDrawer={() => setIsMobileDrawerOpen(false)}
        />
      }
      mapCanvas={
        <InteractiveMap
          apiKey={mapsApiKey}
          isConfigLoading={isConfigLoading}
          activeLocation={activeLocation}
          pendingLocationName={activeName}
          isGeocoding={isSearching}
          geocodeError={searchError}
          mapType={mapType}
          onChangeMapType={setMapType}
          isInsightsOpen={isInsightsOpen}
          onToggleInsights={() => setIsInsightsOpen((prev) => !prev)}
          onRetryInitialLoad={handleRetryInitialLoad}
        />
      }
    />
  );
}
