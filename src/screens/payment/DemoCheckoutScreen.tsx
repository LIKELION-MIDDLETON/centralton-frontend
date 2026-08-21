import { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import type { RecommendationProduct } from '../../types/recommendation';

interface DemoCheckoutScreenProps {
  controller: SkincareDemoController;
}

const formatPrice = (price: number | null) =>
  price === null ? '가격 정보 없음' : `${price.toLocaleString('ko-KR')}원`;

const secureImageUrl = (value: string | null | undefined) =>
  typeof value === 'string' && /^https:\/\//i.test(value.trim()) ? value.trim() : '';

const productKey = (product: RecommendationProduct, index: number) =>
  product.id || product.goodsNo || `${product.slot}-${index}`;

export function DemoCheckoutScreen({ controller }: DemoCheckoutScreenProps) {
  const [submitting, setSubmitting] = useState(false);
  const paymentTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recommendation = controller.recommendation;
  const products = recommendation?.products ?? [];
  const purchaseOptions = recommendation?.purchaseOptions ?? [];
  const selectedOption = purchaseOptions.find(
    option => option.durationDays === controller.selectedPurchaseDurationDays,
  );
  const totalPrice = selectedOption?.totalPrice ?? null;

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!submitting) controller.cancelDemoCheckout();
      return true;
    });
    return () => subscription.remove();
  }, [controller, submitting]);

  useEffect(
    () => () => {
      if (paymentTimer.current) clearTimeout(paymentTimer.current);
    },
    [],
  );

  const completePayment = () => {
    if (submitting || products.length === 0 || totalPrice === null) return;
    setSubmitting(true);
    paymentTimer.current = setTimeout(() => {
      controller.completeDemoPayment();
    }, 650);
  };

  return (
    <ScrollView
      testID="demo-checkout-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-10 pt-4"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          disabled={submitting}
          onPress={controller.cancelDemoCheckout}
          testID="cancel-demo-checkout"
          className="min-h-12 items-center justify-center rounded-full border border-aloe bg-pistachio px-4"
          style={({ pressed }) => ({ opacity: pressed || submitting ? 0.55 : 1 })}
        >
          <Text className="text-sm font-semibold text-aloe">추천으로 돌아가기</Text>
        </Pressable>
        <Pill label="가상 결제" tone="mint" />
      </View>

      <Text className="mt-8 text-[38px] font-light leading-[43px] tracking-tight text-ink">
        추천 세트를{`\n`}확인해 주세요
      </Text>
      <Text className="mt-3 text-sm leading-5 text-muted">
        화면 동작을 확인하기 위한 데모입니다. 실제 결제·주문·배송은 발생하지 않습니다.
      </Text>

      <View className="mt-7">
        <Text className="text-[22px] font-semibold tracking-tight text-ink">사용 기간 선택</Text>
        <Text className="mt-1 text-sm leading-5 text-muted">
          AI가 제공한 1일 예상 합계에 선택한 일수를 적용한 맞춤 키트 금액입니다.
        </Text>
        <View className="mt-3 flex-row gap-3">
          {purchaseOptions.map(option => {
            const selected = option.durationDays === controller.selectedPurchaseDurationDays;
            const unavailable = option.totalPrice === null;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: selected, disabled: unavailable }}
                disabled={unavailable || submitting}
                key={option.durationDays}
                onPress={() => controller.selectPurchaseDurationDays(option.durationDays)}
                testID={`purchase-option-${option.durationDays}`}
                className={`min-h-24 flex-1 justify-between rounded-card border p-4 ${
                  selected ? 'border-aloe bg-pistachio' : 'border-line bg-white'
                }`}
                style={({ pressed }) => ({ opacity: pressed || unavailable ? 0.55 : 1 })}
              >
                <Text className="text-base font-semibold text-ink">{option.label} 키트</Text>
                <Text className="mt-2 text-lg font-bold text-aloe">
                  {formatPrice(option.totalPrice)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="mt-7 overflow-hidden rounded-card border border-line bg-cream">
        {products.map((product, index) => {
          const imageUrl = secureImageUrl(product.imageUrl);
          return (
            <View
              key={productKey(product, index)}
              className={`flex-row items-center gap-4 p-4 ${index < products.length - 1 ? 'border-b border-line' : ''}`}
              testID={`checkout-product-${productKey(product, index)}`}
            >
              <View className="h-16 w-16 overflow-hidden rounded-card border border-line bg-soft">
                {imageUrl ? (
                  <Image
                    accessibilityLabel={`${product.name} 상품 이미지`}
                    className="h-full w-full"
                    resizeMode="contain"
                    source={{ uri: imageUrl }}
                  />
                ) : (
                  <View className="h-full w-full items-center justify-center px-2">
                    <Text className="text-center text-[11px] font-semibold leading-4 text-muted">
                      이미지 준비 중
                    </Text>
                  </View>
                )}
              </View>
              <View className="flex-1">
                <Text className="text-xs font-semibold text-muted">{product.brand}</Text>
                <Text className="mt-1 text-base font-semibold leading-5 text-ink">
                  {product.name}
                </Text>
                <Text className="mt-1 text-xs text-aloe">{product.slot}</Text>
              </View>
              <Text className="text-sm font-semibold text-ink">
                {product.dailyPrice === null
                  ? '일일 금액 없음'
                  : `1일 ${formatPrice(product.dailyPrice)}`}
              </Text>
            </View>
          );
        })}
      </View>

      <View className="mt-6">
        <Text className="text-[22px] font-semibold tracking-tight text-ink">가상 결제수단</Text>
        <Card tone="pistachio" className="mt-3">
          <View className="flex-row items-center justify-between gap-4">
            <View className="flex-1">
              <Text className="text-base font-semibold text-ink">Packly 데모 결제</Text>
              <Text className="mt-1 text-sm leading-5 text-muted">
                결제 정보가 저장되거나 외부 결제사로 전송되지 않습니다.
              </Text>
            </View>
            <Pill label="DEMO" tone="mint" />
          </View>
        </Card>
      </View>

      <View className="mt-6 border-t border-line pt-5">
        <View className="flex-row items-center justify-between">
          <Text className="text-base font-semibold text-ink">
            {selectedOption?.label ?? '선택 기간'} 결제 예정 금액
          </Text>
          <Text className="text-[22px] font-bold text-ink">{formatPrice(totalPrice)}</Text>
        </View>
        <Text className="mt-2 text-xs leading-4 text-muted">
          서버가 AI의 1일 예상 합계로 계산한 기간별 금액을 그대로 표시하며 앱에서 다시 계산하지 않습니다.
        </Text>
      </View>

      <View className="mt-7">
        <Button
          disabled={submitting || products.length === 0 || totalPrice === null}
          onPress={completePayment}
          testID="complete-demo-payment"
        >
          {submitting
            ? '가상 결제 처리 중'
            : `${selectedOption?.label ?? '기간'} 가상 결제 완료하기`}
        </Button>
      </View>
    </ScrollView>
  );
}
