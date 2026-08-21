import { KeychainTokenStore } from '../auth/tokenStore';
import type { TokenStore } from '../auth/tokenStore';
import { runtimeConfig } from '../config/runtime';
import type { BackendAuthSessionResponse } from '../types/auth';

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  headers?: Record<string, string>;
  /** Auth endpoints and refresh replay use this to skip the current bearer. */
  skipAuth?: boolean;
  /** Set false for refresh/logout to prevent an infinite retry chain. */
  retryOnUnauthorized?: boolean;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;

  constructor(
    message: string,
    status: number,
    code?: string,
    details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class ApiConfigurationError extends ApiError {
  constructor(message = 'API 주소가 설정되지 않았어요.') {
    super(message, 0, 'API_CONFIG_MISSING');
    this.name = 'ApiConfigurationError';
  }
}

export interface ApiClient {
  request<T>(path: string, options?: ApiRequestOptions): Promise<T>;
  setAccessToken(accessToken: string | null): void;
  clearAccessToken(): void;
}

type FetchImplementation = typeof fetch;

const isFormDataBody = (body: unknown): body is FormData =>
  typeof FormData !== 'undefined' && body instanceof FormData;

const normalizePath = (path: string) => (path.startsWith('/') ? path : `/${path}`);

async function responseBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

async function errorFromResponse(response: Response): Promise<ApiError> {
  const body = await responseBody(response);
  const record = body && typeof body === 'object' ? body as Record<string, unknown> : {};
  const message =
    typeof record.detail === 'string'
      ? record.detail
      : typeof record.message === 'string'
        ? record.message
      : `요청을 완료하지 못했습니다. (${response.status})`;
  const code = typeof record.code === 'string' ? record.code : undefined;
  return new ApiError(message, response.status, code, body);
}

export function createApiClient(
  baseUrl: string,
  tokenStore: TokenStore = new KeychainTokenStore(),
  fetchImplementation: FetchImplementation = fetch,
): ApiClient {
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');
  let accessToken: string | null = null;
  let refreshPromise: Promise<boolean> | null = null;

  const clearStoredSession = async () => {
    accessToken = null;
    try {
      await tokenStore.clear();
    } catch {
      // A failed secure-store clear must not leave the in-memory bearer alive.
    }
  };

  const performRefresh = async (): Promise<boolean> => {
    let stored;
    try {
      stored = await tokenStore.read();
    } catch {
      await clearStoredSession();
      return false;
    }
    if (!stored?.refreshToken) {
      accessToken = null;
      return false;
    }

    try {
      const refreshed = await requestInternal<BackendAuthSessionResponse>(
        '/auth/refresh',
        {
          method: 'POST',
          body: { refreshToken: stored.refreshToken },
          skipAuth: true,
          retryOnUnauthorized: false,
        },
        false,
      );
      if (!refreshed.accessToken || !refreshed.refreshToken) {
        throw new ApiError('세션 응답이 올바르지 않아요.', 502, 'AUTH_INVALID_RESPONSE');
      }
      // Write the rotated refresh token before exposing its new access token.
      await tokenStore.write({
        refreshToken: refreshed.refreshToken,
        ...(refreshed.refreshExpiresAt || refreshed.refreshTokenExpiresAt
          ? {
              refreshExpiresAt:
                refreshed.refreshExpiresAt ?? refreshed.refreshTokenExpiresAt,
            }
          : {}),
      });
      accessToken = refreshed.accessToken;
      return true;
    } catch {
      await clearStoredSession();
      return false;
    }
  };

  const refreshSingleFlight = (): Promise<boolean> => {
    if (!refreshPromise) {
      refreshPromise = performRefresh().finally(() => {
        refreshPromise = null;
      });
    }
    return refreshPromise;
  };

  async function requestInternal<T>(
    path: string,
    options: ApiRequestOptions,
    allowRefresh: boolean,
  ): Promise<T> {
    if (!normalizedBaseUrl) throw new ApiConfigurationError();

    const multipart = isFormDataBody(options.body);
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(multipart ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    };
    if (!options.skipAuth && accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const response = await fetchImplementation(
      `${normalizedBaseUrl}${normalizePath(path)}`,
      {
        method: options.method ?? 'GET',
        body:
          options.body === undefined
            ? undefined
            : multipart
              ? (options.body as RequestInit['body'])
              : JSON.stringify(options.body),
        signal: options.signal,
        headers,
      },
    );

    if (response.status === 401 && allowRefresh && options.retryOnUnauthorized !== false) {
      const refreshed = await refreshSingleFlight();
      if (refreshed) {
        return requestInternal<T>(path, options, false);
      }
      throw new ApiError('세션이 만료되었어요. 다시 로그인해 주세요.', 401, 'AUTH_SESSION_EXPIRED');
    }
    if (!response.ok) throw await errorFromResponse(response);

    const body = await responseBody(response);
    return body as T;
  }

  return {
    request<T>(path: string, options: ApiRequestOptions = {}) {
      return requestInternal<T>(path, options, true);
    },
    setAccessToken(nextAccessToken) {
      accessToken = nextAccessToken;
    },
    clearAccessToken() {
      accessToken = null;
    },
  };
}

export const apiClient = createApiClient(
  // Runtime configuration is injected by the native host. Keeping this empty
  // by default makes a missing environment explicit instead of targeting a
  // developer machine from a physical device.
  runtimeConfig.apiBaseUrl,
);
