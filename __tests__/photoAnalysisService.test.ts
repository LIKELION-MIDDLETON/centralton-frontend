import {
  createPhotoAnalysisApi,
  normalizePhotoAnalysisResponse,
  type PhotoAnalysisApi,
} from '../src/api/photoAnalysisApi';
import { createPhotoAnalysisService, validatePhotoFile } from '../src/services/photoAnalysisService';
import {
  PhotoAnalysisError,
  PHOTO_ANALYSIS_MAX_BYTES,
  type PhotoAnalysisFile,
  type PhotoAnalysisResponse,
} from '../src/types/photoAnalysis';
import { createApiClient } from '../src/api/client';
import { MemoryTokenStore } from '../src/auth/tokenStore';
import { normalizeRecommendation } from '../src/services/recommendationAdapter';

const fs = require('fs') as {
  readFileSync(path: string, encoding: string): string;
};
const backendFixtureRoot =
  '/Users/seokamoto/Documents/중앙톤/centralton-api/src/test/resources/fixtures/public';
const backendFixture = (name: string) =>
  JSON.parse(fs.readFileSync(`${backendFixtureRoot}/${name}`, 'utf8')) as unknown;

const file: PhotoAnalysisFile = {
  uri: 'file:///tmp/front.jpg',
  name: 'front.jpg',
  type: 'image/jpeg',
  size: 1024,
};

const analysis = (
  status: PhotoAnalysisResponse['status'],
  overrides: Partial<PhotoAnalysisResponse> = {},
): PhotoAnalysisResponse => ({
  id: 'analysis-1',
  status,
  failureCode: null,
  createdAt: null,
  updatedAt: null,
  ...overrides,
});

const createApi = (overrides: Partial<PhotoAnalysisApi> = {}): PhotoAnalysisApi => ({
  createAnalysis: jest.fn().mockResolvedValue(analysis('WAITING_FOR_PHOTO_ANALYSIS')),
  uploadPhoto: jest.fn().mockResolvedValue(null),
  getAnalysis: jest.fn().mockResolvedValue(analysis('COMPLETED')),
  ...overrides,
});

