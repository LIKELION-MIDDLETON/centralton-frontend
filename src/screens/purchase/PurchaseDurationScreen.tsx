import { Pressable, ScrollView, Text, View } from 'react-native';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import type { PurchaseDuration } from '../../types/purchase';

interface PurchaseDurationScreenProps {
  controller: SkincareDemoController;
}

const durationOptions: Array<{
  id: PurchaseDuration;
  title: string;
  caption: string;
  multiplier: number;
}> = [
  {
    id: '2weeks',
    title: '2주분',
    caption: '먼저 써보고 내 루틴에 맞춰요',
    multiplier: 1,
  },
  {
    id: '4weeks',
    title: '4주분',
    caption: '한 달 루틴을 끊김 없이 이어가요',
    multiplier: 2,
  },
];

export function PurchaseDurationScreen({
  controller,
}: PurchaseDurationScreenProps) {
  const { selectedModule } = controller;

  if (!selectedModule) {
    return <View className="flex-1 bg-white" />;
  }

  const basePrice = selectedModule.products.reduce(
    (total, product) => total + product.price,
    0,
  );

  return (
    <View
      testID="purchase-duration-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
    >
      <View className="flex-row items-center justify-between px-5 pb-3 pt-5">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="모듈 상세로 돌아가기"
          onPress={controller.backFromPurchaseDuration}
          testID="purchase-duration-back"
          className="min-h-11 min-w-11 items-start justify-center"
        >
          <Text className="text-2xl text-ink">‹</Text>
        </Pressable>
        <Text className="text-sm font-semibold text-ink">장바구니 구성</Text>
        <Text className="text-xs font-semibold text-aloe">1 / 2</Text>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10 pt-6"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-[34px] font-light leading-10 tracking-tight text-ink">
          몇 주분을{`\n`}준비할까요?
        </Text>
        <Text className="mt-4 text-base leading-6 text-muted">
          {selectedModule.name}에 필요한 기간을 고르면 다음 단계에서 제품을 골라
          담을 수 있어요.
        </Text>

        <View className="mt-8 overflow-hidden rounded-[24px] border border-line bg-cream">
          {durationOptions.map((option, index) => (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityLabel={`${option.title} 선택`}
              onPress={() => controller.selectPurchaseDuration(option.id)}
              testID={`purchase-duration-${option.id}`}
              className={`min-h-[112px] flex-row items-center justify-between px-5 py-5 ${
                index < durationOptions.length - 1 ? 'border-b border-line' : ''
              }`}
            >
              <View className="flex-1 pr-4">
                <Text className="text-xl font-semibold text-ink">
                  {option.title}
                </Text>
                <Text className="mt-1 text-sm leading-5 text-muted">
                  {option.caption}
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-base font-semibold text-aloe">
                  {(basePrice * option.multiplier).toLocaleString('ko-KR')}
                  원부터
                </Text>
                <View className="mt-2 rounded-full border border-aloe bg-pistachio px-3 py-1.5">
                  <Text className="text-xs font-semibold text-aloe">선택</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        <View className="mt-6 rounded-[22px] bg-pistachio px-5 py-4">
          <Text className="text-sm font-semibold text-ink">기간을 고른 뒤</Text>
          <Text className="mt-1 text-sm leading-5 text-muted">
            모듈 안에서 필요한 제품만 남기거나 전체를 선택할 수 있어요.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
