import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { RecommendationResultScreen } from '../src/screens/onboarding/RecommendationResultScreen';
import type { SkincareDemoController } from '../src/hooks/useSkincareDemo';

const product = (overrides: Record<string, unknown> = {}) =>
  ({
    order: 1,
    applicationOrder: 1,
    displayOrder: 1,
    slot: '토너',
    slotKey: 'toner',
    usageGroup: null,
    isCoreRoutine: true,
    section: 'basicRoutine',
    supplementalGroup: null,
    goodsNo: 'goods-1',
    brand: '테스트 브랜드',
    name: '테스트 제품',
    price: 10000,
    suitability: {},
    suitabilitySource: null,
    functionalInfo: '편안한 보습 케어',
    dailyPrice: null,
    dailyUsage: null,
    totalCapacity: null,
    salePrice: null,
    recommendationReason: null,
    unscented: true,
    comedogenicScore: null,
    ...overrides,
  }) as never;

const recommendation = (overrides: Record<string, unknown> = {}) =>
  ({
    diagnosis: '건조 경향',
    headline: '가볍게 수분을 채워 보세요',
    summary: '피부 상태에 맞춘 추천 결과입니다.',
    confidence: 0.8,
    triage: '미용케어',
    medicalAdvice: { recommended: false, reasons: [] },
    products: [product()],
    totalPrice: 10000,
    dailyTotal: null,
    purchaseOptions: [
      { durationDays: 14, label: '2주', totalPrice: 14000 },
      { durationDays: 28, label: '4주', totalPrice: 28000 },
    ],
    ...overrides,
  }) as never;

const controllerFor = (overrides: Record<string, unknown> = {}) =>
  ({
    recommendation: recommendation(),
    recommendationLoading: false,
    recommendationError: null,
    retryRecommendation: jest.fn(),
    confirmRecommendation: jest.fn(),
    beginDemoCheckout: jest.fn(),
    ...overrides,
  }) as unknown as SkincareDemoController;

const render = (controller: SkincareDemoController) => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <RecommendationResultScreen controller={controller} />,
    );
  });
  return renderer;
};

const textContent = (renderer: ReactTestRenderer.ReactTestRenderer) =>
  renderer.root
    .findAllByType(Text)
    .map(node => node.props.children)
    .flat(Infinity)
    .filter(value => typeof value === 'string')
    .join(' ');

