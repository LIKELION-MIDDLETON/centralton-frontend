import type { PhotoAnalysisApi } from '../api/photoAnalysisApi';
import {
  PhotoAnalysisError,
  PHOTO_ANALYSIS_MAX_BYTES,
  type PhotoAnalysisCompletion,
  type PhotoAnalysisCreateOptions,
  type PhotoAnalysisFile,
  type PhotoAnalysisPollingOptions,
  type PhotoAnalysisResponse,
  type PhotoAnalysisStatus,
} from '../types/photoAnalysis';

export interface StartPhotoAnalysisOptions
  extends PhotoAnalysisCreateOptions,
    PhotoAnalysisPollingOptions {}

export interface PhotoAnalysisService {
  start(
    photo: PhotoAnalysisFile,
    options?: StartPhotoAnalysisOptions,
  ): Promise<PhotoAnalysisCompletion>;
  resume(
    analysisId: string,
    options?: PhotoAnalysisPollingOptions,
  ): Promise<PhotoAnalysisCompletion>;
}

const DEFAULT_MAX_WAIT_MS = 120_000;
const DEFAULT_INITIAL_DELAY_MS = 1_000;
const DEFAULT_MAX_DELAY_MS = 8_000;
const DEFAULT_BACKOFF_FACTOR = 1.7;

const supportedPhotoType = (type: string | undefined) => {
  const normalized = type?.trim().toLowerCase();
  if (normalized === 'image/jpg') return 'image/jpeg';
  return normalized;
};

export function validatePhotoFile(photo: PhotoAnalysisFile): void {
  if (!photo || typeof photo.uri !== 'string' || !photo.uri.trim()) {
    throw new PhotoAnalysisError(
      'PHOTO_FILE_MISSING',
      '사진 파일을 찾지 못했어요. 사진을 다시 선택해 주세요.',
    );
  }
  if (
    photo.size !== undefined &&
    (!Number.isFinite(photo.size) || photo.size < 0)
  ) {
    throw new PhotoAnalysisError(
      'PHOTO_FILE_MISSING',
      '사진 파일 정보를 읽지 못했어요. 사진을 다시 선택해 주세요.',
    );
  }
  if (photo.size !== undefined && photo.size > PHOTO_ANALYSIS_MAX_BYTES) {
    throw new PhotoAnalysisError(
      'PHOTO_TOO_LARGE',
      '사진이 10MB를 초과했어요. 더 작은 사진으로 다시 시도해 주세요.',
    );
  }

  const type = supportedPhotoType(photo.type);
  if (type !== 'image/jpeg' && type !== 'image/png' && type !== 'image/webp') {
    throw new PhotoAnalysisError(
      'PHOTO_TYPE_UNSUPPORTED',
      'JPEG, PNG 또는 WEBP 사진만 업로드할 수 있어요. HEIC 사진은 JPEG로 변환해 다시 시도해 주세요.',
    );
  }
}

const statusIsPending = (status: PhotoAnalysisStatus) =>
  status === 'WAITING_FOR_PHOTO_ANALYSIS' ||
  status === 'ANALYZING' ||
  status === 'RECOMMENDING';

const errorStatus = (error: unknown): number | undefined => {
  if (!error || typeof error !== 'object') return undefined;
  const status = (error as { status?: unknown }).status;
  return typeof status === 'number' ? status : undefined;
};

const isRetryablePollError = (error: unknown) => {
  const status = errorStatus(error);
  if (status !== undefined) return status === 0 || status === 429 || status >= 500;
  return error instanceof TypeError || (error as { code?: unknown })?.code === 'NETWORK_ERROR';
};

const isAborted = (signal: AbortSignal | undefined) => Boolean(signal?.aborted);

const cancelledError = () =>
  new PhotoAnalysisError(
    'ANALYSIS_CANCELLED',
    '사진 분석을 취소했어요. 원하면 다시 시작할 수 있어요.',
  );

