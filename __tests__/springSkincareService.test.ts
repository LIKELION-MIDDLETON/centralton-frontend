import { createSpringSkincareService } from '../src/services/springSkincareService';
import { demoRecommendationResponse } from '../src/mocks/recommendation';

describe('Spring skincare service', () => {
  it('reads the latest recommendation through Spring and normalizes it', async () => {
    const request = jest.fn().mockResolvedValue(demoRecommendationResponse);
    const service = createSpringSkincareService({ request } as never);

    await expect(service.getRecommendation()).resolves.toMatchObject({
      products: expect.arrayContaining([
        expect.objectContaining({ applicationOrder: 1 }),
      ]),
    });
    expect(request).toHaveBeenCalledWith('/recommendations/latest');
  });

  it('uses the completion recommendationId for a direct recommendation lookup', async () => {
    const request = jest.fn().mockResolvedValue(demoRecommendationResponse);
    const service = createSpringSkincareService({ request } as never);

    await service.getRecommendationById?.('recommendation-42');

    expect(request).toHaveBeenCalledWith('/recommendations/recommendation-42');
  });
});

