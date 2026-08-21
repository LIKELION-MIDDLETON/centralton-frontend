import { createSpringOnboardingService } from '../src/services/onboardingService';

test('Spring onboarding service persists the survey through the authenticated API', async () => {
  const request = jest.fn().mockResolvedValue({});
  const service = createSpringOnboardingService({ request } as never);
  const payload = {
    skinType: 'DRY',
    concerns: ['PORES_BLACKHEADS'],
    duration: 'OVER_THREE_MONTHS',
    areas: ['CHEEKS'],
    irritation: 'SOMETIMES',
    diagnosed: 'NONE',
    otherDiagnosis: null,
  };

  await service.saveSurvey?.(payload);

  expect(request).toHaveBeenCalledWith('/me/survey', {
    method: 'PUT',
    body: payload,
  });
});
