import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { DemoCheckoutScreen } from '../src/screens/payment/DemoCheckoutScreen';
import { DemoPaymentCompleteScreen } from '../src/screens/payment/DemoPaymentCompleteScreen';
import type { SkincareDemoController } from '../src/hooks/useSkincareDemo';

const controllerFor = (overrides: Record<string, unknown> = {}) =>
  ({
    recommendation: {
      diagnosis: '건조 경향',
      headline: '추천 세트',
      summary: '추천 결과',
      confidence: 0.8,
      triage: 'NORMAL',
      medicalAdvice: { recommended: false, reasons: [] },
      products: [
        {
          id: 'product-1',
          productUrl: null,
          imageUrl: 'https://images.example.test/product.jpg',
          applicationOrder: 1,
          displayOrder: 1,
          slot: '토너',
          slotKey: 'toner',
          usageGroup: 'CORE_ROUTINE',
          isCoreRoutine: true,
          section: 'basicRoutine',
          supplementalGroup: null,
          goodsNo: 'goods-1',
          brand: '테스트 브랜드',
          name: '테스트 토너',
          price: 12000,
          dailyPrice: 1000,
          dailyUsage: null,
          totalCapacity: null,
          salePrice: 10000,
          recommendationReason: null,
          suitability: {},
          suitabilitySource: null,
          functionalInfo: '',
          unscented: true,
          comedogenicScore: 0,
          order: 1,
        },
      ],
      totalPrice: 10000,
      dailyTotal: 1000,
      purchaseOptions: [
        { durationDays: 14, label: '2주', totalPrice: 14000 },
        { durationDays: 28, label: '4주', totalPrice: 28000 },
      ],
    },
    selectedPurchaseDurationDays: 14,
    selectPurchaseDurationDays: jest.fn(),
    cancelDemoCheckout: jest.fn(),
    completeDemoPayment: jest.fn(),
    finishDemoPayment: jest.fn(),
    ...overrides,
  }) as unknown as SkincareDemoController;

const render = (node: React.ReactElement) => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(node);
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

describe('virtual payment flow', () => {
  it('shows the recommendation bundle and never presents the demo as a real payment', () => {
    const renderer = render(<DemoCheckoutScreen controller={controllerFor()} />);
    const text = textContent(renderer);

    expect(renderer.root.findByProps({ testID: 'checkout-product-product-1' })).toBeTruthy();
    expect(renderer.root.findByProps({ testID: 'purchase-option-14' })).toBeTruthy();
    expect(renderer.root.findByProps({ testID: 'purchase-option-28' })).toBeTruthy();
    expect(text).toContain('14,000원');
    expect(text).toContain('결제 예정 금액');
    expect(text).toContain('실제 결제·주문·배송은 발생하지 않습니다.');
    expect(text).not.toContain('카드번호');
  });

  it('lets the controller choose the four-week server quote', () => {
    const selectPurchaseDurationDays = jest.fn();
    const renderer = render(
      <DemoCheckoutScreen
        controller={controllerFor({ selectedPurchaseDurationDays: 28, selectPurchaseDurationDays })}
      />,
    );

    expect(textContent(renderer)).toContain('28,000원');
    ReactTestRenderer.act(() => {
      renderer.root.findByProps({ testID: 'purchase-option-14' }).props.onPress();
    });
    expect(selectPurchaseDurationDays).toHaveBeenCalledWith(14);
  });

  it('shows a processing state before completing the virtual payment', () => {
    jest.useFakeTimers();
    try {
      const completeDemoPayment = jest.fn();
      const renderer = render(
        <DemoCheckoutScreen controller={controllerFor({ completeDemoPayment })} />,
      );

      ReactTestRenderer.act(() => {
        renderer.root.findByProps({ testID: 'complete-demo-payment' }).props.onPress();
      });
      expect(textContent(renderer)).toContain('가상 결제 처리 중');
      ReactTestRenderer.act(() => {
        jest.advanceTimersByTime(650);
      });
      expect(completeDemoPayment).toHaveBeenCalledTimes(1);
    } finally {
      jest.useRealTimers();
    }
  });

  it('finishes on a separate completion screen with the demo boundary intact', () => {
    const finishDemoPayment = jest.fn();
    const renderer = render(
      <DemoPaymentCompleteScreen controller={controllerFor({ finishDemoPayment })} />,
    );

    expect(renderer.root.findByProps({ testID: 'demo-payment-complete-screen' })).toBeTruthy();
    expect(textContent(renderer)).toContain('가상 결제가');
    expect(textContent(renderer)).toContain('완료됐어요');
    expect(textContent(renderer)).toContain('선택 키트');
    expect(textContent(renderer)).toContain('2주');
    expect(textContent(renderer)).toContain('14,000원');
    expect(textContent(renderer)).toContain('실제 결제·주문·배송은 발생하지 않았습니다.');
    ReactTestRenderer.act(() => {
      renderer.root.findByProps({ testID: 'finish-demo-payment' }).props.onPress();
    });
    expect(finishDemoPayment).toHaveBeenCalledTimes(1);
  });
});
