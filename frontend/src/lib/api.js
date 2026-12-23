const API_BASE_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

async function request(path, { method = 'GET', body, token } = {}) {
  const url = `${API_BASE_URL}${path}`;
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
      const error = new Error(data?.error || `Request failed (${response.status})`);
      error.status = response.status;
      error.code = data?.code;
      throw error;
    }

    return data;
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  async getStudentOverview(token) {
    return request('/api/me', { token });
  },
  async updateProfile(token, payload) {
    return request('/api/me/profile', {
      method: 'PUT',
      token,
      body: payload,
    });
  },
  async getPreferences(token) {
    return request('/api/me/preferences', { token });
  },
  async savePreferences(token, config) {
    return request('/api/me/preferences', {
      method: 'PUT',
      token,
      body: config,
    });
  },
};
