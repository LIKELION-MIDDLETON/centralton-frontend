import {
  demoLowConfidenceRecommendationResponse,
  demoMedicalRecommendationResponse,
  demoOptionalFieldsMissingResponse,
  demoRecommendationResponse,
} from '../src/mocks/recommendation';
import { normalizeRecommendation } from '../src/services/recommendationAdapter';

describe('normalizeRecommendation', () => {
  it('normalizes the Korean AI v5 payload and keeps application order', () => {
    const result = normalizeRecommendation(demoRecommendationResponse);

    expect(result.diagnosis).toBe('건조·민감 경향');
    expect(result.headline).toBe('가볍게 진정하고 수분을 채우는 루틴');
    expect(result.confidence).toBe(0.72);
    expect(result.medicalAdvice).toEqual({ recommended: false, reasons: [] });
    expect(result.products.map(product => [product.order, product.slot])).toEqual([
      [1, '토너'],
      [2, '로션'],
      [3, '크림'],
    ]);
    expect(result.products[0]?.goodsNo).toBe('A000000182686');
    expect(result.products[0]?.suitabilitySource).toBe('실측');
    expect(result.products[0]?.unscented).toBe(true);
    expect(result.totalPrice).toBe(54800);
  });

  it('preserves medical advice so consumers can place it before products', () => {
    const result = normalizeRecommendation(demoMedicalRecommendationResponse);

    expect(result.medicalAdvice).toEqual({
      recommended: true,
      reasons: ['지속되는 증상', '설문상 진단 이력'],
    });
    expect(result.products).toHaveLength(1);
  });

  it('keeps low confidence values for the reference-only state', () => {
    const result = normalizeRecommendation(demoLowConfidenceRecommendationResponse);

    expect(result.confidence).toBeLessThan(0.5);
    expect(result.products).toEqual([]);
  });

  it.each([0, 1, 3])('supports %i products without requiring three slots', count => {
    const products = demoRecommendationResponse.구성.slice(0, count);
    const result = normalizeRecommendation({
      ...demoRecommendationResponse,
      구성: products,
      총액: products.reduce((sum, product) => sum + product.가격, 0),
    });

    expect(result.products).toHaveLength(count);
  });

  it('trims an invalid extra slot at the adapter boundary', () => {
    const result = normalizeRecommendation({
      ...demoRecommendationResponse,
      구성: [...demoRecommendationResponse.구성, demoRecommendationResponse.구성[0]],
    });

    expect(result.products).toHaveLength(3);
  });

  it('renders optional response fields as safely absent', () => {
    const result = normalizeRecommendation(demoOptionalFieldsMissingResponse);

    expect(result.analysisSummary).toBeUndefined();
    expect(result.careRecommendations).toBeUndefined();
    expect(result.disclaimer).toBeUndefined();
    expect(result.reflectedSurvey).toBeUndefined();
    expect(result.products).toEqual([]);
  });

  it('falls back to a product sum when total price is omitted', () => {
    const result = normalizeRecommendation({
      ...demoRecommendationResponse,
      총액: undefined,
    });

    expect(result.totalPrice).toBe(54800);
  });

  it('normalizes an equivalent English fixture for service-level tests', () => {
    const result = normalizeRecommendation({
      diagnosis: 'hydration',
      headline: 'Start with gentle hydration',
      summary: 'A short routine',
      confidence: 0.4,
      triage: 'reference',
      medicalAdvice: { recommended: false, reasons: [] },
      products: [
        {
          order: 1,
          slot: '토너',
          goodsNo: 'TEST-1',
          brand: 'Demo',
          name: 'Hydration toner',
          price: 1000,
          suitability: { hydration: 90 },
          suitabilitySource: 'predicted',
          functionalInfo: 'hydration',
          unscented: false,
          comedogenicScore: null,
        },
      ],
      totalPrice: 1000,
    });

    expect(result.products[0]?.name).toBe('Hydration toner');
    expect(result.confidence).toBe(0.4);
  });

  it('returns a safe empty contract for a missing or malformed payload', () => {
    expect(normalizeRecommendation(null)).toEqual({
      diagnosis: '',
      headline: '',
      summary: '',
      confidence: 0,
      triage: '',
      medicalAdvice: { recommended: false, reasons: [] },
      reflectedSurvey: undefined,
      products: [],
      totalPrice: 0,
      analysisSummary: undefined,
      careRecommendations: undefined,
      disclaimer: undefined,
    });
  });
});
