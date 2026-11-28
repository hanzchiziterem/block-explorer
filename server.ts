import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Google Geocoding API v4 REST endpoint
// Docs: https://developers.google.com/maps/documentation/geocoding/reference/rest/v4/geocode.address?utm_campaign=gmp_mcp_codeassist_v1_aistudio
const GEOCODE_V4_BASE_URL = 'https://geocode.googleapis.com/v4/geocode/address/';
const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
const GEOCODE_FIELD_MASK = [
  'results.placeId',
  'results.location',
  'results.formattedAddress',
  'results.granularity',
  'results.viewport',
  'results.bounds',
  'results.addressComponents',
  'results.postalAddress',
  'results.types',
  'results.plusCode',
].join(',');

function getMapsApiKey(): string {
  return (
    process.env.GOOGLE_MAPS_API_KEY?.trim() ||
    process.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ||
    ''
  );
}

function getBrowserMapsApiKey(): string {
  return (
    process.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ||
    process.env.GOOGLE_MAPS_API_KEY?.trim() ||
    ''
  );
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  // Runtime browser Maps JS API key configuration endpoint
  app.get('/api/maps-config', (_req: Request, res: Response) => {
    const apiKey = getBrowserMapsApiKey();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      apiKey,
      configured: Boolean(apiKey),
    });
  });

  // Server-side proxy for Google Geocoding API v4 (prevents CORS failures and keeps REST key handling safe)
  app.get('/api/geocode', async (req: Request, res: Response) => {
    const rawAddress = typeof req.query.address === 'string' ? req.query.address : '';
    const trimmedAddress = rawAddress.trim();

    if (!trimmedAddress) {
      res.status(400).json({
        errorCode: 'EMPTY_QUERY',
        message: 'Please enter a city, neighborhood, landmark, or address to search.',
      });
      return;
    }

    if (trimmedAddress.length > 400) {
      res.status(400).json({
        errorCode: 'INVALID_QUERY',
        message: 'Search query is too long. Please shorten your address query.',
      });
      return;
    }

    const apiKey = getMapsApiKey();
    if (!apiKey) {
      res.status(503).json({
        errorCode: 'MISSING_API_KEY',
        message:
          'Google Maps API key is not configured. Add VITE_GOOGLE_MAPS_API_KEY or GOOGLE_MAPS_API_KEY to your environment.',
      });
      return;
    }

    const languageCode =
      typeof req.query.languageCode === 'string' && /^[a-zA-Z-]{2,10}$/.test(req.query.languageCode)
        ? req.query.languageCode
        : 'en';

    const encodedAddress = encodeURIComponent(trimmedAddress);
    const targetUrl = `${GEOCODE_V4_BASE_URL}${encodedAddress}?languageCode=${encodeURIComponent(languageCode)}`;

    const upstreamHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': GEOCODE_FIELD_MASK,
      'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
    };

    // Forward Referer/Origin when available so referrer-restricted browser/demo keys can authenticate cleanly
    const incomingReferer =
      (typeof req.headers.referer === 'string' && req.headers.referer) ||
      (typeof req.headers.origin === 'string' && `${req.headers.origin}/`) ||
      process.env.APP_URL ||
      '';
    if (incomingReferer) {
      upstreamHeaders['Referer'] = incomingReferer;
    }

    try {
      const upstreamResponse = await fetch(targetUrl, {
        method: 'GET',
        headers: upstreamHeaders,
      });

      const responseText = await upstreamResponse.text();
      let payload: Record<string, unknown> = {};
      try {
        payload = responseText ? (JSON.parse(responseText) as Record<string, unknown>) : {};
      } catch {
        payload = {};
      }

      if (!upstreamResponse.ok) {
        const googleError = payload.error as
          | { code?: number; message?: string; status?: string }
          | undefined;
        const statusStr = googleError?.status || '';
        const googleMsg = googleError?.message || '';

        if (upstreamResponse.status === 429 || statusStr === 'RESOURCE_EXHAUSTED') {
          res.status(429).json({
            errorCode: 'QUOTA_EXCEEDED',
            status: 'RESOURCE_EXHAUSTED',
            message: 'Google Maps Geocoding API quota has been exceeded. Please try again later.',
          });
          return;
        }

        if (
          upstreamResponse.status === 401 ||
          upstreamResponse.status === 403 ||
          statusStr === 'PERMISSION_DENIED' ||
          statusStr === 'UNAUTHENTICATED'
        ) {
          res.status(upstreamResponse.status).json({
            errorCode: 'AUTH_ERROR',
            message:
              googleMsg ||
              'Google Geocoding API v4 request was denied. Verify your API key and confirm the Geocoding API is enabled.',
          });
          return;
        }

        res.status(upstreamResponse.status >= 500 ? 502 : upstreamResponse.status).json({
          errorCode: 'UPSTREAM_ERROR',
          message:
            googleMsg || `Geocoding request failed with status ${upstreamResponse.status}.`,
        });
        return;
      }

      const results = Array.isArray(payload.results) ? payload.results : [];
      if (results.length === 0) {
        res.status(404).json({
          errorCode: 'NOT_FOUND',
          message: `No geographic match found for "${trimmedAddress}". Try adding a city or country name.`,
        });
        return;
      }

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        results,
        query: trimmedAddress,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach Google Geocoding API v4.';
      res.status(502).json({
        errorCode: 'NETWORK_ERROR',
        message: `Network error contacting Google Geocoding service: ${message}`,
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Block Explorer server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Block Explorer server:', err);
  process.exit(1);
});