describe('photo analysis service', () => {
  it('validates one JPEG/PNG file and rejects missing, unsupported, or oversized input', () => {
    expect(() => validatePhotoFile({ ...file, uri: ' ' })).toThrow(PhotoAnalysisError);
    expect(() => validatePhotoFile({ ...file, type: 'image/heic' })).toThrow(
      /JPEG, PNG 또는 WEBP/,
    );
    expect(() =>
      validatePhotoFile({ ...file, size: PHOTO_ANALYSIS_MAX_BYTES + 1 }),
    ).toThrow(/10MB/);
    expect(() => validatePhotoFile({ ...file, type: 'image/png' })).not.toThrow();
    expect(() => validatePhotoFile({ ...file, type: 'image/webp' })).not.toThrow();
  });

  it('creates an analysis, uploads the photo, then polls until completed', async () => {
    const api = createApi({
      getAnalysis: jest
        .fn()
        .mockResolvedValueOnce(analysis('WAITING_FOR_PHOTO_ANALYSIS'))
        .mockResolvedValueOnce(
          analysis('RECOMMENDING', { recommendationId: 'recommendation-1' }),
        )
        .mockResolvedValueOnce(
          analysis('COMPLETED', { recommendationId: 'recommendation-1' }),
        ),
    });
    const service = createPhotoAnalysisService(api);

    await expect(
      service.start(file, {
        idempotencyKey: 'retry-safe-key',
        initialDelayMs: 0,
        maxDelayMs: 0,
      }),
    ).resolves.toEqual({
      analysisId: 'analysis-1',
      status: 'COMPLETED',
      recommendationId: 'recommendation-1',
    });
    expect(api.createAnalysis).toHaveBeenCalledWith({ idempotencyKey: 'retry-safe-key' });
    expect(api.uploadPhoto).toHaveBeenCalledWith('analysis-1', file);
    expect(api.getAnalysis).toHaveBeenCalledTimes(3);
  });

  it('does not invent a progress percentage and exposes each server status', async () => {
    const onStatus = jest.fn();
    const api = createApi({
      getAnalysis: jest
        .fn()
        .mockResolvedValueOnce(analysis('ANALYZING'))
        .mockResolvedValueOnce(analysis('COMPLETED')),
    });
    await expect(
      createPhotoAnalysisService(api).resume('analysis-1', {
        initialDelayMs: 0,
        maxDelayMs: 0,
        onStatus,
      }),
    ).resolves.toMatchObject({ status: 'COMPLETED' });
    expect(onStatus.mock.calls.map(([item]) => item.status)).toEqual([
      'ANALYZING',
      'COMPLETED',
    ]);
  });

  it('turns a server failure into a recoverable error with its failure code', async () => {
    const api = createApi({
      getAnalysis: jest.fn().mockResolvedValue(
        analysis('FAILED', { failureCode: 'PHOTO_AI_UNAVAILABLE' }),
      ),
    });
    await expect(createPhotoAnalysisService(api).resume('analysis-1')).rejects.toMatchObject({
      code: 'ANALYSIS_FAILED',
      failureCode: 'PHOTO_AI_UNAVAILABLE',
    });
  });

  it('retries transient network failures with backoff and then completes', async () => {
    jest.useFakeTimers();
    const api = createApi({
      getAnalysis: jest
        .fn()
        .mockRejectedValueOnce(new TypeError('Network request failed'))
        .mockResolvedValueOnce(analysis('COMPLETED')),
    });
    const promise = createPhotoAnalysisService(api).resume('analysis-1', {
      initialDelayMs: 100,
      maxDelayMs: 100,
      maxWaitMs: 1_000,
    });
    await Promise.resolve();
    await jest.advanceTimersByTimeAsync(100);
    await expect(promise).resolves.toMatchObject({ status: 'COMPLETED' });
    expect(api.getAnalysis).toHaveBeenCalledTimes(2);
    jest.useRealTimers();
  });

  it('supports cancellation during a backoff wait and bounded timeout', async () => {
    jest.useFakeTimers();
    const api = createApi({
      getAnalysis: jest.fn().mockResolvedValue(analysis('ANALYZING')),
    });
    const controller = new AbortController();
    const cancelled = createPhotoAnalysisService(api).resume('analysis-1', {
      signal: controller.signal,
      initialDelayMs: 500,
      maxDelayMs: 500,
      maxWaitMs: 2_000,
    });
    await Promise.resolve();
    const cancelledExpectation = cancelled.then(
      () => {
        throw new Error('Expected cancellation to reject');
      },
      error => expect(error).toMatchObject({ code: 'ANALYSIS_CANCELLED' }),
    );
    controller.abort();
    await cancelledExpectation;

    const timedOut = createPhotoAnalysisService(api).resume('analysis-1', {
      initialDelayMs: 100,
      maxDelayMs: 100,
      maxWaitMs: 250,
    });
    await Promise.resolve();
    const timeoutExpectation = timedOut.then(
      () => {
        throw new Error('Expected timeout to reject');
      },
      error => expect(error).toMatchObject({ code: 'ANALYSIS_TIMEOUT' }),
    );
    await jest.advanceTimersByTimeAsync(250);
    await timeoutExpectation;
    jest.useRealTimers();
  });
});

