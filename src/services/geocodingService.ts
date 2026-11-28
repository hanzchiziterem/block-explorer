import type { GeocodeResultV4 } from '../types/geospatial';
import { GeospatialServiceError } from '../utils/errors';

interface GeocodeProxyResponse {
  results?: GeocodeResultV4[];
  query?: string;
  errorCode?: string;
  status?: string;
  message?: string;
}

interface MapsConfigResponse {
  apiKey?: string;
  configured?: boolean;
}

/**
 * Session-scoped in-memory cache of resolved Geocoding v4 results to avoid
 * redundant upstream requests when switching between already-visited presets
 * or recent expeditions. Never persisted long-term.
 */
const sessionGeocodeCache: Record<string, GeocodeResultV4> = {};

function normalizeCacheKey(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ');
}

function dispatchQuotaExceededEvent(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

/**
 * Resolves the browser Google Maps JavaScript API key from Vite env or runtime config endpoint.
 */
export async function resolveMapsApiKey(): Promise<string> {
  const buildTimeKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
  if (buildTimeKey) {
    return buildTimeKey;
  }

  try {
    const res = await fetch('/api/maps-config', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return '';
    }
    const data = (await res.json()) as MapsConfigResponse;
    return data.apiKey?.trim() || '';
  } catch {
    return '';
  }
}

/**
 * Forward-geocodes a location query through the server-side Google Geocoding API v4 proxy
 * (https://geocode.googleapis.com/v4/geocode/address/).
 */
export async function geocodeAddressV4(
  query: string,
  options?: { bypassCache?: boolean; signal?: AbortSignal },
): Promise<{ result: GeocodeResultV4; fromCache: boolean }> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new GeospatialServiceError(
      'EMPTY_QUERY',
      'Enter a city, neighborhood, landmark, or street address to search.',
    );
  }

  const cacheKey = normalizeCacheKey(trimmed);
  if (!options?.bypassCache && sessionGeocodeCache[cacheKey]) {
    return {
      result: sessionGeocodeCache[cacheKey],
      fromCache: true,
    };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new GeospatialServiceError(
      'NETWORK_ERROR',
      'You appear to be offline. Reconnect to the internet to search locations.',
    );
  }

  let response: Response;
  try {
    response = await fetch(
      `/api/geocode?address=${encodeURIComponent(trimmed)}&languageCode=en`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: options?.signal,
      },
    );
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new GeospatialServiceError(
      'NETWORK_ERROR',
      'Unable to connect to the geocoding service. Check your network connection.',
    );
  }

  let data: GeocodeProxyResponse = {};
  try {
    data = (await response.json()) as GeocodeProxyResponse;
  } catch {
    data = {};
  }

  // Tier 2 Quota Detection (Google Maps Platform Demo Key handling)
  if (
    response.status === 429 ||
    data.errorCode === 'QUOTA_EXCEEDED' ||
    data.status === 'RESOURCE_EXHAUSTED'
  ) {
    dispatchQuotaExceededEvent();
    throw new GeospatialServiceError(
      'QUOTA_EXCEEDED',
      data.message || 'Google Maps Geocoding API quota exceeded. Please try again later.',
    );
  }

  if (!response.ok) {
    if (data.errorCode === 'MISSING_API_KEY') {
      throw new GeospatialServiceError(
        'MISSING_API_KEY',
        data.message ||
          'Google Maps API key is missing. Configure VITE_GOOGLE_MAPS_API_KEY or GOOGLE_MAPS_API_KEY.',
      );
    }

    if (response.status === 401 || response.status === 403 || data.errorCode === 'AUTH_ERROR') {
      throw new GeospatialServiceError(
        'AUTH_ERROR',
        data.message ||
          'Google Maps API authentication failed. Verify your API key restrictions and enabled APIs.',
      );
    }

    if (response.status === 404 || data.errorCode === 'NOT_FOUND') {
      throw new GeospatialServiceError(
        'NOT_FOUND',
        data.message || `No location found for "${trimmed}". Try a more specific place name.`,
      );
    }

    throw new GeospatialServiceError(
      'UPSTREAM_ERROR',
      data.message || `Geocoding failed with status ${response.status}.`,
    );
  }

  const firstResult = data.results?.[0];
  if (
    !firstResult ||
    typeof firstResult.location?.latitude !== 'number' ||
    typeof firstResult.location?.longitude !== 'number'
  ) {
    throw new GeospatialServiceError(
      'NOT_FOUND',
      `No coordinates returned for "${trimmed}". Try refining your query.`,
    );
  }

  sessionGeocodeCache[cacheKey] = firstResult;

  return {
    result: firstResult,
    fromCache: false,
  };
}
