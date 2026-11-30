import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';

const spatialLayoutRateLimit = rateLimit({
  windowMs: 60_000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many 3D layout requests. Try again in one minute.' } },
});

const layoutSchema = z.object({
  nodes: z.array(z.object({
    id: z.string().trim().min(1).max(160),
    kind: z.string().trim().max(40).default('item'),
  })).min(1).max(160),
  links: z.array(z.object({
    source: z.string().trim().min(1).max(160),
    target: z.string().trim().min(1).max(160),
  })).max(500).default([]),
}).superRefine((value, context) => {
  const ids = new Set(value.nodes.map(node => node.id));
  if (ids.size !== value.nodes.length) {
    context.addIssue({ code: 'custom', message: 'Each map item must have a unique ID.' });
  }
});

function serviceUrl() {
  const value = String(process.env.INTELLIGENCE_SERVICE_URL || '').trim();
  if (!value) return '';
  return /^https?:\\/\\//i.test(value) ? value.replace(/\\/$/, '') : 'http://' + value.replace(/\\/$/, '');
}

export function registerSpatialRoutes(app, { requireAuth, limitProvider, wrap, sendError }) {
  app.post('/api/v1/spatial/layout', requireAuth, spatialLayoutRateLimit, limitProvider, wrap(async (req, res) => {
    const parsed = layoutSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return sendError(res, 400, 'INVALID_3D_MAP', 'The 3D map data is not valid.', parsed.error.flatten());
    }

    const baseUrl = serviceUrl();
    const serviceKey = String(process.env.INTELLIGENCE_SERVICE_KEY || '').trim();
    if (!baseUrl || !serviceKey) {
      return sendError(res, 503, '3D_ENGINE_NOT_READY', 'The Python 3D service is not connected yet. The 3D map can still be used without it.');
    }

    try {
      const response = await fetch(baseUrl + '/v1/layout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-ADVERSE-ENGINE-KEY': serviceKey,
        },
        body: JSON.stringify(parsed.data),
        signal: AbortSignal.timeout(90000),
      });
      if (!response.ok) {
        return sendError(res, 502, '3D_LAYOUT_FAILED', 'The 3D map could not be arranged. Please try again.');
      }
      const data = await response.json();
      res.json({ data });
    } catch (error) {
      console.warn('ADVERSE Python 3D service unavailable:', String(error?.message || error).slice(0, 180));
      return sendError(res, 503, '3D_ENGINE_UNAVAILABLE', 'The 3D map service is taking a break. Please try again shortly.');
    }
  }));
}