describe('photo analysis API adapter', () => {
  it('consumes the backend public analysis fixtures without changing wire fields', () => {
    const inProgress = normalizePhotoAnalysisResponse(
      backendFixture('analysis-in-progress.json'),
    );
    const completed = normalizePhotoAnalysisResponse(
      backendFixture('analysis-completed.json'),
    );
    const failed = normalizePhotoAnalysisResponse(
      backendFixture('analysis-failed.json'),
    );

    expect(inProgress).toMatchObject({
      id: '00000000-0000-0000-0000-000000000001',
      status: 'ANALYZING',
      budgetTotal: 50000,
      recommendationId: null,
    });
    expect(completed).toMatchObject({
      status: 'COMPLETED',
      budgetTotal: 50000,
      recommendationId: '00000000-0000-0000-0000-000000000002',
      createdAt: '2026-08-20T00:00:00Z',
      updatedAt: '2026-08-20T00:00:05Z',
    });
    expect(failed).toMatchObject({
      status: 'FAILED',
      budgetTotal: 50000,
      failureCode: 'AI_ANALYSIS_SERVER_ERROR',
      recommendationId: null,
    });
  });

  it('consumes the backend recommendation fixture with display gaps and null application orders', () => {
    const result = normalizeRecommendation(
      backendFixture('recommendation-8-products.json'),
    );
    expect(result.products).toHaveLength(7);
    expect(result.products.map(product => product.id)).toEqual(
      Array.from({ length: 7 }, (_, index) =>
        `10000000-0000-0000-0000-00000000000${index + 1}`,
      ),
    );
    expect(result.products.slice(0, 3).map(product => product.applicationOrder)).toEqual([1, 2, 3]);
    expect(result.products.slice(3).every(product => product.applicationOrder === null)).toBe(true);
    expect(result.products.map(product => product.displayOrder)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(result.products.every(product => product.order === product.displayOrder)).toBe(true);
  });

  it('consumes the backend zero-product fixture as an explicit empty result', () => {
    const result = normalizeRecommendation(
      backendFixture('recommendation-0-products.json'),
    );
    expect(result.products).toEqual([]);
    expect(result.totalPrice).toBe(0);
    expect(result.dailyTotal).toBe(0);
    expect(result.diagnosis).toBe('normal');
  });

  it('keeps multipart FormData intact and does not force JSON headers', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      status: 202,
      json: async () => undefined,
    }) as unknown as jest.MockedFunction<typeof fetch>;
    const client = createApiClient(
      'https://api.example.com/api/v1',
      new MemoryTokenStore(),
      fetchMock,
    );
    const body = new FormData();
    body.append('image', 'front');

    await client.request('/analyses/a/photo', { method: 'POST', body });

    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(body);
    expect(fetchMock.mock.calls[0]?.[1]?.headers).not.toHaveProperty(
      'Content-Type',
    );
  });

  it('surfaces Spring ProblemDetail detail and code without leaking server internals', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({
        type: 'https://example.invalid/problem',
        title: 'Unprocessable Entity',
        detail: '사진 형식이 올바르지 않아요.',
        code: 'PHOTO_MEDIA_TYPE_UNSUPPORTED',
        stack: 'java.lang.IllegalStateException: secret',
      }),
    }) as unknown as jest.MockedFunction<typeof fetch>;
    const client = createApiClient(
      'https://api.example.com/api/v1',
      new MemoryTokenStore(),
      fetchMock,
    );

    await expect(client.request('/analyses/a')).rejects.toMatchObject({
      status: 422,
      code: 'PHOTO_MEDIA_TYPE_UNSUPPORTED',
      message: '사진 형식이 올바르지 않아요.',
    });
  });

  it('uses the Spring two-step contract and leaves multipart boundary creation to ApiClient', async () => {
    const request = jest
      .fn()
      .mockResolvedValueOnce(analysis('WAITING_FOR_PHOTO_ANALYSIS'))
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(analysis('ANALYZING'));
    const api = createPhotoAnalysisApi({ request } as never);
    const appendSpy = jest.spyOn(FormData.prototype, 'append');

    await api.createAnalysis({ idempotencyKey: 'idempotency-1' });
    await api.uploadPhoto('analysis-1', file);
    await api.getAnalysis('analysis-1');
    expect(appendSpy).toHaveBeenCalledWith('image', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    });
    appendSpy.mockRestore();

    expect(request).toHaveBeenNthCalledWith(
      1,
      '/analyses',
      expect.objectContaining({
        method: 'POST',
        body: {},
        headers: { 'Idempotency-Key': 'idempotency-1' },
      }),
    );
    const uploadOptions = request.mock.calls[1]?.[1];
    expect(request.mock.calls[1]?.[0]).toBe('/analyses/analysis-1/photo');
    expect(uploadOptions?.method).toBe('POST');
    expect(uploadOptions?.body).toBeInstanceOf(FormData);
    expect(request.mock.calls[2]?.[0]).toBe('/analyses/analysis-1');
  });

  it('rejects malformed and unknown server statuses instead of inventing a state', () => {
    expect(() => normalizePhotoAnalysisResponse({ id: 'a', status: 'QUEUED' })).toThrow(
      /알 수 없는 분석 상태/,
    );
    expect(() => normalizePhotoAnalysisResponse({ status: 'COMPLETED' })).toThrow(
      /분석 ID/,
    );
  });
});
