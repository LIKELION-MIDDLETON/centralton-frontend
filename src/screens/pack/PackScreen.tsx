import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import { SectionTitle } from '../../components/ui/SectionTitle';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface PackScreenProps {
  controller: SkincareDemoController;
}

export function PackScreen({ controller }: PackScreenProps) {
  const {
    dashboard,
    excludeOwned,
    setExcludeOwned,
    packPrepared,
    setPackPrepared,
    cartSummary,
  } = controller;

  if (!dashboard) {
    return <View className="flex-1 bg-white" />;
  }

  const visibleModules = dashboard.modules.filter(
    module => !(excludeOwned && module.owned),
  );

  return (
    <ScrollView
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-8 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-sm font-medium text-muted">8월 19일 도착 예정</Text>
      <Text className="mt-1 text-[34px] font-light tracking-tight text-ink">
        주간 팩
      </Text>

      <Card tone="aloe" className="mt-6 p-6">
        <View className="flex-row items-start justify-between">
          <Pill label="WEEK 34" tone="dark" />
          <Text className="text-sm font-semibold text-white">
            4개 모듈 · 18회분
          </Text>
        </View>
        <Text className="mt-8 text-[32px] font-light leading-9 tracking-tight text-white">
          이번 주는 보습을 중심으로,{`\n`}UV 대응을 더했어요.
        </Text>
        <Text className="mt-4 text-sm leading-5 text-white">
          목요일 강한 자외선과 금요일 건조 변화에 맞춰 적응 모듈이 달라집니다.
        </Text>

        <View className="mt-7 flex-row gap-2">
          {['코어 2', '적응 2', '비상 1'].map(item => (
            <View
              key={item}
              className="rounded-full border border-white bg-white/10 px-3 py-2"
            >
              <Text className="text-xs font-semibold text-white">{item}</Text>
            </View>
          ))}
        </View>
      </Card>

      {cartSummary ? (
        <View className="mt-4 rounded-card border border-aloe bg-pistachio px-5 py-4">
          <Text className="text-xs font-semibold text-aloe">
            최근 담은 모듈
          </Text>
          <Text className="mt-1 text-base font-semibold text-aloe">
            {dashboard.modules.find(
              module => module.id === cartSummary.moduleId,
            )?.name ?? '추천 모듈'}
          </Text>
          <Text className="mt-1 text-sm leading-5 text-aloe">
            {cartSummary.duration === '4weeks' ? '4주분' : '2주분'} ·{' '}
            {cartSummary.productIds.length}개 제품
          </Text>
        </View>
      ) : null}

      <SectionTitle
        title="팩 구성"
        description="가지고 있는 제품은 빼고 필요한 모듈만 받을 수 있어요."
      />

      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: excludeOwned }}
        onPress={() => {
          setExcludeOwned(!excludeOwned);
          setPackPrepared(false);
        }}
        testID="toggle-owned"
        className={`mb-3 flex-row items-center justify-between rounded-card border p-5 ${
          excludeOwned ? 'border-aloe bg-aloe' : 'border-aloe bg-pistachio'
        }`}
      >
        <View className="flex-1 pr-4">
          <Text
            className={`text-base font-semibold ${
              excludeOwned ? 'text-white' : 'text-aloe'
            }`}
          >
            보유 제품은 팩에서 제외
          </Text>
          <Text
            className={`mt-1 text-sm leading-5 ${
              excludeOwned ? 'text-white' : 'text-aloe'
            }`}
          >
            약산성 클렌저를 이미 가지고 있어요.
          </Text>
        </View>
        <View
          className={`h-8 w-14 justify-center rounded-full px-1 ${
            excludeOwned
              ? 'items-end border border-white bg-white/10'
              : 'items-start border border-aloe bg-pistachio'
          }`}
        >
          <View
            className={`h-6 w-6 rounded-full ${
              excludeOwned ? 'bg-white' : 'bg-aloe'
            }`}
          />
        </View>
      </Pressable>

      <View className="overflow-hidden rounded-card border border-line bg-cream">
        {visibleModules.map((module, index) => (
          <Pressable
            key={module.id}
            accessibilityRole="button"
            accessibilityLabel={`${module.name} 모듈 상세 보기`}
            onPress={() => controller.openModuleDetail(module.id)}
            testID={`pack-module-${module.id}`}
            className={`flex-row items-center px-5 py-5 ${
              index < visibleModules.length - 1 ? 'border-b border-line' : ''
            }`}
          >
            <View
              className={`h-12 w-12 items-center justify-center rounded-2xl ${
                module.role === '비상'
                  ? 'border border-aloe bg-pistachio'
                  : 'border border-aloe bg-aloe'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  module.role === '비상' ? 'text-aloe' : 'text-white'
                }`}
              >
                {module.role}
              </Text>
            </View>
            <View className="ml-4 flex-1">
              <Text className="text-base font-semibold text-ink">
                {module.name}
              </Text>
              <Text className="mt-1 text-sm text-muted">
                제조사 밀봉 미니 · {module.count}회분
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      {excludeOwned ? (
        <View className="mt-3 flex-row items-center rounded-card bg-pistachio px-5 py-4">
          <View className="mr-3 h-2 w-2 rounded-full bg-ink" />
          <Text className="flex-1 text-sm leading-5 text-muted">
            보유 클렌저 7회분을 제외하고 장벽 크림 2회분으로 교체했어요.
          </Text>
        </View>
      ) : null}

      <SectionTitle
        title="이번 주 사용 계획"
        description="D1–D3는 확정, 이후는 날씨에 따라 선택해요."
      />
      <View className="flex-row gap-2">
        {[
          ['D1', 'Calm', '오늘'],
          ['D2', 'UV', '목요일'],
          ['D3', 'Dry', '금요일'],
        ].map(([day, module, note]) => (
          <View key={day} className="flex-1 rounded-card bg-cream p-4">
            <Text className="text-xs font-semibold text-muted">{day}</Text>
            <Text className="mt-4 text-lg font-semibold text-ink">
              {module}
            </Text>
            <Text className="mt-1 text-xs text-muted">{note}</Text>
          </View>
        ))}
      </View>

      <View className="mt-7">
        <Button
          onPress={() => setPackPrepared(true)}
          disabled={packPrepared}
          testID="prepare-pack"
        >
          {packPrepared ? '준비 완료' : '이 구성으로 준비하기'}
        </Button>
      </View>
      {packPrepared ? (
        <View
          testID="pack-prepared"
          className="mt-3 rounded-card bg-aloe px-5 py-4"
        >
          <Text className="text-center text-sm font-semibold text-white">
            데모 주간 팩 구성을 저장했어요.
          </Text>
        </View>
      ) : null}
      <Text className="mt-3 text-center text-xs leading-4 text-zinc-500">
        주문과 배송은 연결되지 않은 데모 화면입니다.
      </Text>
    </ScrollView>
  );
}
