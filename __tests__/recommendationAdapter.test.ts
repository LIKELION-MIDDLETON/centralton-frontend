import {
  demoSevenProductRecommendationResponse,
  demoLowConfidenceRecommendationResponse,
  demoMedicalRecommendationResponse,
  demoOptionalFieldsMissingResponse,
  demoRecommendationResponse,
} from '../src/mocks/recommendation';
import { normalizeRecommendation, slotKeyFor } from '../src/services/recommendationAdapter';

const fs = require('fs') as { readFileSync(path: string, encoding: string): string };
const backendFixtureRoot =
  '/Users/seokamoto/Documents/중앙톤/centralton-api/src/test/resources/fixtures';
const backendFixture = (path: string) =>
  JSON.parse(fs.readFileSync(`${backendFixtureRoot}/${path}`, 'utf8')) as unknown;

describe('normalizeRecommendation', () => {
  it('normalizes the Korean AI v5 payload and keeps application order', () => {
    const result = normalizeRecommendation(demoRecommendationResponse);

    expect(result.diagnosis).toBe('건조·민감 경향');
    expect(result.headline).toBe('가볍게 진정하고 수분을 채우는 루틴');
    expect(result.confidence).toBe(0.72);
    expect(result.medicalAdvice).toEqual({ recommended: false, reasons: [] });
    expect(result.products.map(product => [product.applicationOrder, product.displayOrder, product.slot])).toEqual([
      [1, 1, '토너'],
      [2, 2, '로션'],
      [3, 3, '크림'],
    ]);
    expect(result.products.every(product => product.isCoreRoutine)).toBe(true);
    expect(result.products.map(product => product.section)).toEqual([
      'basicRoutine',
      'basicRoutine',
      'basicRoutine',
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

  it.each([0, 1, 2, 3])('supports %i products without requiring three slots', count => {
    const products = demoRecommendationResponse.구성.slice(0, count);
    const result = normalizeRecommendation({
      ...demoRecommendationResponse,
      구성: products,
      총액: products.reduce((sum, product) => sum + product.가격, 0),
    });

    expect(result.products).toHaveLength(count);
  });

  it('supports the maximum seven-product recommendation bundle', () => {
    const result = normalizeRecommendation(demoSevenProductRecommendationResponse);

    expect(result.products).toHaveLength(7);
    expect(result.products.slice(0, 3).map(product => product.applicationOrder)).toEqual([1, 2, 3]);
    expect(result.products.slice(3).every(product => product.applicationOrder === null)).toBe(true);
    expect(result.products.slice(3).every(product => product.section === 'recommendedTogether')).toBe(true);
    expect(result.products.slice(3).map(product => product.supplementalGroup)).toEqual([
      'cleanser/remover',
      'essence/serum',
      'sun-care',
      'mist/special-care',
    ]);
  });

  it('consumes the backend AI v5 PR9 fixture with canonical daily fields and a dynamic core slot', () => {
    const result = normalizeRecommendation(
      backendFixture('ai-v5/recommend-response-pr9.json'),
    );

    expect(result.products).toHaveLength(7);
    expect(result.dailyTotal).toBe(4286);
    expect(result.purchaseOptions).toEqual([]);
    expect(result.products[0]).toMatchObject({
      goodsNo: 'A1',
      dailyPrice: 1000,
      dailyUsage: '2ml',
      totalCapacity: '200ml',
      salePrice: 10000,
      recommendationReason: null,
      applicationOrder: 1,
      displayOrder: 1,
    });
    expect(result.products[1]?.recommendationReason).toBe('장벽 보습 성분을 고려했습니다.');
    expect(result.products[2]).toMatchObject({
      slot: '수분크림',
      applicationOrder: 3,
      isCoreRoutine: true,
      section: 'basicRoutine',
    });
    expect(result.products[5]).toMatchObject({
      dailyPrice: null,
      dailyUsage: null,
      totalCapacity: '50g',
      salePrice: 20000,
      applicationOrder: null,
      section: 'recommendedTogether',
    });
  });

  it('consumes backend public fixtures with nullable fields and stable display ordering', () => {
    const result = normalizeRecommendation(
      backendFixture('public/recommendation-7-products.json'),
    );

    expect(result.products).toHaveLength(7);
    expect(result.products.map(product => product.displayOrder)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(result.products.slice(0, 3).map(product => product.applicationOrder)).toEqual([1, 2, 3]);
    expect(result.products.slice(3).every(product => product.applicationOrder === null)).toBe(true);
    expect(result.products[6]?.supplementalGroup).toBe('mist/special-care');
    expect(result.purchaseOptions).toEqual([
      { durationDays: 14, label: '2주', totalPrice: 60004 },
      { durationDays: 28, label: '4주', totalPrice: 120008 },
    ]);
  });

  it('prefers canonical sale and daily fields while retaining legacy fallbacks', () => {
    const result = normalizeRecommendation({
      totalPrice: 111,
      dailyTotal: 22,
      products: [{
        displayOrder: 1,
        slot: '토너',
        price: 999,
        salePrice: 111,
        dailyPrice: 22,
        dailyUsage: '2ml',
        totalCapacity: '200ml',
      }],
    });

    expect(result.totalPrice).toBe(111);
    expect(result.dailyTotal).toBe(22);
    expect(result.products[0]).toMatchObject({
      price: 111,
      salePrice: 111,
      dailyPrice: 22,
      dailyUsage: '2ml',
      totalCapacity: '200ml',
    });
  });

  it('normalizes the Spring response aliases without exposing wire names to screens', () => {
    const result = normalizeRecommendation({
      totalPrice: null,
      totalPriceDaily: 100,
      products: [{
        displayOrder: 1,
        applicationOrder: 1,
        slot: '토너',
        dailyPrice: 100,
        dailyVolume: '2ml',
        totalVolume: '100ml',
        salePrice: 4000,
        recommendationReason: '장벽 보습',
      }],
    });

    expect(result).toMatchObject({ totalPrice: null, dailyTotal: 100 });
    expect(result.products[0]).toMatchObject({
      dailyPrice: 100,
      dailyUsage: '2ml',
      totalCapacity: '100ml',
      salePrice: 4000,
      recommendationReason: '장벽 보습',
    });
  });

  it('caps an unexpected response above the contract maximum without trimming to three', () => {
    const result = normalizeRecommendation({
      ...demoRecommendationResponse,
      구성: Array.from({ length: 10 }, (_, index) => ({
        ...demoRecommendationResponse.구성[0],
        displayOrder: index + 1,
        goods_no: `TEST-${index + 1}`,
      })),
    });

    expect(result.products).toHaveLength(7);
  });

  it('sorts by display order while preserving application order and auxiliary grouping', () => {
    const result = normalizeRecommendation({
      diagnosis: 'test',
      products: [
        { slot: '보조 제품', displayOrder: 3, applicationOrder: null },
        { slot: '크림', displayOrder: 1, applicationOrder: 3 },
        { slot: '토너', displayOrder: 2, applicationOrder: null },
      ],
    });

    expect(result.products.map(product => product.slot)).toEqual(['크림', '토너', '보조 제품']);
    expect(result.products.map(product => product.applicationOrder)).toEqual([3, null, null]);
    expect(result.products[1]?.isCoreRoutine).toBe(false);
    expect(result.products[2]?.supplementalGroup).toBe('other');
  });

  it('does not infer application order for an auxiliary product or renumber duplicates', () => {
    const result = normalizeRecommendation({
      products: [
        { slot: '토너', displayOrder: 1, applicationOrder: 1 },
        { slot: '토너', displayOrder: 2, applicationOrder: null },
        { slot: '로션', displayOrder: 3, applicationOrder: 3 },
        { slot: '크림', displayOrder: 4, applicationOrder: 3 },
        { slot: '클렌저', displayOrder: 5 },
      ],
    });

    expect(result.products.map(product => product.applicationOrder)).toEqual([1, null, 3, 3, null]);
    expect(result.products[4]?.section).toBe('recommendedTogether');
    expect(result.products[4]?.order).toBe(5);
  });

  it('keeps display gaps stable without turning card positions into usage steps', () => {
    const result = normalizeRecommendation({
      products: [
        { slot: '토너', displayOrder: 8, applicationOrder: 1 },
        { slot: '클렌저', displayOrder: 3, applicationOrder: null },
        { slot: '크림', displayOrder: 1, applicationOrder: 3 },
      ],
    });

    expect(result.products.map(product => product.displayOrder)).toEqual([1, 3, 8]);
    expect(result.products.map(product => product.applicationOrder)).toEqual([3, null, 1]);
    expect(result.products.map(product => product.order)).toEqual([1, 3, 8]);
  });

  it('preserves backend links and keeps deprecated order as displayOrder', () => {
    const result = normalizeRecommendation({
      products: [{
        id: 'backend-product-1',
        productUrl: 'https://shop.example/products/1',
        imageUrl: 'https://images.example/products/1.jpg',
        order: 8,
        displayOrder: 2,
        applicationOrder: 1,
        slot: '토너',
      }],
    });

    expect(result.products[0]).toMatchObject({
      id: 'backend-product-1',
      productUrl: 'https://shop.example/products/1',
      imageUrl: 'https://images.example/products/1.jpg',
      displayOrder: 2,
      order: 2,
      applicationOrder: 1,
    });
  });

  it('uses an explicit core application order when the backend renames a slot', () => {
    const result = normalizeRecommendation({
      products: [{ slot: '진단별 집중 케어', applicationOrder: 3, displayOrder: 3 }],
    });

    expect(result.products[0]?.applicationOrder).toBe(3);
    expect(result.products[0]?.isCoreRoutine).toBe(true);
    expect(result.products[0]?.section).toBe('basicRoutine');
  });

  it('keeps a diagnosis-specific third core slot in the basic routine', () => {
    const result = normalizeRecommendation({
      products: [{
        id: 'dynamic-cream',
        slot: '논코메도닉 수분젤',
        displayOrder: 3,
        applicationOrder: 3,
      }],
    });

    expect(result.products[0]).toMatchObject({
      applicationOrder: 3,
      displayOrder: 3,
      isCoreRoutine: true,
      section: 'basicRoutine',
    });
  });

  it('supports legacy canonical display slots only when applicationOrder is absent', () => {
    const legacy = normalizeRecommendation({
      products: [{ slot: '크림', displayOrder: 3 }],
    });
    const explicitNull = normalizeRecommendation({
      products: [{ slot: '크림', displayOrder: 3, applicationOrder: null }],
    });

    expect(legacy.products[0]).toMatchObject({ applicationOrder: 3, isCoreRoutine: true });
    expect(explicitNull.products[0]).toMatchObject({ applicationOrder: null, isCoreRoutine: false });
  });

  it('recognizes known slot aliases and safely returns unknown for new values', () => {
    expect(slotKeyFor('스킨_토너')).toBe('toner');
    expect(slotKeyFor('워터/밀크')).toBe('lotion');
    expect(slotKeyFor('워터·밀크')).toBe('lotion');
    expect(slotKeyFor('essence/serum')).toBe('essence');
    expect(slotKeyFor('mask/pack')).toBe('unknown');
    expect(slotKeyFor('new-backend-slot')).toBe('unknown');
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
      dailyTotal: null,
      purchaseOptions: [],
      analysisSummary: undefined,
      careRecommendations: undefined,
      disclaimer: undefined,
    });
  });
});
