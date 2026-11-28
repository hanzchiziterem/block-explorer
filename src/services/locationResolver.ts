import { matchPresetByQueryOrAddress } from '../data/presets';
import type {
  ActiveLocation,
  GeocodeAddressComponent,
  GeocodeResultV4,
  PresetDestination,
} from '../types/geospatial';
import { calculateViewportSpanKm, inferZoomFromGeocode } from '../utils/coordinates';

function findComponent(
  components: GeocodeAddressComponent[] | undefined,
  type: string,
): GeocodeAddressComponent | undefined {
  return components?.find((comp) => comp.types?.includes(type));
}

function formatPlaceTypeLabel(rawType: string): string {
  return rawType
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function formatGranularityLabel(granularity?: string): string {
  switch (granularity) {
    case 'ROOFTOP':
      return 'Rooftop precision';
    case 'RANGE_INTERPOLATED':
      return 'Interpolated street segment';
    case 'GEOMETRIC_CENTER':
      return 'Geometric center';
    case 'APPROXIMATE':
      return 'Approximate regional area';
    default:
      return 'Geocoded coordinate';
  }
}

function deriveDisplayName(result: GeocodeResultV4, fallbackQuery: string): string {
  const components = result.addressComponents;
  const preferred =
    findComponent(components, 'neighborhood') ||
    findComponent(components, 'sublocality_level_1') ||
    findComponent(components, 'sublocality') ||
    findComponent(components, 'locality') ||
    findComponent(components, 'administrative_area_level_2') ||
    findComponent(components, 'administrative_area_level_1') ||
    findComponent(components, 'country');

  if (preferred?.longText) {
    return preferred.longText;
  }

  if (result.postalAddress?.locality) {
    return result.postalAddress.locality;
  }

  const firstSegment = result.formattedAddress?.split(',')[0]?.trim();
  return firstSegment || fallbackQuery;
}

/**
 * Combines a live Google Geocoding API v4 result with curated editorial metadata
 * (when matching one of the preset destinations) or a strictly factual fallback
 * derived exclusively from the geocoding response for arbitrary locations.
 */
export function buildActiveLocation(
  result: GeocodeResultV4,
  query: string,
  explicitPreset?: PresetDestination,
): ActiveLocation {
  const matchedPreset =
    explicitPreset || matchPresetByQueryOrAddress(query, result.formattedAddress || '');

  const coordinates = {
    lat: result.location.latitude,
    lng: result.location.longitude,
  };

  const countryComp = findComponent(result.addressComponents, 'country');
  const adminComp = findComponent(result.addressComponents, 'administrative_area_level_1');
  const localityComp = findComponent(result.addressComponents, 'locality');

  const country = matchedPreset?.country || countryComp?.longText || 'International';
  const countryCode =
    matchedPreset?.countryCode ||
    countryComp?.shortText ||
    result.postalAddress?.regionCode ||
    '—';

  if (matchedPreset) {
    return {
      id: `${matchedPreset.id}:${result.placeId || query}`,
      presetId: matchedPreset.id,
      name: matchedPreset.name,
      country: matchedPreset.country,
      countryCode: matchedPreset.countryCode,
      formattedAddress: result.formattedAddress || matchedPreset.geocodeQuery,
      query,
      coordinates,
      viewport: result.viewport,
      recommendedZoom: matchedPreset.defaultZoom,
      placeId: result.placeId || '',
      granularity: result.granularity,
      types: result.types || [],
      plusCode: result.plusCode,
      addressComponents: result.addressComponents || [],
      postalAddress: result.postalAddress,
      editorialHeadline: matchedPreset.editorialHeadline,
      editorialDescription: matchedPreset.editorialDescription,
      urbanPlanningInsight: matchedPreset.urbanPlanningInsight,
      designHighlights: [...matchedPreset.designHighlights],
      localInsight: matchedPreset.localInsight,
      isCurated: true,
    };
  }

  // Factual fallback for arbitrary geocoded searches (never fabricates historical facts)
  const displayName = deriveDisplayName(result, query);
  const primaryTypes = (result.types || [])
    .filter((t) => t !== 'political')
    .slice(0, 3)
    .map(formatPlaceTypeLabel);
  const typeSummary = primaryTypes.length > 0 ? primaryTypes.join(', ') : 'Geographic Location';

  const span = calculateViewportSpanKm(result.viewport);
  const granularityLabel = formatGranularityLabel(result.granularity);

  const regionTrail = [localityComp?.longText, adminComp?.longText, countryComp?.longText]
    .filter((v, idx, arr): v is string => Boolean(v) && arr.indexOf(v) === idx)
    .join(', ');

  const highlights: string[] = [
    `Classification: ${typeSummary}`,
    `Spatial precision: ${granularityLabel}`,
  ];

  if (span) {
    highlights.push(`Viewport footprint: ~${span.eastWestKm} km × ${span.northSouthKm} km`);
  } else if (result.plusCode?.globalCode) {
    highlights.push(`Open Location Code: ${result.plusCode.globalCode}`);
  } else if (regionTrail) {
    highlights.push(`Administrative context: ${regionTrail}`);
  }

  return {
    id: `custom:${result.placeId || query.toLowerCase()}`,
    presetId: null,
    name: displayName,
    country,
    countryCode,
    formattedAddress: result.formattedAddress || query,
    query,
    coordinates,
    viewport: result.viewport,
    recommendedZoom: inferZoomFromGeocode(result.viewport, result.granularity, result.types),
    placeId: result.placeId || '',
    granularity: result.granularity,
    types: result.types || [],
    plusCode: result.plusCode,
    addressComponents: result.addressComponents || [],
    postalAddress: result.postalAddress,
    editorialHeadline: `${displayName} — Geocoded Spatial Profile`,
    editorialDescription: `Resolved via Google Geocoding API v4 to ${result.formattedAddress}. No curated editorial dossier is stored for this location; verified geospatial attributes are displayed below.`,
    urbanPlanningInsight: span
      ? `The resolved geographic viewport covers approximately ${span.eastWestKm} km east–west by ${span.northSouthKm} km north–south at ${granularityLabel.toLowerCase()}. Switch between Road, Satellite, and Terrain layers to inspect block geometry and topography.`
      : `Resolved at ${granularityLabel.toLowerCase()} within ${regionTrail || result.formattedAddress}. Switch between Road, Satellite, and Terrain layers to inspect local street fabric and elevation.`,
    designHighlights: highlights,
    localInsight: null,
    isCurated: false,
  };
}
