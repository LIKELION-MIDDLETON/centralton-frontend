import { demoRecommendation } from '../mocks/recommendation';
import type { RecommendationResult } from '../types/recommendation';
import type {
  PhotoAnalysisCompletion,
  PhotoAnalysisCreateOptions,
  PhotoAnalysisFile,
  PhotoAnalysisPollingOptions,
} from '../types/photoAnalysis';
import { runtimeConfig } from '../config/runtime';
import { createSpringSkincareService } from './springSkincareService';

/**
 * Boundary for the recommendation and photo-analysis integrations.
 * The current implementation is a local demo only; it does not claim that an
 * AI endpoint or photo upload has completed.
 */
export interface PhotoAnalysisService {
  analyzePhoto(photoUri?: string): Promise<void>;
}

export interface SkincareService extends PhotoAnalysisService {
  getRecommendation(): Promise<RecommendationResult>;
  /** Available only for the configured Spring integration. */
  getRecommendationById?(recommendationId: string): Promise<RecommendationResult>;
  startPhotoAnalysis?(
    photo: PhotoAnalysisFile,
    options?: PhotoAnalysisCreateOptions & PhotoAnalysisPollingOptions,
  ): Promise<PhotoAnalysisCompletion>;
  resumePhotoAnalysis?(
    analysisId: string,
    options?: PhotoAnalysisPollingOptions,
  ): Promise<PhotoAnalysisCompletion>;
}

export type RecommendationService = SkincareService;

const wait = (milliseconds: number) =>
  new Promise<void>(resolve => setTimeout(resolve, milliseconds));

export const demoSkincareService: SkincareService = {
  async getRecommendation() {
    await wait(250);
    return demoRecommendation;
  },
  async analyzePhoto(_photoUri?: string) {
    // Keep the asynchronous boundary so a real upload/analysis client can be
    // introduced without changing the onboarding controller.
    await wait(900);
  },
};

export const demoRecommendationService = demoSkincareService;

/**
 * Runtime boundary: a configured build talks to Spring; tests and explicit
 * local demo builds keep using the fixture service. This selection is made
 * here rather than in screens so the AI/mock boundary stays explicit.
 */
export const runtimeSkincareService: SkincareService = runtimeConfig.apiBaseUrl
  ? createSpringSkincareService()
  : demoSkincareService;
