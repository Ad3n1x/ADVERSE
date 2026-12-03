import { z } from 'zod';

const assessmentSchema = z.object({
  domain: z.string().trim().min(3).max(2048),
});

export function registerDigitalRiskRoutes(app, {
  requireAuth, limitProvider, wrap, sendError, assessPublicDomain,
}) {
  app.post('/api/v1/digital-risk/assess', requireAuth, limitProvider, wrap(async (req, res) => {
    const parsed = assessmentSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'Enter a valid public domain to assess.', parsed.error.flatten());
    }
    let result;
    try {
      result = await assessPublicDomain(parsed.data.domain);
    } catch (error) {
      const message = String(error?.message || 'Domain assessment could not be completed.');
      return sendError(res, 400, 'INVALID_DOMAIN', message.slice(0, 240));
    }
    res.json({ data: result });
  }));
}
