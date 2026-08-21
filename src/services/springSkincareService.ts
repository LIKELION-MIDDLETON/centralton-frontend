import { createApiClient, type ApiClient } from '../api/client';
import { createPhotoAnalysisApi } from '../api/photoAnalysisApi';
import { runtimeConfig } from '../config/runtime';
import { normalizeRecommendation } from './recommendationAdapter';
import {
  createPhotoAnalysisService,
  type PhotoAnalysisService,
} from './photoAnalysisService';
import type { PhotoAnalysisFile, PhotoAnalysisPollingOptions } from '../types/photoAnalysis';
import type { SkincareService } from './skincareService';

/**
 * Spring owns the analysis orchestration. The mobile app only creates an
 * analysis, uploads one image, polls its state, and reads the resulting
 * recommendation; it never calls the AI service directly.
 */
export function createSpringSkincareService(
  apiClient: ApiClient = createApiClient(runtimeConfig.apiBaseUrl),
): SkincareService {
  const photoAnalysis: PhotoAnalysisService = createPhotoAnalysisService(
    createPhotoAnalysisApi(apiClient),
  );

  const getRecommendationById = async (recommendationId: string) => {
    const payload = await apiClient.request<unknown>(
      `/recommendations/${encodeURIComponent(recommendationId)}`,
    );
    return normalizeRecommendation(payload);
  };

  return {
    async getRecommendation() {
      const payload = await apiClient.request<unknown>('/recommendations/latest');
      return normalizeRecommendation(payload);
    },
    async getRecommendationById(recommendationId: string) {
      return getRecommendationById(recommendationId);
    },
    async analyzePhoto(photoUri?: string) {
      if (!photoUri) {
        throw new Error('사진 파일을 찾지 못했어요. 사진을 다시 선택해 주세요.');
      }
      await photoAnalysis.start({ uri: photoUri, type: 'image/jpeg' });
    },
    async startPhotoAnalysis(photo: PhotoAnalysisFile, options) {
      return photoAnalysis.start(photo, options);
    },
    async resumePhotoAnalysis(analysisId: string, options?: PhotoAnalysisPollingOptions) {
      return photoAnalysis.resume(analysisId, options);
    },
  };
}
