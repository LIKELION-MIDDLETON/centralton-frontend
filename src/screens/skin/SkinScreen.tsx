import { ScrollView, Text, View } from 'react-native';
import { Card } from '../../components/ui/Card';
import { Pill } from '../../components/ui/Pill';
import { SectionTitle } from '../../components/ui/SectionTitle';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface SkinScreenProps {
  controller: SkincareDemoController;
}

export function SkinScreen({ controller }: SkinScreenProps) {
  const { recommendation, surveySummaryItems } = controller;

  return (
    <ScrollView
      testID="skin-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-8 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-sm font-medium text-muted">프로필과 기록</Text>
      <Text className="mt-1 text-[34px] font-light tracking-tight text-ink">
        내 피부
      </Text>

      <Card tone="aloe" className="mt-6 p-6">
        <View className="flex-row items-start justify-between">
          <Pill label="피부 프로필" tone="dark" />
          <Text className="text-xs font-semibold text-white">데모 저장</Text>
        </View>
        <Text className="mt-8 text-[30px] font-light leading-9 tracking-tight text-white">
          내 답변과 추천을{`\n`}한곳에서 확인해요.
        </Text>
        <Text className="mt-4 text-sm leading-5 text-white">
          사진 AI 응답이 연결되기 전까지 피부 수치와 추세는 표시하지 않습니다.
        </Text>
      </Card>

      <SectionTitle
        title="최근 추천 결과"
        description="마지막으로 확인한 제품 순서를 기록합니다."
      />
      {recommendation ? (
        <Card>
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-semibold text-ink">
              {recommendation.headline}
            </Text>
            <Pill
              label={
                recommendation.confidence < 0.5 ? '참고용' : '확인 완료'
              }
              tone="shade"
            />
          </View>
          <Text className="mt-2 text-sm leading-5 text-muted">
            {recommendation.products.length}개 제품 ·{' '}
            {recommendation.totalPrice.toLocaleString('ko-KR')}원
          </Text>
        </Card>
      ) : (
        <Card tone="pistachio">
          <Text className="text-sm leading-5 text-muted">
            아직 저장된 추천 결과가 없어요.
          </Text>
        </Card>
      )}

      <SectionTitle title="피부 프로필" description="가입 설문에서 선택한 답변이에요." />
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
              등록된 피부 프로필 정보가 없어요.
            </Text>
          )}
        </View>
      </Card>

      <SectionTitle title="기록 안내" />
      <View className="overflow-hidden rounded-card border border-line bg-cream">
        {[
          ['오늘', '추천 결과 확인', '제품 순서와 주의 안내를 확인했어요.'],
          ['다음 사진', '분석 응답 대기', 'AI 응답 계약이 연결되면 결과를 업데이트합니다.'],
        ].map(([date, title, body], index) => (
          <View
            key={date}
            className={`px-5 py-5 ${index === 0 ? 'border-b border-line' : ''}`}
          >
            <Text className="text-xs font-medium text-muted">{date}</Text>
            <Text className="mt-2 text-base font-semibold text-ink">{title}</Text>
            <Text className="mt-1 text-sm leading-5 text-muted">{body}</Text>
          </View>
        ))}
      </View>

      <Text className="mt-8 text-center text-xs leading-4 text-muted">
        이 기록은 피부질환의 진단이나 치료를 제공하지 않습니다.
      </Text>
    </ScrollView>
  );
}
