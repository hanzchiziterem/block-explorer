export interface LatLng {
  lat: number;
  lng: number;
}

export interface ViewportBounds {
  low: {
    latitude: number;
    longitude: number;
  };
  high: {
    latitude: number;
    longitude: number;
  };
}

export interface GeocodeAddressComponent {
  longText: string;
  shortText: string;
  types: string[];
  languageCode?: string;
}

export interface GeocodePostalAddress {
  regionCode?: string;
  languageCode?: string;
  postalCode?: string;
  administrativeArea?: string;
  locality?: string;
  sublocality?: string;
  addressLines?: string[];
}

export interface GeocodePlusCode {
  globalCode?: string;
  compoundCode?: string;
}

export interface GeocodeResultV4 {
  placeId: string;
  location: {
    latitude: number;
    longitude: number;
  };
  granularity?: string;
  viewport?: ViewportBounds;
  bounds?: ViewportBounds;
  formattedAddress: string;
  postalAddress?: GeocodePostalAddress;
  addressComponents?: GeocodeAddressComponent[];
  types?: string[];
  plusCode?: GeocodePlusCode;
}

export interface LocalInsightDetail {
  morphology: string;
  primaryAxis: string;
  urbanEra: string;
  keyObservation: string;
}

export interface PresetDestination {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  geocodeQuery: string;
  defaultZoom: number;
  editorialHeadline: string;
  editorialDescription: string;
  urbanPlanningInsight: string;
  designHighlights: [string, string, string];
  localInsight: LocalInsightDetail;
}

export interface ActiveLocation {
  id: string;
  presetId: string | null;
  name: string;
  country: string;
  countryCode: string;
  formattedAddress: string;
  query: string;
  coordinates: LatLng;
  viewport?: ViewportBounds;
  recommendedZoom: number;
  placeId: string;
  granularity?: string;
  types: string[];
  plusCode?: GeocodePlusCode;
  addressComponents: GeocodeAddressComponent[];
  postalAddress?: GeocodePostalAddress;
  editorialHeadline: string;
  editorialDescription: string;
  urbanPlanningInsight: string;
  designHighlights: string[];
  localInsight: LocalInsightDetail | null;
  isCurated: boolean;
}

export interface RecentExpedition {
  id: string;
  presetId: string | null;
  name: string;
  formattedAddress: string;
  query: string;
  coordinates: LatLng;
  timestamp: number;
}

export type MapTypeOption = 'roadmap' | 'satellite' | 'terrain';

export type GeospatialErrorCode =
  | 'EMPTY_QUERY'
  | 'INVALID_QUERY'
  | 'MISSING_API_KEY'
  | 'QUOTA_EXCEEDED'
  | 'AUTH_ERROR'
  | 'NOT_FOUND'
  | 'NETWORK_ERROR'
  | 'UPSTREAM_ERROR'
  | 'MAP_INIT_ERROR'
  | 'UNKNOWN_ERROR';

export interface GeospatialErrorState {
  code: GeospatialErrorCode;
  message: string;
}
