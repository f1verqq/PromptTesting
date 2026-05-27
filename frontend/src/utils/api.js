import { API_BASE } from './constants';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }

  // 204 No Content
  if (res.status === 204) return null;

  return res.json();
}

export const api = {
  health: () => request('/health'),

  prompts: {
    list:      (params = {}) => request(`/prompts?${new URLSearchParams(params)}`),
    get:       (id)          => request(`/prompts/${id}`),
    create:    (data)        => request('/prompts',              { method: 'POST', body: JSON.stringify(data) }),
    update:    (id, data)    => request(`/prompts/${id}`,        { method: 'PUT',  body: JSON.stringify(data) }),
    delete:    (id)          => request(`/prompts/${id}`,        { method: 'DELETE' }),
    duplicate: (id)          => request(`/prompts/${id}/duplicate`, { method: 'POST' }),
  },

  tests: {
    list:   (params = {}) => request(`/tests?${new URLSearchParams(params)}`),
    get:    (id)          => request(`/tests/${id}`),
    delete: (id)          => request(`/tests/${id}`, { method: 'DELETE' }),
    rate:   (id, data)    => request(`/tests/${id}/rate`, { method: 'POST', body: JSON.stringify(data) }),
    exportJson: () => `${API_BASE}/tests/export/json`,
    exportCsv:  () => `${API_BASE}/tests/export/csv`,
  },

  compare: (data) => request('/tests/compare', { method: 'POST', body: JSON.stringify(data) }),
};

/**
 * Stream a test via SSE.
 * Returns a cleanup function that aborts the request.
 *
 * callbacks: { onToken, onComplete, onError, onDone }
 */
export function streamTest(data, callbacks) {
  const controller = new AbortController();

  fetch(`${API_BASE}/tests/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: controller.signal,
  })
    .then(async (response) => {
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `Stream failed: ${response.status}`);
      }

      const reader  = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer    = '';

      const processLine = (line) => {
        if (!line.startsWith('data: ')) return;
        try {
          const event = JSON.parse(line.slice(6));
          if (event.type === 'token')    callbacks.onToken?.(event.text);
          if (event.type === 'done')     callbacks.onComplete?.(event);
          if (event.type === 'error')    callbacks.onError?.(new Error(event.error));
        } catch { /* malformed line, skip */ }
      };

      const pump = async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) { callbacks.onDone?.(); break; }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop(); // keep incomplete line in buffer
          lines.forEach(processLine);
        }
      };

      await pump();
    })
    .catch((err) => {
      if (err.name !== 'AbortError') callbacks.onError?.(err);
    });

  return () => controller.abort();
}
