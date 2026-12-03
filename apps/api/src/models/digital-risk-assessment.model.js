import mongoose from 'mongoose';

const { Schema, model, models } = mongoose;
const digitalRiskAssessmentSchema = new Schema({
  userId: { type: String, required: true, index: true },
  domain: { type: String, required: true, maxlength: 253, index: true },
  assessedAt: { type: Date, required: true, index: true },
  findings: { type: [Schema.Types.Mixed], default: [] },
  providers: { type: [Schema.Types.Mixed], default: [] },
  coverage: { type: String, maxlength: 500, default: '' },
  limitations: { type: [String], default: [] },
}, { timestamps: true, versionKey: false });
digitalRiskAssessmentSchema.index({ userId: 1, assessedAt: -1 });
export const DigitalRiskAssessment = models.DigitalRiskAssessment || model('DigitalRiskAssessment', digitalRiskAssessmentSchema);
