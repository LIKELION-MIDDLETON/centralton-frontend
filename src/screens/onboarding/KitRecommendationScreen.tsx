import { Pressable, ScrollView, Text, View } from 'react-native';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface KitRecommendationScreenProps {
  controller: SkincareDemoController;
}

const kitGroups = [
  {
    role: '코어',
    title: '장벽 베이스 키트',
    body: '약산성 세안과 보습을 매일 안정적으로 유지해요.',
  },
  {
    role: '적응',
    title: '진정 밸런스 키트',
    body: '건조 위험과 붉어짐이 높은 날에 선택해 사용해요.',
  },
  {
    role: '비상',
    title: 'SOS 회복 키트',
    body: '자극이 느껴질 때 기능성 제품을 멈추고 진정에 집중해요.',
  },
] as const;

export function KitRecommendationScreen({
  controller,
}: KitRecommendationScreenProps) {
  const { dashboard } = controller;

  if (!dashboard) {
    return <View className="flex-1 bg-white" />;
  }

  return (
    <ScrollView
      testID="kit-recommendation-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-10 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-bold tracking-tight text-ink">
          Morrow
        </Text>
        <View className="rounded-full border border-aloe bg-aloe px-3 py-2">
          <Text className="text-xs font-semibold text-white">
            3 / 3 · 추천 완료
          </Text>
        </View>
      </View>

      <View className="mt-8 overflow-hidden rounded-[30px] bg-aloe p-6">
        <Text className="mt-3 text-[34px] font-light leading-10 tracking-tight text-white">
          보습을 코어로,{`\n`}진정을 필요한 날에.
        </Text>
        <Text className="mt-4 text-sm leading-6 text-white">
          필수 설문과 정면 사진에서 보이는 시각적 특징을 함께 고려한 첫
          추천입니다.
        </Text>
      </View>

      <Text className="mb-3 mt-9 text-[22px] font-semibold tracking-tight text-ink">
        키트별 추천
      </Text>
      <View className="overflow-hidden rounded-[24px] border border-line bg-cream">
        {kitGroups.map((kit, index) => {
          const modules = dashboard.modules.filter(
            module => module.role === kit.role,
          );
          return (
            <View
              key={kit.role}
              className={`p-5 ${
                index < kitGroups.length - 1 ? 'border-b border-line' : ''
              }`}
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-semibold text-muted">
                  {kit.role} 키트
                </Text>
                <View className="rounded-full border border-aloe bg-pistachio px-3 py-1.5">
                  <Text className="text-xs font-semibold text-aloe">
                    {modules.length}개 모듈
                  </Text>
                </View>
              </View>
              <Text className="mt-3 text-xl font-semibold text-ink">
                {kit.title}
              </Text>
              <Text className="mt-2 text-sm leading-5 text-muted">
                {kit.body}
              </Text>
              <View className="mt-4 gap-2">
                {modules.map(module => (
                  <Pressable
                    key={module.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${module.name} 모듈 상세 보기`}
                    onPress={() => controller.openModuleDetail(module.id)}
                    testID={`kit-module-${module.id}`}
                    className="flex-row items-center justify-between rounded-full border border-aloe bg-pistachio px-4 py-3"
                  >
                    <Text className="flex-1 pr-3 text-sm font-semibold text-aloe">
                      {module.name}
                    </Text>
                    <Text className="text-xs font-semibold text-aloe">
                      상세 보기 ›
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          );
        })}
      </View>

      <View className="mt-5 rounded-[24px] bg-pistachio p-5">
        <Text className="text-sm font-semibold text-ink">추천의 근거</Text>
        <Text className="mt-2 text-sm leading-5 text-muted">
          건조함·각질, 오래 지속된 고민, 새 제품에 가끔 반응하는 안전 프로필을
          우선했어요.
        </Text>
      </View>

      <View className="mt-6 rounded-[24px] border border-aloe bg-pistachio px-5 py-4">
        <Text className="text-center text-sm font-semibold text-aloe">
          모듈을 눌러 사용법과 제품 구성을 확인한 뒤 장바구니에 담아주세요.
        </Text>
      </View>
      <Text className="mt-4 text-center text-xs leading-4 text-muted">
        시각적 특징 기반 데모 추천이며 진단·처방이 아닙니다.
      </Text>
    </ScrollView>
  );
}
