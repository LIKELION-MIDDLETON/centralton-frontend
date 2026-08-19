import { demoRecommendation } from '../src/mocks/recommendation';
import { demoSkincareService } from '../src/services/skincareService';

describe('demoSkincareService', () => {
  it('returns the normalized demo result behind the service boundary', async () => {
    await expect(demoSkincareService.getRecommendation()).resolves.toEqual(demoRecommendation);
  });

  it('keeps photo analysis as an asynchronous integration boundary without returning fake metrics', async () => {
    await expect(demoSkincareService.analyzePhoto()).resolves.toBeUndefined();
  });
});
