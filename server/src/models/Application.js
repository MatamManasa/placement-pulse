import mongoose from 'mongoose';
import { PRIORITIES, STATUSES, isDate, isHttpUrl } from '../utils/validation.js';

const applicationSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true, maxlength: 100 },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, default: '', trim: true, maxlength: 100 },
  status: { type: String, enum: STATUSES, default: 'Saved', required: true },
  priority: { type: String, enum: PRIORITIES, default: 'Medium', required: true },
  deadline: { type: String, default: '', validate: value => !value || isDate(value) },
  appliedOn: { type: String, default: '', validate: value => !value || isDate(value) },
  applicationUrl: { type: String, trim: true, default: '', maxlength: 500, validate: value => !value || isHttpUrl(value) },
  notes: { type: String, trim: true, default: '', maxlength: 1500 },
}, { timestamps: true, versionKey: false });

applicationSchema.index({ status: 1, deadline: 1 });
export const Application = mongoose.model('Application', applicationSchema);
