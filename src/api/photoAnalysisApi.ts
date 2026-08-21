import type { ApiClient } from './client';
import {
  PhotoAnalysisError,
  type PhotoAnalysisCreateOptions,
  type PhotoAnalysisFile,
  type PhotoAnalysisResponse,
  type PhotoAnalysisStatus,
} from '../types/photoAnalysis';

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const PHOTO_STATUSES: readonly PhotoAnalysisStatus[] = [
  'WAITING_FOR_PHOTO_ANALYSIS',
  'ANALYZING',
  'RECOMMENDING',
  'COMPLETED',
  'FAILED',
];

const asNullableString = (value: unknown): string | null =>
  value === undefined || value === null ? null : String(value);

const asNullableNumber = (value: unknown): number | null => {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export function normalizePhotoAnalysisResponse(
  payload: unknown,
): PhotoAnalysisResponse {
  if (!isRecord(payload)) {
    throw new PhotoAnalysisError(
      'ANALYSIS_INVALID_RESPONSE',
      '분석 상태 응답을 확인할 수 없어요.',
    );
  }

  const idValue = payload.id ?? payload.analysisId;
  const statusValue = payload.status;
  if (typeof idValue !== 'string' || !idValue.trim()) {
    throw new PhotoAnalysisError(
      'ANALYSIS_INVALID_RESPONSE',
      '분석 ID가 응답에 없어요.',
    );
  }
  if (
    typeof statusValue !== 'string' ||
    !PHOTO_STATUSES.includes(statusValue as PhotoAnalysisStatus)
  ) {
    throw new PhotoAnalysisError(
      'ANALYSIS_UNKNOWN_STATUS',
      '알 수 없는 분석 상태가 반환되었어요. 잠시 후 다시 시도해 주세요.',
    );
  }

  return {
    id: idValue,
    status: statusValue as PhotoAnalysisStatus,
    budgetTotal: asNullableNumber(payload.budgetTotal),
    failureCode: asNullableString(payload.failureCode),
    createdAt: asNullableString(payload.createdAt),
    updatedAt: asNullableString(payload.updatedAt),
    recommendationId:
      payload.recommendationId === undefined
        ? undefined
        : asNullableString(payload.recommendationId),
  };
}

export function createPhotoAnalysisIdempotencyKey(): string {
  return `analysis-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export interface PhotoAnalysisApi {
  createAnalysis(
    options?: PhotoAnalysisCreateOptions,
  ): Promise<PhotoAnalysisResponse>;
  uploadPhoto(
    analysisId: string,
    photo: PhotoAnalysisFile,
    signal?: AbortSignal,
  ): Promise<PhotoAnalysisResponse | null>;
  getAnalysis(analysisId: string): Promise<PhotoAnalysisResponse>;
}

const requireAnalysisId = (analysisId: string) => {
  if (!analysisId.trim()) {
    throw new PhotoAnalysisError(
      'ANALYSIS_INVALID_RESPONSE',
      '분석 ID가 필요해요.',
    );
  }
};

const filenameFor = (photo: PhotoAnalysisFile) => {
  if (photo.name?.trim()) return photo.name.trim();
  const extension = photo.type === 'image/png' ? 'png' : photo.type === 'image/webp' ? 'webp' : 'jpg';
  return `front-photo.${extension}`;
};

export function createPhotoAnalysisApi(apiClient: ApiClient): PhotoAnalysisApi {
  return {
    async createAnalysis(options = {}) {
      const response = await apiClient.request<unknown>('/analyses', {
        method: 'POST',
        body: {},
        signal: options.signal,
        headers: {
          'Idempotency-Key':
            options.idempotencyKey?.trim() || createPhotoAnalysisIdempotencyKey(),
        },
      });
      return normalizePhotoAnalysisResponse(response);
    },

    async uploadPhoto(analysisId, photo, signal) {
      requireAnalysisId(analysisId);
      const form = new FormData();
      form.append('image', {
        uri: photo.uri,
        name: filenameFor(photo),
        type: photo.type,
      } as unknown as Blob);
      const response = await apiClient.request<unknown>(
        `/analyses/${encodeURIComponent(analysisId)}/photo`,
        {
          method: 'POST',
          signal,
          // The ApiClient owns the multipart boundary. Do not set a boundary
          // here; native fetch adds it when it serializes FormData.
          body: form,
        },
      );
      return response === undefined || response === null
        ? null
        : normalizePhotoAnalysisResponse(response);
    },

    async getAnalysis(analysisId) {
      requireAnalysisId(analysisId);
      const response = await apiClient.request<unknown>(
        `/analyses/${encodeURIComponent(analysisId)}`,
      );
      return normalizePhotoAnalysisResponse(response);
    },
  };
}
