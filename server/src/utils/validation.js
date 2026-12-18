export const STATUSES = Object.freeze(['Saved', 'Applied', 'Interview', 'Offer', 'Rejected']);
export const PRIORITIES = Object.freeze(['Low', 'Medium', 'High']);

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

export function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    return false;
  }
}

const fields = {
  company: { required: true, max: 100 },
  role: { required: true, max: 120 },
  location: { max: 100, default: '' },
  status: { choices: STATUSES, default: 'Saved' },
  priority: { choices: PRIORITIES, default: 'Medium' },
  deadline: { date: true, default: '' },
  appliedOn: { date: true, default: '' },
  applicationUrl: { url: true, max: 500, default: '' },
  notes: { max: 1500, default: '' },
};

// Maps input to a new object. Never pass arbitrary client keys to MongoDB.
export function validateApplication(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Expected a JSON object.');
  }
  const result = {};
  const errors = Object.create(null);
  for (const key of Object.keys(body)) {
    if (!Object.hasOwn(fields, key)) errors[key] = 'Unknown field.';
  }

  for (const [key, rules] of Object.entries(fields)) {
    const supplied = Object.hasOwn(body, key);
    if (!supplied && partial) continue;
    if (!supplied && !rules.required) {
      result[key] = rules.default;
      continue;
    }
    if (typeof body[key] !== 'string') {
      errors[key] = rules.required ? 'This field is required.' : 'Must be a string.';
      continue;
    }
    const value = body[key].trim();
    if (rules.required && !value) errors[key] = 'This field is required.';
    else if (rules.max && value.length > rules.max) errors[key] = `Maximum ${rules.max} characters.`;
    else if (rules.choices && !rules.choices.includes(value)) errors[key] = `Choose: ${rules.choices.join(', ')}.`;
    else if (rules.date && value && !isDate(value)) errors[key] = 'Enter a valid date (YYYY-MM-DD).';
    else if (rules.url && value && !isHttpUrl(value)) errors[key] = 'Enter a valid http:// or https:// URL.';
    else result[key] = value;
  }

  if (Object.keys(errors).length) throw new HttpError(400, 'Please correct the highlighted fields.', errors);
  if (partial && !Object.keys(result).length) throw new HttpError(400, 'Provide at least one field to update.');
  return result;
}

export function validateId(id) {
  if (!/^[a-f0-9]{24}$/i.test(id)) throw new HttpError(400, 'Invalid application ID.');
  return id;
}

export function validateFilters(query) {
  const filters = {};
  if (query.status !== undefined) {
    if (typeof query.status !== 'string' || !STATUSES.includes(query.status)) {
      throw new HttpError(400, 'Invalid status filter.');
    }
    filters.status = query.status;
  }
  if (query.q !== undefined) {
    if (typeof query.q !== 'string' || query.q.length > 100) {
      throw new HttpError(400, 'Search must be a string of up to 100 characters.');
    }
    filters.q = query.q.trim();
  }
  return filters;
}
