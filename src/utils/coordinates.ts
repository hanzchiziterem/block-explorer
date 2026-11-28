import type { LatLng, ViewportBounds } from '../types/geospatial';

/**
 * Formats coordinates in signed decimal notation matching the sidebar footer:
 * e.g. "-34.603674, -58.382121"
 */
export function formatDecimalCoordinates(coords: LatLng, decimals = 6): string {
  return `${coords.lat.toFixed(decimals)}, ${coords.lng.toFixed(decimals)}`;
}

/**
 * Formats coordinates in hemisphere degree notation matching the map viewport card:
 * e.g. "34.6037° S, 58.3821° W"
 */
export function formatHemisphereCoordinates(coords: LatLng, decimals = 4): string {
  const latHemisphere = coords.lat >= 0 ? 'N' : 'S';
  const lngHemisphere = coords.lng >= 0 ? 'E' : 'W';
  return `${Math.abs(coords.lat).toFixed(decimals)}° ${latHemisphere}, ${Math.abs(coords.lng).toFixed(decimals)}° ${lngHemisphere}`;
}

/**
 * Estimates the physical N-S and E-W span of a Geocoding v4 viewport bounding box in km.
 */
export function calculateViewportSpanKm(viewport?: ViewportBounds): {
  northSouthKm: number;
  eastWestKm: number;
} | null {
  if (!viewport?.low || !viewport?.high) return null;

  const latDelta = Math.abs(viewport.high.latitude - viewport.low.latitude);
  const lngDelta = Math.abs(viewport.high.longitude - viewport.low.longitude);
  const midLatRad = (((viewport.low.latitude + viewport.high.latitude) / 2) * Math.PI) / 180;

  const northSouthKm = latDelta * 111.32;
  const eastWestKm = lngDelta * 111.32 * Math.cos(midLatRad);

  if (!Number.isFinite(northSouthKm) || !Number.isFinite(eastWestKm)) {
    return null;
  }

  return {
    northSouthKm: Number(northSouthKm.toFixed(2)),
    eastWestKm: Number(eastWestKm.toFixed(2)),
  };
}

/**
 * Chooses an appropriate urban exploration zoom level from a Geocoding v4 viewport or granularity.
 */
export function inferZoomFromGeocode(
  viewport?: ViewportBounds,
  granularity?: string,
  types?: string[],
): number {
  if (granularity === 'ROOFTOP' || granularity === 'RANGE_INTERPOLATED') {
    return 17;
  }

  const span = calculateViewportSpanKm(viewport);
  if (span) {
    const maxSpan = Math.max(span.northSouthKm, span.eastWestKm);
    if (maxSpan <= 0.6) return 17;
    if (maxSpan <= 1.8) return 16;
    if (maxSpan <= 4.5) return 15;
    if (maxSpan <= 12) return 14;
    if (maxSpan <= 35) return 13;
    if (maxSpan <= 90) return 11;
    if (maxSpan <= 300) return 9;
    return 6;
  }

  if (types?.includes('neighborhood') || types?.includes('sublocality')) return 15;
  if (types?.includes('locality')) return 14;
  if (types?.includes('country')) return 5;
  return 14;
}
