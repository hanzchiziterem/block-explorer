import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  Map as GoogleMap,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import type { MapCameraChangedEvent } from '@vis.gl/react-google-maps';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import type {
  ActiveLocation,
  GeospatialErrorState,
  LatLng,
  MapTypeOption,
} from '../types/geospatial';
import { ActiveViewportCard } from './ActiveViewportCard';
import { CustomMapMarker } from './CustomMapMarker';
import { LocalInsightsPanel } from './LocalInsightsPanel';
import { MapTypeSelector } from './MapTypeSelector';

interface InteractiveMapProps {
  apiKey: string;
  isConfigLoading: boolean;
  activeLocation: ActiveLocation | null;
  pendingLocationName: string;
  isGeocoding: boolean;
  geocodeError: GeospatialErrorState | null;
  mapType: MapTypeOption;
  onChangeMapType: (mapType: MapTypeOption) => void;
  isInsightsOpen: boolean;
  onToggleInsights: () => void;
  onRetryInitialLoad: () => void;
}

interface MapCameraSyncProps {
  activeLocation: ActiveLocation | null;
}

const MapCameraSync: React.FC<MapCameraSyncProps> = ({ activeLocation }) => {
  const map = useMap();
  const lastLocationIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!map || !activeLocation) return;
    if (lastLocationIdRef.current === activeLocation.id) return;

    lastLocationIdRef.current = activeLocation.id;
    map.panTo(activeLocation.coordinates);
    map.setZoom(activeLocation.recommendedZoom);
  }, [map, activeLocation]);

  return null;
};

interface MapSurfaceProps {
  activeLocation: ActiveLocation | null;
  mapType: MapTypeOption;
  onViewportCenterChange: (center: LatLng) => void;
  onMarkerClick: () => void;
}

