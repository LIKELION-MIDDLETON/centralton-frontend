import { createApiClient } from '../src/api/client';
import { MemoryTokenStore } from '../src/auth/tokenStore';

const response = (status: number, body: unknown) =>
  ({
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  }) as Response;

const session = {
  tokenType: 'Bearer',
  accessToken: 'access-2',
  accessExpiresAt: '2026-08-19T00:00:00Z',
  refreshToken: 'refresh-2',
  refreshExpiresAt: '2026-09-19T00:00:00Z',
  user: { id: 'user-1', email: 'user@example.com', name: 'User', onboardingStatus: 'COMPLETE' },
};

describe('createApiClient', () => {
  it('adds a bearer token, refreshes once after 401, and replays the request', async () => {
    const tokenStore = new MemoryTokenStore();
    await tokenStore.write({ refreshToken: 'refresh-1' });
    const fetchMock = jest.fn() as unknown as jest.MockedFunction<typeof fetch>;
    fetchMock
      .mockResolvedValueOnce(response(401, { code: 'TOKEN_EXPIRED' }))
      .mockResolvedValueOnce(response(200, session))
      .mockResolvedValueOnce(response(200, { ok: true }));
    const api = createApiClient('https://api.example.com/api/v1', tokenStore, fetchMock);
    api.setAccessToken('access-1');

    await expect(api.request('/me')).resolves.toEqual({ ok: true });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0]?.[1]?.headers).toMatchObject({
      Authorization: 'Bearer access-1',
    });
    expect(fetchMock.mock.calls[1]?.[1]?.headers).not.toHaveProperty('Authorization');
    expect(fetchMock.mock.calls[2]?.[1]?.headers).toMatchObject({
      Authorization: 'Bearer access-2',
    });
    await expect(tokenStore.read()).resolves.toEqual({ refreshToken: 'refresh-2', refreshExpiresAt: session.refreshExpiresAt });
  });

  it('shares one refresh request between concurrent 401 responses', async () => {
    const tokenStore = new MemoryTokenStore();
    await tokenStore.write({ refreshToken: 'refresh-1' });
    let releaseRefresh!: () => void;
    const refreshGate = new Promise<void>(resolve => {
      releaseRefresh = resolve;
    });
    const fetchMock = jest.fn() as unknown as jest.MockedFunction<typeof fetch>;
    fetchMock
      .mockResolvedValueOnce(response(401, {}))
      .mockResolvedValueOnce(response(401, {}))
      .mockImplementationOnce(async () => {
        await refreshGate;
        return response(200, session);
      })
      .mockResolvedValueOnce(response(200, { id: 1 }))
      .mockResolvedValueOnce(response(200, { id: 2 }));

    const api = createApiClient('https://api.example.com/api/v1', tokenStore, fetchMock);
    api.setAccessToken('access-1');
    const first = api.request('/one');
    const second = api.request('/two');
    await Promise.resolve();
    releaseRefresh();

    await expect(Promise.all([first, second])).resolves.toEqual([{ id: 1 }, { id: 2 }]);
    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect(fetchMock.mock.calls.filter(([, init]) =>
      String(init?.body ?? '').includes('refresh-1'),
    )).toHaveLength(1);
  });

  it('does not refresh a forbidden response', async () => {
    const tokenStore = new MemoryTokenStore();
    await tokenStore.write({ refreshToken: 'refresh-1' });
    const fetchMock = jest.fn() as unknown as jest.MockedFunction<typeof fetch>;
    fetchMock.mockResolvedValue(response(403, { code: 'FORBIDDEN' }));
    const api = createApiClient('https://api.example.com/api/v1', tokenStore, fetchMock);
    api.setAccessToken('access-1');

    await expect(api.request('/me')).rejects.toMatchObject({ status: 403 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('clears the secure refresh token after a failed refresh and never loops', async () => {
    const tokenStore = new MemoryTokenStore();
    await tokenStore.write({ refreshToken: 'refresh-1' });
    const fetchMock = jest.fn() as unknown as jest.MockedFunction<typeof fetch>;
    fetchMock
      .mockResolvedValueOnce(response(401, { code: 'ACCESS_TOKEN_EXPIRED' }))
      .mockResolvedValueOnce(response(401, { code: 'INVALID_REFRESH_TOKEN' }));
    const api = createApiClient('https://api.example.com/api/v1', tokenStore, fetchMock);
    api.setAccessToken('access-1');

    await expect(api.request('/me')).rejects.toMatchObject({
      status: 401,
      code: 'AUTH_SESSION_EXPIRED',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await expect(tokenStore.read()).resolves.toBeNull();
  });

  it('does not attach a bearer to an explicitly unauthenticated request', async () => {
    const fetchMock = jest.fn().mockResolvedValue(response(200, { ok: true })) as unknown as jest.MockedFunction<typeof fetch>;
    const api = createApiClient('https://api.example.com/api/v1', new MemoryTokenStore(), fetchMock);
    api.setAccessToken('should-not-leak');

    await api.request('/auth/google', {
      method: 'POST',
      body: { idToken: 'one-time' },
      skipAuth: true,
      retryOnUnauthorized: false,
    });
    expect(fetchMock.mock.calls[0]?.[1]?.headers).not.toHaveProperty('Authorization');
  });

  it('sends the profile update and dev mock auth contract', async () => {
    const request = jest.fn().mockResolvedValue({});
    const { createAuthApi } = require('../src/api/authApi') as typeof import('../src/api/authApi');
    const authApi = createAuthApi({ request } as never);

    expect(authApi).not.toHaveProperty(['link', 'Google'].join(''));

    await authApi.updateProfile({
      nickname: '서윤',
      postalCode: '04000',
      addressLine1: '서울특별시 마포구',
      addressLine2: '',
    });
    await authApi.mockGoogle('dev-only-header');

    expect(request).toHaveBeenNthCalledWith(1, '/me/profile', expect.objectContaining({
      method: 'PUT',
      body: expect.objectContaining({ postalCode: '04000' }),
    }));
    expect(request).toHaveBeenNthCalledWith(2, '/dev/auth/mock-google', expect.objectContaining({
      method: 'POST',
      headers: { 'X-Centralton-Dev-Auth': 'dev-only-header' },
      skipAuth: true,
    }));
  });
});