describe('RecommendationResultScreen', () => {
  it('puts medical advice before the recommendation content', () => {
    const renderer = render(
      controllerFor({
        recommendation: recommendation({
          medicalAdvice: { recommended: true, reasons: ['지속되는 증상'] },
        }),
      }),
    );
    const text = textContent(renderer);

    expect(renderer.root.findByProps({ testID: 'medical-advice' })).toBeTruthy();
    expect(text.indexOf('의료 상담 권고')).toBeGreaterThanOrEqual(0);
    expect(text.indexOf('의료 상담 권고')).toBeLessThan(
      text.indexOf('가볍게 수분을 채워 보세요'),
    );
  });

  it('renders seven products as three basic products and auxiliary groups', () => {
    const products = [
      product({ goodsNo: 'toner', slot: '토너', applicationOrder: 1, order: 8 }),
      product({ goodsNo: 'lotion', slot: '로션', applicationOrder: 2, order: 1 }),
      product({ goodsNo: 'cream', slot: '크림', applicationOrder: 3, order: 2 }),
      product({ goodsNo: 'cleanser', slot: '클렌저', applicationOrder: null, usageGroup: 'cleanser' }),
      product({ goodsNo: 'serum', slot: '에센스', applicationOrder: null, usageGroup: 'essence' }),
      product({ goodsNo: 'sun', slot: '선케어', applicationOrder: null, usageGroup: 'sun care' }),
      product({ goodsNo: 'unknown', slot: '새로운 제형', applicationOrder: null, usageGroup: 'TREATMENT' }),
    ];
    const renderer = render(
      controllerFor({ recommendation: recommendation({ products, totalPrice: 80000 }) }),
    );
    const text = textContent(renderer);

    expect(renderer.root.findAllByProps({ testID: 'recommendation-basic-product-toner' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ testID: 'recommendation-basic-product-lotion' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ testID: 'recommendation-basic-product-cream' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ testID: 'recommendation-auxiliary-product-cleanser' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ testID: 'recommendation-auxiliary-product-unknown' }).length).toBeGreaterThan(0);
    expect(renderer.root.findByProps({ testID: 'recommendation-basic-routine' })).toBeTruthy();
    expect(renderer.root.findByProps({ testID: 'recommendation-auxiliary' })).toBeTruthy();
    expect(text).toContain('기본 루틴');
    expect(text).toContain('함께 추천된 제품');
    expect(text).toContain('에센스 · 세럼');
    expect(text).not.toContain('오늘 바를 7단계');
    expect(text).not.toContain('전체 도포 순서');
    expect(text).not.toContain('추천 제품 순서');
  });

  it('does not invent a number for missing application order or unknown slots', () => {
    const renderer = render(
      controllerFor({
        recommendation: recommendation({
          products: [
            product({ goodsNo: 'duplicate-a', slot: '토너', applicationOrder: 1 }),
            product({ goodsNo: 'duplicate-b', slot: '토너', applicationOrder: 1 }),
            product({ goodsNo: 'unknown', slot: '알 수 없음', applicationOrder: null }),
          ],
        }),
      }),
    );

    expect(renderer.root.findAllByProps({ testID: 'recommendation-basic-product-duplicate-a' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ testID: 'recommendation-basic-product-duplicate-b' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ testID: 'recommendation-auxiliary-product-unknown' }).length).toBeGreaterThan(0);
    expect(renderer.root.findAllByProps({ testID: 'recommendation-basic-product-duplicate-a' })[0].findAllByType(Text).some(node => node.props.children === 1)).toBe(true);
  });

  it('shows canonical daily fields first and hides absent recommendation reasons', () => {
    const renderer = render(
      controllerFor({
        recommendation: recommendation({
          products: [
            product({
              dailyPrice: 1000,
              dailyUsage: '2ml',
              totalCapacity: '200ml',
              salePrice: 10000,
              price: 9000,
              recommendationReason: null,
            }),
            product({
              goodsNo: 'fallback',
              applicationOrder: null,
              isCoreRoutine: false,
              section: 'recommendedTogether',
              dailyPrice: null,
              dailyUsage: null,
              totalCapacity: '50g',
              salePrice: 12000,
              recommendationReason: '보습 밸런스를 고려했습니다.',
            }),
          ],
          dailyTotal: 2200,
        }),
      }),
    );
    const text = textContent(renderer);

    expect(text).toContain('1일 예상 1,000원');
    expect(text).toContain('사용량 2ml/일');
    expect(text).toContain('판매가 12,000원');
    expect(text).toContain('총 용량 50g');
    expect(text).toContain('추천 이유 ·');
    expect(text).toContain('보습 밸런스를 고려했습니다.');
    expect(text).not.toContain('추천 이유 · 편안한 보습 케어');
    expect(text).toContain('1일 예상 합계');
  });

  it('shows a secure backend product image and opens the demo checkout', () => {
    const beginDemoCheckout = jest.fn();
    const renderer = render(
      controllerFor({
        recommendation: recommendation({
          products: [product({ imageUrl: 'https://images.example.test/product.jpg' })],
        }),
        beginDemoCheckout,
      }),
    );

    expect(renderer.root.findByProps({ testID: 'product-image-goods-1' })).toBeTruthy();
    ReactTestRenderer.act(() => {
      renderer.root.findByProps({ testID: 'begin-demo-checkout' }).props.onPress();
    });
    expect(beginDemoCheckout).toHaveBeenCalledTimes(1);
  });

  it('uses an honest placeholder for an absent or insecure product image', () => {
    const renderer = render(
      controllerFor({
        recommendation: recommendation({
          products: [product({ imageUrl: 'http://images.example.test/product.jpg' })],
        }),
      }),
    );

    expect(
      renderer.root.findByProps({ testID: 'product-image-fallback-goods-1' }),
    ).toBeTruthy();
  });

  it('handles optional fields and empty products with an actionable state', () => {
    const retry = jest.fn();
    const renderer = render(
      controllerFor({
        recommendation: recommendation({
          diagnosis: '',
          headline: '',
          summary: '',
          products: [],
          analysisSummary: undefined,
          careRecommendations: undefined,
          disclaimer: undefined,
        }),
        recommendationError: '추천 응답이 비어 있어요.',
        retryRecommendation: retry,
      }),
    );

    expect(renderer.root.findByProps({ testID: 'recommendation-basic-empty' })).toBeTruthy();
    expect(renderer.root.findAllByProps({ testID: 'recommendation-auxiliary' })).toHaveLength(0);
    expect(textContent(renderer)).toContain('추천 제품이 아직 없어요.');
  });

  it('keeps an existing result visible while offering retry for a refresh failure', () => {
    const retry = jest.fn();
    const renderer = render(
      controllerFor({
        recommendationError: '네트워크 연결을 확인해 주세요.',
        retryRecommendation: retry,
      }),
    );

    expect(renderer.root.findByProps({ testID: 'recommendation-refresh-error' })).toBeTruthy();
    ReactTestRenderer.act(() => {
      renderer.root.findByProps({ testID: 'retry-recommendation-inline' }).props.onPress();
    });
    expect(retry).toHaveBeenCalledTimes(1);
    expect(renderer.root.findByProps({ testID: 'recommendation-screen' })).toBeTruthy();
  });

  it('shows a loading state and a retry action when no result is available', () => {
    const retry = jest.fn();
    const renderer = render(
      controllerFor({ recommendation: null, recommendationLoading: false, retryRecommendation: retry }),
    );

    expect(renderer.root.findByProps({ testID: 'recommendation-error' })).toBeTruthy();
    ReactTestRenderer.act(() => {
      renderer.root.findByProps({ testID: 'retry-recommendation' }).props.onPress();
    });
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
