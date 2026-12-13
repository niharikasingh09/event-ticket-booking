/** An error response from the API (or a failure to reach it, with status 0). */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | undefined>;
}

export interface ApiClientConfig {
  baseUrl: string;
  getToken: () => string | null;
  /** Called when a request that carried a token is rejected with 401 (session expired). */
  onUnauthorized: () => void;
  fetchImpl?: typeof fetch;
}

export function createApiClient({ baseUrl, getToken, onUnauthorized, fetchImpl }: ApiClientConfig) {
  async function request<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = {};
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(options.query ?? {})) {
      if (value !== undefined && value.trim() !== '') params.set(key, value);
    }
    const queryString = params.toString();
    const url = `${baseUrl}${path}${queryString ? `?${queryString}` : ''}`;

    let response: Response;
    try {
      response = await (fetchImpl ?? fetch)(url, {
        method: options.method ?? 'GET',
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
      });
    } catch {
      throw new ApiError(0, 'NETWORK_ERROR', 'Could not reach the server. Check your connection and try again.');
    }

    if (response.status === 204) return undefined as T;

    const payload = await response.json().catch(() => undefined);
    if (!response.ok) {
      if (response.status === 401 && token) onUnauthorized();
      const error = payload?.error;
      throw new ApiError(
        response.status,
        error?.code ?? 'UNKNOWN_ERROR',
        error?.message ?? `Request failed (${response.status})`,
        error?.details,
      );
    }
    return payload as T;
  }

  return { request };
}
