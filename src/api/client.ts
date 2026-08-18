export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
}

export interface ApiClient {
  request<T>(path: string, options?: ApiRequestOptions): Promise<T>;
}

export function createApiClient(baseUrl: string): ApiClient {
  return {
    async request<T>(path: string, options: ApiRequestOptions = {}) {
      const response = await fetch(`${baseUrl}${path}`, {
        method: options.method ?? 'GET',
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: options.signal,
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`요청을 완료하지 못했습니다. (${response.status})`);
      }

      return response.json() as Promise<T>;
    },
  };
}

export const apiClient = createApiClient('http://localhost:8080/api/v1');
