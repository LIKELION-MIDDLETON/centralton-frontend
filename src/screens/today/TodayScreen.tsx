import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import { SectionTitle } from '../../components/ui/SectionTitle';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface TodayScreenProps {
  controller: SkincareDemoController;
}

export function TodayScreen({ controller }: TodayScreenProps) {
  const {
    dashboard,
    period,
    setPeriod,
    routine,
    completedSteps,
    toggleStep,
    routineAdjusted,
    recoveryActive,
    setSosOpen,
    feedback,
    setFeedback,
  } = controller;

  if (!dashboard) {
    return <View className="flex-1 bg-white" />;
  }

  const completedCount = routine.filter(step =>
    completedSteps.includes(step.id),
  ).length;

  return (
    <ScrollView
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-8 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-sm font-medium text-muted">
            {dashboard.dateLabel}
          </Text>
          <Text className="mt-1 text-[30px] font-light tracking-tight text-ink">
            좋은 아침이에요, {dashboard.userName}님
          </Text>
        </View>
        <Pill label="DEMO" tone="shade" />
      </View>

      <Card
        tone={recoveryActive ? 'pistachio' : 'aloe'}
        className="mt-6 overflow-hidden p-0"
      >
        <View className="p-6">
          <View className="flex-row items-center justify-between">
            <Pill
              label={recoveryActive ? 'SOS 회복 루틴' : '오늘의 포커스'}
              tone="dark"
            />
            <Text className="text-sm font-semibold text-ink">28° · UV 7</Text>
          </View>
          <Text className="mt-8 max-w-[310px] text-[34px] font-light leading-10 tracking-tight text-ink">
            {recoveryActive
              ? '자극 요인은 멈추고, 세 단계로 회복해요.'
              : '건조해지는 오후, 장벽을 한 겹 더.'}
          </Text>
          <Text className="mt-4 text-sm leading-5 text-muted">
            {recoveryActive
              ? '레티놀과 각질 케어는 쉬고 보습·진정 제품만 남겼어요.'
              : dashboard.reason}
          </Text>
        </View>
        <View className="flex-row border-t border-black/10">
          {dashboard.forecast.slice(0, 3).map(day => (
            <View key={day.day} className="flex-1 items-center py-4">
              <Text className="text-xs font-medium text-muted">{day.day}</Text>
              <Text className="mt-1 text-base font-semibold text-ink">
                {day.temperature}°
              </Text>
              <Text className="mt-1 text-xs text-muted">UV {day.uv}</Text>
            </View>
          ))}
        </View>
      </Card>

      {routineAdjusted ? (
        <View className="mt-4 flex-row items-center rounded-card bg-ink px-5 py-4">
          <View className="mr-3 h-2 w-2 rounded-full bg-olive" />
          <Text className="flex-1 text-sm leading-5 text-white">
            Skin Firewall이 저녁 루틴을 안전하게 다시 구성했어요.
          </Text>
        </View>
      ) : null}

      <View className="mb-4 mt-8 flex-row items-end justify-between">
        <View>
          <Text className="text-[22px] font-semibold tracking-tight text-ink">
            오늘의 루틴
          </Text>
          <Text className="mt-1 text-sm text-muted">
            {completedCount}/{routine.length} 단계 완료
          </Text>
        </View>
        <View className="flex-row rounded-full bg-soft p-1">
          {(
            [
              ['morning', '아침'],
              ['evening', '저녁'],
            ] as const
          ).map(([key, label]) => (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected: period === key }}
              onPress={() => setPeriod(key)}
              className={`min-h-12 min-w-16 items-center justify-center rounded-full px-4 ${
                period === key ? 'bg-ink' : 'bg-transparent'
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  period === key ? 'text-white' : 'text-muted'
                }`}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View className="overflow-hidden rounded-card border border-line bg-cream">
        {routine.map((step, index) => {
          const completed = completedSteps.includes(step.id);
          return (
            <Pressable
              key={step.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: completed }}
              onPress={() => toggleStep(step.id)}
              testID={`routine-${step.id}`}
              className={`flex-row px-5 py-5 ${
                index < routine.length - 1 ? 'border-b border-line' : ''
              } ${completed ? 'bg-soft' : 'bg-cream'}`}
            >
              <View
                className={`h-8 w-8 items-center justify-center rounded-full border ${
                  completed ? 'border-ink bg-ink' : 'border-zinc-300 bg-white'
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    completed ? 'text-white' : 'text-ink'
                  }`}
                >
                  {completed ? '완료' : step.order}
                </Text>
              </View>
              <View className="ml-4 flex-1">
                <View className="flex-row items-center">
                  <Text className="text-xs font-semibold text-muted">
                    {step.category}
                  </Text>
                  {step.new ? (
                    <View className="ml-2 rounded-full bg-aloe px-2 py-0.5">
                      <Text className="text-xs font-semibold text-ink">
                        NEW
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text
                  className={`mt-1 text-base font-semibold text-ink ${
                    completed ? 'opacity-40' : ''
                  }`}
                >
                  {step.product}
                </Text>
                <Text className="mt-1 text-sm leading-5 text-muted">
                  {step.instruction}
                </Text>
                {step.wait ? (
                  <Text className="mt-2 text-xs font-semibold text-ink">
                    {step.wait}
                  </Text>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <SectionTitle
        title="10초 피부 체크"
        description="오늘의 느낌이 다음 루틴에 반영돼요."
      />
      <View className="flex-row gap-2">
        {['편안해요', '조금 건조해요', '자극 있어요'].map(item => (
          <Pressable
            key={item}
            accessibilityRole="button"
            onPress={() => {
              setFeedback(item);
              if (item === '자극 있어요') {
                setSosOpen(true);
              }
            }}
            className={`min-h-12 flex-1 items-center justify-center rounded-full border px-2 ${
              feedback === item ? 'border-ink bg-ink' : 'border-line bg-cream'
            }`}
          >
            <Text
              className={`text-center text-xs font-semibold ${
                feedback === item ? 'text-white' : 'text-ink'
              }`}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="mt-8 rounded-card border border-ink bg-cream p-5">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-5">
            <Text className="text-lg font-semibold text-ink">
              피부가 따갑거나 붉어졌나요?
            </Text>
            <Text className="mt-2 text-sm leading-5 text-muted">
              최근 제품을 확인하고 회복 루틴으로 바로 전환할 수 있어요.
            </Text>
          </View>
          <View className="w-24">
            <Button
              variant="outline"
              onPress={() => setSosOpen(true)}
              testID="open-sos"
            >
              SOS
            </Button>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
