import type { GeospatialErrorCode, GeospatialErrorState } from '../types/geospatial';

export class GeospatialServiceError extends Error {
  public readonly code: GeospatialErrorCode;

  constructor(code: GeospatialErrorCode, message: string) {
    super(message);
    this.name = 'GeospatialServiceError';
    this.code = code;
  }
}

export function normalizeGeospatialError(error: unknown): GeospatialErrorState {
  if (error instanceof GeospatialServiceError) {
    return {
      code: error.code,
      message: error.message,
    };
  }

  if (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) {
    return {
      code: 'NETWORK_ERROR',
      message: 'Network connectivity unavailable. Check your connection and try again.',
    };
  }

  if (error instanceof Error) {
    return {
      code: 'UNKNOWN_ERROR',
      message: error.message || 'An unexpected geospatial error occurred.',
    };
  }

  return {
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected geospatial error occurred.',
  };
}
