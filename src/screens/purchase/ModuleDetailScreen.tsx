import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface ModuleDetailScreenProps {
  controller: SkincareDemoController;
}

export function ModuleDetailScreen({ controller }: ModuleDetailScreenProps) {
  const { selectedModule } = controller;

  if (!selectedModule) {
    return <View className="flex-1 bg-white" />;
  }

  return (
    <View
      testID="module-detail-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
    >
      <View className="flex-row items-center justify-between px-5 pb-3 pt-5">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="추천 목록으로 돌아가기"
          onPress={controller.closeModuleDetail}
          testID="module-detail-back"
          className="min-h-11 min-w-11 items-start justify-center"
        >
          <Text className="text-2xl text-ink">‹</Text>
        </Pressable>
        <Text className="text-sm font-semibold text-ink">모듈 상세</Text>
        <View className="min-w-11" />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10"
        showsVerticalScrollIndicator={false}
      >
        <View className="mt-2 flex-row items-center justify-between">
          <View className="rounded-full border border-aloe bg-aloe px-3 py-2">
            <Text className="text-xs font-semibold text-white">
              {selectedModule.role} 모듈
            </Text>
          </View>
          <Text className="text-xs font-medium text-muted">
            {selectedModule.count}회분 데모 구성
          </Text>
        </View>

        <Text className="mt-6 text-[34px] font-light leading-10 tracking-tight text-ink">
          {selectedModule.name}
        </Text>
        <Text className="mt-4 text-base leading-6 text-muted">
          {selectedModule.summary}
        </Text>

        <View className="mt-7 overflow-hidden rounded-[28px] border border-aloe bg-aloe p-6">
          <Text className="text-xs font-semibold text-white">
            모듈을 쓰는 이유
          </Text>
          <Text className="mt-3 text-xl font-semibold leading-7 text-white">
            오늘 피부가 필요한 단계만{`\n`}가볍게 더해요.
          </Text>
          <Text className="mt-3 text-sm leading-5 text-white">
            모든 제품을 한 번에 늘리지 않고, 피부 흐름에 맞는 모듈만 선택할 수
            있어요.
          </Text>
        </View>

        <View className="mt-8">
          <Text className="text-xl font-semibold text-ink">
            이렇게 사용해요
          </Text>
          <View className="mt-3 rounded-[22px] bg-pistachio px-5 py-4">
            <Text className="text-sm leading-6 text-ink">
              {selectedModule.howToUse}
            </Text>
          </View>
        </View>

        <View className="mt-7">
          <Text className="text-xl font-semibold text-ink">
            기대할 수 있는 점
          </Text>
          <Text className="mt-3 text-sm leading-6 text-muted">
            {selectedModule.expectedEffect}
          </Text>
          <Text className="mt-2 text-xs leading-5 text-muted">
            개인차가 있으며, 피부 질환의 진단·치료·처방을 의미하지 않아요.
          </Text>
        </View>

        <View className="mt-8">
          <View className="flex-row items-end justify-between">
            <Text className="text-xl font-semibold text-ink">구성 제품</Text>
            <Text className="text-xs font-medium text-muted">
              {selectedModule.products.length}개 제품
            </Text>
          </View>
          <View className="mt-3 overflow-hidden rounded-[22px] border border-line bg-cream">
            {selectedModule.products.map((product, index) => (
              <View
                key={product.id}
                className={`px-5 py-4 ${
                  index < selectedModule.products.length - 1
                    ? 'border-b border-line'
                    : ''
                }`}
              >
                <View className="flex-row items-start justify-between gap-3">
                  <View className="flex-1">
                    <Text className="text-xs font-semibold text-aloe">
                      {product.brand}
                    </Text>
                    <Text className="mt-1 text-base font-semibold text-ink">
                      {product.name}
                    </Text>
                    <Text className="mt-1 text-sm leading-5 text-muted">
                      {product.description}
                    </Text>
                  </View>
                  <Text className="text-sm font-semibold text-ink">
                    {product.price.toLocaleString('ko-KR')}원
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View className="border-t border-line bg-white px-5 pb-2 pt-3">
        <Button onPress={controller.openPurchaseDuration} testID="add-module">
          이 모듈 장바구니 담기
        </Button>
        <Text className="mt-2 text-center text-xs leading-4 text-muted">
          실제 결제·배송이 연결되지 않은 데모 구매 흐름입니다.
        </Text>
      </View>
    </View>
  );
}
