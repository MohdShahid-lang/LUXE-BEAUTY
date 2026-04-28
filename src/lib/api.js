const API_BASE_URL = 'http://localhost:5000/api';

const buildHeaders = (token, hasJsonBody = false) => {
  const headers = {};

  if (hasJsonBody) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const apiRequest = async (path, options = {}) => {
  const { token, body, headers = {}, ...restOptions } = options;
  const isFormData = body instanceof FormData;
  const hasJsonBody = body !== undefined && !isFormData;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...restOptions,
    headers: {
      ...buildHeaders(token, hasJsonBody),
      ...headers
    },
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
};

export { apiRequest };
