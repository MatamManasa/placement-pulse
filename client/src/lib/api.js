export class ApiError extends Error {
  constructor(message, status = 0, details = {}) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch('/api' + path, {
      method, signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Cannot connect to the server. Check that the backend is running.');
  }
  if (response.status === 204) return null;
  let json;
  try { json = await response.json(); } catch {
    throw new ApiError('Server returned an unexpected response.', response.status);
  }
  if (!response.ok) throw new ApiError(json.error?.message || 'Request failed.', response.status, json.error?.details);
  return json.data;
}

export const api = {
  list: signal => request('/applications', { signal }),
  create: body => request('/applications', { method: 'POST', body }),
  update: (id, body) => request('/applications/' + encodeURIComponent(id), { method: 'PATCH', body }),
  remove: id => request('/applications/' + encodeURIComponent(id), { method: 'DELETE' }),
};
