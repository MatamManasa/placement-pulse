import { Application } from '../models/Application.js';

export function serializeApplication(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  const { _id, ...rest } = obj;
  return { id: String(_id), ...rest };
}

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const applicationRepository = {
  async list({ status, q } = {}) {
    const filter = {};
    if (status) filter.status = status;
    if (q) {
      const regex = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ company: regex }, { role: regex }, { location: regex }];
    }
    const result = await Application.find(filter).sort({ createdAt: -1, _id: -1 }).lean();
    return result.map(serializeApplication);
  },
  async get(id) {
    return serializeApplication(await Application.findById(id).lean());
  },
  async create(data) {
    return serializeApplication(await Application.create(data));
  },
  async update(id, data) {
    return serializeApplication(await Application.findByIdAndUpdate(id, { $set: data }, {
      new: true, runValidators: true,
    }).lean());
  },
  async remove(id) {
    return Boolean(await Application.findByIdAndDelete(id));
  },
};
