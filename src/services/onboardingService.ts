import type { ApiClient } from '../api/client';
import { createApiClient } from '../api/client';
import { runtimeConfig } from '../config/runtime';
import type { BackendSurveyPayload } from './surveyAdapter';

export interface OnboardingService {
  saveSurvey?(payload: BackendSurveyPayload): Promise<void>;
  uploadFrontPhoto?(): Promise<{ uploadId: string }>;
}

const wait = (milliseconds: number) =>
  new Promise<void>(resolve => setTimeout(resolve, milliseconds));

export const demoOnboardingService: OnboardingService = {
  async uploadFrontPhoto() {
    await wait(450);
    return { uploadId: 'demo-front-photo' };
  },
};

export function createSpringOnboardingService(
  apiClient: ApiClient = createApiClient(runtimeConfig.apiBaseUrl),
): OnboardingService {
  return {
    async saveSurvey(payload) {
      await apiClient.request('/me/survey', {
        method: 'PUT',
        body: payload,
      });
    },
  };
}

export const runtimeOnboardingService: OnboardingService = runtimeConfig.apiBaseUrl
  ? createSpringOnboardingService()
  : demoOnboardingService;
