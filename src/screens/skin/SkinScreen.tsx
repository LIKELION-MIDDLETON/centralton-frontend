import { ScrollView, Text, View } from 'react-native';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import { SectionTitle } from '../../components/ui/SectionTitle';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import { formatChange } from '../../utils/copy';

interface SkinScreenProps {
  controller: SkincareDemoController;
}

export function SkinScreen({ controller }: SkinScreenProps) {
  const { dashboard, recoveryActive, surveySummaryItems } = controller;

  if (!dashboard) {
    return <View className="flex-1 bg-white" />;
  }

  return (
    <ScrollView
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-8 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-sm font-medium text-muted">
        최근 스캔 · 오늘 오전 8:42
      </Text>
      <Text className="mt-1 text-[34px] font-light tracking-tight text-ink">
        내 피부
      </Text>

      <Card tone="aloe" className="mt-6 p-6">
        <View className="flex-row items-start justify-between">
          <Pill label="4주 기록" tone="dark" />
          <Text className="text-xs font-semibold text-white">
            신뢰도 평균 86%
          </Text>
        </View>
        <Text className="mt-8 text-[32px] font-light leading-9 tracking-tight text-white">
          붉어짐은 줄고,{`\n`}피부결은 안정되고 있어요.
        </Text>
        <Text className="mt-4 text-sm leading-5 text-white/80">
          이번 주 건조 위험 상승은 날씨 변화에 따른 추정치예요. 수분을 직접
          측정한 값은 아닙니다.
        </Text>
      </Card>

      <SectionTitle
        title="변화 추세"
        description="같은 촬영 조건의 주간 기록을 비교해요."
      />
      <View className="gap-3">
        {dashboard.metrics.map(metric => (
          <View key={metric.key} className="rounded-card bg-cream p-5">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-base font-semibold text-ink">
                  {metric.label}
                </Text>
                <Text className="mt-1 text-xs text-muted">
                  {metric.kind === 'estimated' ? '추정 위험도' : '시각 특징'} ·
                  신뢰도 {metric.confidence}%
                </Text>
              </View>
              <View className="items-end">
                <Text className="text-2xl font-light text-ink">
                  {metric.value}
                </Text>
                <Text className="text-xs font-semibold text-muted">
                  전주 {formatChange(metric.change)}
                </Text>
              </View>
            </View>
            <View className="mt-5 h-2 overflow-hidden rounded-full bg-zinc-100">
              <View
                className="h-full rounded-full bg-aloe"
                style={{ width: `${metric.value}%` }}
              />
            </View>
          </View>
        ))}
      </View>

      <SectionTitle
        title="피부 기록"
        description="사용과 반응을 시간 순서로 함께 봅니다."
      />
      <View className="overflow-hidden rounded-card border border-line bg-cream">
        {[
          ['오늘 · 오전 8:42', '주간 재촬영 완료', '건조 위험 +12 · 피부결 +5'],
          [
            '어제 · 오후 10:18',
            recoveryActive ? 'SOS 회복 루틴 전환' : '저녁 피드백',
            recoveryActive
              ? '레티놀 일시 중단 · 3단계 회복'
              : '붉어짐 조금 · 따가움 없음',
          ],
          ['8월 14일', 'Skin Firewall 조정', 'AHA 토너와 레티놀 사용일 분리'],
        ].map(([date, title, body], index) => (
          <View
            key={date}
            className={`px-5 py-5 ${index < 2 ? 'border-b border-line' : ''}`}
          >
            <Text className="text-xs font-medium text-muted">{date}</Text>
            <Text className="mt-2 text-base font-semibold text-ink">
              {title}
            </Text>
            <Text className="mt-1 text-sm leading-5 text-muted">{body}</Text>
          </View>
        ))}
      </View>

      <SectionTitle title="안전 프로필" />
      <Card tone="pistachio">
        <View className="flex-row flex-wrap gap-2">
          {surveySummaryItems.length > 0 ? (
            surveySummaryItems.map(item => (
              <View
                key={item.key}
                className="rounded-full border border-aloe bg-pistachio px-3 py-2"
              >
                <Text className="text-xs font-semibold text-aloe">
                  {item.label}
                </Text>
              </View>
            ))
          ) : (
            <Text className="text-sm leading-5 text-muted">
              선택한 프로필 정보가 없어요. 설문을 건너뛴 상태입니다.
            </Text>
          )}
        </View>
        <Text className="mt-4 text-xs leading-4 text-muted">
          복용약·치료·임신·수유 정보는 선택 항목이며 데모 프로필에는 저장되지
          않았습니다.
        </Text>
      </Card>

      <Text className="mt-8 text-center text-xs leading-4 text-zinc-500">
        이 기록은 피부질환의 진단이나 치료를 제공하지 않습니다.
      </Text>
    </ScrollView>
  );
}
