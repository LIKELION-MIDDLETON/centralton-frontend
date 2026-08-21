import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface DemoPaymentCompleteScreenProps {
  controller: SkincareDemoController;
}

const formatPrice = (price: number | null) =>
  price === null ? '가격 정보 없음' : `${price.toLocaleString('ko-KR')}원`;

export function DemoPaymentCompleteScreen({ controller }: DemoPaymentCompleteScreenProps) {
  const recommendation = controller.recommendation;
  const productCount = recommendation?.products.length ?? 0;
  const selectedOption = recommendation?.purchaseOptions.find(
    option => option.durationDays === controller.selectedPurchaseDurationDays,
  );
  const totalPrice = selectedOption?.totalPrice ?? null;

  return (
    <ScrollView
      testID="demo-payment-complete-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="flex-grow px-5 pb-10 pt-8"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-1 justify-center">
        <View
          accessibilityLabel="가상 결제 완료"
          accessible
          className="h-24 w-24 items-center justify-center self-center rounded-full bg-aloe"
        >
          <View style={styles.checkMark}>
            <View className="absolute bg-white" style={styles.checkShort} />
            <View className="absolute bg-white" style={styles.checkLong} />
          </View>
        </View>

        <View className="mt-6 items-center">
          <Pill label="결제 완료 · DEMO" tone="mint" />
          <Text className="mt-5 text-center text-[38px] font-light leading-[43px] tracking-tight text-ink">
            가상 결제가{`\n`}완료됐어요
          </Text>
          <Text className="mt-3 text-center text-sm leading-5 text-muted">
            실제 결제·주문·배송은 발생하지 않았습니다. 이제 추천 루틴을 앱에서 확인할 수 있어요.
          </Text>
        </View>

        <Card tone="pistachio" className="mt-8">
          <View className="flex-row items-center justify-between border-b border-line pb-4">
            <Text className="text-sm font-semibold text-muted">선택 키트</Text>
            <Text className="text-base font-semibold text-ink">
              {selectedOption?.label ?? '기간 정보 없음'} · {productCount}개 제품
            </Text>
          </View>
          <View className="flex-row items-center justify-between pt-4">
            <Text className="text-sm font-semibold text-muted">표시 금액</Text>
            <Text className="text-base font-semibold text-ink">{formatPrice(totalPrice)}</Text>
          </View>
        </Card>
      </View>

      <View className="mt-8">
        <Button onPress={controller.finishDemoPayment} testID="finish-demo-payment">
          오늘 루틴 시작하기
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  checkMark: {
    height: 42,
    width: 48,
  },
  checkShort: {
    height: 6,
    left: 4,
    top: 23,
    transform: [{ rotate: '42deg' }],
    width: 20,
  },
  checkLong: {
    height: 6,
    left: 15,
    top: 18,
    transform: [{ rotate: '-48deg' }],
    width: 34,
  },
});
