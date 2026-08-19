import { demoRecommendation } from '../mocks/recommendation';
import type { RecommendationResult } from '../types/recommendation';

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