const MapSurface: React.FC<MapSurfaceProps> = ({
  activeLocation,
  mapType,
  onViewportCenterChange,
  onMarkerClick,
}) => {
  const loadingStatus = useApiLoadingStatus();

  const handleCameraChanged = useCallback(
    (ev: MapCameraChangedEvent) => {
      const { lat, lng } = ev.detail.center;
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        onViewportCenterChange({ lat, lng });
      }
    },
    [onViewportCenterChange],
  );

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#F1F5F9] p-6">
        <div className="max-w-md w-full bg-white border border-rose-200 rounded-xl p-6 shadow-sm text-center">
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h2 className="mt-3 text-[15px] font-bold text-[#0F172A]">
            Google Maps Initialization Failed
          </h2>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#475569]">
            {loadingStatus === APILoadingStatus.AUTH_FAILURE
              ? 'Google Maps Platform rejected the API key. Confirm your key is valid, unrestricted for this referrer, and has the Maps JavaScript API enabled.'
              : 'Unable to load the Google Maps JavaScript SDK. Verify network connectivity and try reloading.'}
          </p>
        </div>
      </div>
    );
  }

  if (!activeLocation) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#EBF3F8]">
        <div className="flex items-center gap-2.5 bg-white/95 border border-[#E2E8F0] rounded-lg px-4 py-2.5 shadow-sm text-[12.5px] font-medium text-[#475569]">
          <Loader2 className="w-4 h-4 animate-spin text-[#0F172A]" />
          <span>Geocoding destination via Google Maps Platform…</span>
        </div>
      </div>
    );
  }

  return (
    <GoogleMap
      defaultCenter={activeLocation.coordinates}
      defaultZoom={activeLocation.recommendedZoom}
      mapId="DEMO_MAP_ID"
      mapTypeId={mapType}
      gestureHandling="greedy"
      disableDefaultUI={true}
      streetViewControl={true}
      mapTypeControl={false}
      fullscreenControl={false}
      zoomControl={false}
      scaleControl={false}
      rotateControl={false}
      onCameraChanged={handleCameraChanged}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-full"
      style={{ width: '100%', height: '100%' }}
    >
      <MapCameraSync activeLocation={activeLocation} />
      <CustomMapMarker
        position={activeLocation.coordinates}
        title={activeLocation.formattedAddress}
        onClick={onMarkerClick}
      />
    </GoogleMap>
  );
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  apiKey,
  isConfigLoading,
  activeLocation,
  pendingLocationName,
  isGeocoding,
  geocodeError,
  mapType,
  onChangeMapType,
  isInsightsOpen,
  onToggleInsights,
  onRetryInitialLoad,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewportCoords, setViewportCoords] = useState<LatLng | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync ActiveViewportCard coordinates whenever activeLocation changes
  useEffect(() => {
    if (activeLocation?.coordinates) {
      setViewportCoords(activeLocation.coordinates);
    }
  }, [activeLocation?.id, activeLocation?.coordinates]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback gracefully if embedded iframe disallows native Fullscreen API
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  const displayName = activeLocation?.name || pendingLocationName;
  const displayCoords = viewportCoords || activeLocation?.coordinates || null;

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full bg-[#E6EFF5] overflow-hidden ${
        isFullscreen ? 'fixed inset-0 z-50' : ''
      }`}
    >
      {/* Missing API Key Configuration State */}
      {!isConfigLoading && !apiKey ? (
        <div className="w-full h-full flex items-center justify-center bg-[#F1F5F9] p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="mt-3 text-[16px] font-bold text-[#0F172A]">
              Google Maps API Key Required
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#475569]">
              Configure <code className="font-mono text-[#0F172A]">VITE_GOOGLE_MAPS_API_KEY</code>{' '}
              (and optionally <code className="font-mono text-[#0F172A]">GOOGLE_MAPS_API_KEY</code>{' '}
              for the server proxy) with the Maps JavaScript API and Geocoding API enabled.
            </p>
          </div>
        </div>
      ) : !activeLocation && geocodeError && !isGeocoding ? (
        <div className="w-full h-full flex items-center justify-center bg-[#F1F5F9] p-6">
          <div className="max-w-md w-full bg-white border border-rose-200 rounded-xl p-6 shadow-sm text-center">
            <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="mt-3 text-[15px] font-bold text-[#0F172A]">
              Unable to Resolve Initial Location
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#475569]">
              {geocodeError.message}
            </p>
            <button
              type="button"
              onClick={onRetryInitialLoad}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#0F172A] text-white text-[12px] font-semibold hover:bg-[#1E293B] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Geocoding</span>
            </button>
          </div>
        </div>
      ) : apiKey ? (
        <APIProvider apiKey={apiKey} libraries={['marker']} language="en">
          <MapSurface
            activeLocation={activeLocation}
            mapType={mapType}
            onViewportCenterChange={setViewportCoords}
            onMarkerClick={onToggleInsights}
          />
        </APIProvider>
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#EBF3F8]">
          <div className="flex items-center gap-2.5 bg-white/95 border border-[#E2E8F0] rounded-lg px-4 py-2.5 shadow-sm text-[12.5px] font-medium text-[#475569]">
            <Loader2 className="w-4 h-4 animate-spin text-[#0F172A]" />
            <span>Initializing Google Maps Platform…</span>
          </div>
        </div>
      )}

      {/* Top-Left: Active Viewport Card (hidden on tiny mobile when mobile header takes top-left, shown cleanly on md+ and positioned cleanly below mobile bar on small screens) */}
      <div className="absolute top-16 md:top-4 left-4 z-10 pointer-events-auto">
        <ActiveViewportCard
          locationName={displayName}
          coordinates={displayCoords}
          isLoading={isGeocoding}
        />
      </div>

      {/* Top-Right: Map Type Selector + Fullscreen Control */}
      <div className="absolute top-16 md:top-4 right-4 z-10 pointer-events-auto">
        <MapTypeSelector
          activeMapType={mapType}
          onChangeMapType={onChangeMapType}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
        />
      </div>

      {/* Bottom-Left: Local Insights Floating Control & Expandable Panel (positioned above Google logo to preserve ToS attribution) */}
      <div className="absolute bottom-7 left-4 z-10 pointer-events-auto">
        <LocalInsightsPanel
          location={activeLocation}
          isOpen={isInsightsOpen}
          onToggle={onToggleInsights}
        />
      </div>
    </div>
  );
};
