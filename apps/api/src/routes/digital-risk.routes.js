import { z } from 'zod';

const assessmentSchema = z.object({
  domain: z.string().trim().min(3).max(2048),
});

function serializeAssessment(record) {
  return {
    id: String(record.id || record._id),
    domain: record.domain,
    assessedAt: record.assessedAt,
    findings: record.findings || [],
    providers: record.providers || [],
    coverage: record.coverage || '',
    limitations: record.limitations || [],
  };
}

export function registerDigitalRiskRoutes(app, {
  requireAuth, limitProvider, wrap, sendError, assessPublicDomain,
  DigitalRiskAssessment, isDb, memory, id,
}) {
  app.get('/api/v1/digital-risk/assessments', requireAuth, limitProvider, wrap(async (req, res) => {
    const records = isDb()
      ? await DigitalRiskAssessment.find({ userId: req.user.id }).sort({ assessedAt: -1 }).limit(50).lean()
      : [...memory.digitalRiskAssessments.values()]
        .filter(item => item.userId === req.user.id)
        .sort((a, b) => new Date(b.assessedAt) - new Date(a.assessedAt))
        .slice(0, 50);
    res.json({ data: records.map(serializeAssessment), meta: { limit: 50 } });
  }));

  app.get('/api/v1/digital-risk/assessments/:id', requireAuth, limitProvider, wrap(async (req, res) => {
    const record = isDb()
      ? await DigitalRiskAssessment.findOne({ _id: req.params.id, userId: req.user.id }).lean()
      : memory.digitalRiskAssessments.get(req.params.id);
    if (!record || record.userId !== req.user.id) {
      return sendError(res, 404, 'ASSESSMENT_NOT_FOUND', 'Assessment not found.');
    }
    res.json({ data: serializeAssessment(record) });
  }));

  app.delete('/api/v1/digital-risk/assessments/:id', requireAuth, limitProvider, wrap(async (req, res) => {
    if (isDb()) {
      const result = await DigitalRiskAssessment.deleteOne({ _id: req.params.id, userId: req.user.id });
      if (!result.deletedCount) return sendError(res, 404, 'ASSESSMENT_NOT_FOUND', 'Assessment not found.');
    } else {
      const record = memory.digitalRiskAssessments.get(req.params.id);
      if (!record || record.userId !== req.user.id) {
        return sendError(res, 404, 'ASSESSMENT_NOT_FOUND', 'Assessment not found.');
      }
      memory.digitalRiskAssessments.delete(req.params.id);
    }
    res.status(204).end();
  }));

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

    const record = {
      id: id(),
      userId: req.user.id,
      domain: result.domain,
      assessedAt: new Date(result.assessedAt),
      findings: result.findings,
      providers: result.providers,
      coverage: result.coverage,
      limitations: result.limitations,
    };
    let saved;
    if (isDb()) {
      const document = await DigitalRiskAssessment.create(record);
      saved = { ...document.toObject(), id: String(document._id) };
    } else {
      memory.digitalRiskAssessments.set(record.id, record);
      saved = record;
    }
    res.status(201).json({ data: { ...result, id: String(saved.id || saved._id) } });
  }));
}