const sleep = (milliseconds: number, signal?: AbortSignal) => {
  if (isAborted(signal)) return Promise.reject(cancelledError());
  return new Promise<void>((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onAbort = () => {
      if (timer !== undefined) clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      reject(cancelledError());
    };
    timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, milliseconds);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
};

const timeoutError = () =>
  new PhotoAnalysisError(
    'ANALYSIS_TIMEOUT',
    '사진 분석이 예상보다 오래 걸리고 있어요. 네트워크를 확인한 뒤 다시 시도해 주세요.',
  );

const completed = (analysis: PhotoAnalysisResponse): PhotoAnalysisCompletion => ({
  analysisId: analysis.id,
  status: 'COMPLETED',
  recommendationId: analysis.recommendationId,
});

export function createPhotoAnalysisService(
  api: PhotoAnalysisApi,
): PhotoAnalysisService {
  const resume = async (
    analysisId: string,
    options: PhotoAnalysisPollingOptions = {},
  ): Promise<PhotoAnalysisCompletion> => {
    if (!analysisId.trim()) {
      throw new PhotoAnalysisError(
        'ANALYSIS_INVALID_RESPONSE',
        '분석 ID가 필요해요.',
      );
    }

    const maxWaitMs = Math.max(1, options.maxWaitMs ?? DEFAULT_MAX_WAIT_MS);
    const initialDelayMs = Math.max(
      0,
      options.initialDelayMs ?? DEFAULT_INITIAL_DELAY_MS,
    );
    const maxDelayMs = Math.max(
      initialDelayMs,
      options.maxDelayMs ?? DEFAULT_MAX_DELAY_MS,
    );
    const backoffFactor = Math.max(
      1,
      options.backoffFactor ?? DEFAULT_BACKOFF_FACTOR,
    );
    const startedAt = Date.now();
    let delayMs = initialDelayMs;

    while (true) {
      if (isAborted(options.signal)) throw cancelledError();
      if (Date.now() - startedAt >= maxWaitMs) throw timeoutError();

      let analysis: PhotoAnalysisResponse;
      try {
        analysis = await api.getAnalysis(analysisId);
      } catch (error) {
        if (isRetryablePollError(error)) {
          const elapsed = Date.now() - startedAt;
          if (elapsed >= maxWaitMs) throw timeoutError();
          const remaining = maxWaitMs - elapsed;
          await sleep(Math.min(delayMs, remaining), options.signal);
          delayMs = Math.min(maxDelayMs, Math.max(1, delayMs * backoffFactor));
          continue;
        }
        throw error;
      }

      options.onStatus?.(analysis);
      if (analysis.status === 'COMPLETED') return completed(analysis);
      if (analysis.status === 'FAILED') {
        throw new PhotoAnalysisError(
          'ANALYSIS_FAILED',
          '사진 분석에 실패했어요. 사진을 다시 업로드해 주세요.',
          { failureCode: analysis.failureCode },
        );
      }
      if (!statusIsPending(analysis.status)) {
        throw new PhotoAnalysisError(
          'ANALYSIS_UNKNOWN_STATUS',
          '알 수 없는 분석 상태가 반환되었어요. 잠시 후 다시 시도해 주세요.',
        );
      }

      const elapsed = Date.now() - startedAt;
      if (elapsed >= maxWaitMs) throw timeoutError();
      await sleep(Math.min(delayMs, maxWaitMs - elapsed), options.signal);
      delayMs = Math.min(maxDelayMs, Math.max(1, delayMs * backoffFactor));
    }
  };

  return {
    async start(photo, options = {}) {
      validatePhotoFile(photo);
      if (isAborted(options.signal)) throw cancelledError();
      const created = await api.createAnalysis({
        idempotencyKey: options.idempotencyKey,
        onAnalysisCreated: options.onAnalysisCreated,
        signal: options.signal,
      });
      options.onAnalysisCreated?.(created);
      if (isAborted(options.signal)) throw cancelledError();
      if (options.signal) {
        await api.uploadPhoto(created.id, photo, options.signal);
      } else {
        await api.uploadPhoto(created.id, photo);
      }
      return resume(created.id, options);
    },
    resume,
  };
}
