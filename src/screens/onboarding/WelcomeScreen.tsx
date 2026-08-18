import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { ProfileShortcut } from '../../components/profile/ProfileShortcut';

interface WelcomeScreenProps {
  step: 'welcome' | 'consent';
  onContinue: () => void;
  onComplete: () => void;
  onOpenProfile: () => void;
}

const facts = [
  ['피부', '정면·좌·우 촬영의 시각 특징'],
  ['환경', '7일 날씨와 자외선 변화'],
  ['생활', '보유 제품과 매일의 반응'],
] as const;

export function WelcomeScreen({
  step,
  onContinue,
  onComplete,
  onOpenProfile,
}: WelcomeScreenProps) {
  if (step === 'consent') {
    return (
      <ScrollView
        className="w-full max-w-[640px] flex-1 self-center bg-white"
        contentContainerClassName="px-6 pb-10 pt-8"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          onPress={onContinue}
          className="mb-6 min-h-12 min-w-12 justify-center self-start"
        >
          <Text className="text-sm font-semibold text-ink">이전</Text>
        </Pressable>
        <Text className="text-[38px] font-light leading-[43px] tracking-tight text-ink">
          필요한 정보만,{`\n`}이유를 알고 맡겨요.
        </Text>
        <Text className="mt-4 text-base leading-6 text-muted">
          아래 항목은 각각 목적이 다릅니다. 데모에서는 저장 없이 준비된 프로필을
          사용해요.
        </Text>

        <View className="mt-9 gap-3">
          {[
            ['필수', '피부 사진 분석', '오늘의 루틴을 구성하기 위해 사용'],
            ['필수', '위치 기반 날씨', '행정동 수준 날씨와 UV만 확인'],
            ['선택', '사진 보관', '주간 변화를 비교할 때만 사용'],
          ].map(([tag, title, body]) => (
            <View
              key={title}
              className="rounded-card border border-line bg-cream p-5"
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-4">
                  <Text className="text-lg font-semibold text-ink">
                    {title}
                  </Text>
                  <Text className="mt-2 text-sm leading-5 text-muted">
                    {body}
                  </Text>
                </View>
                <View className="rounded-full border border-aloe bg-aloe px-3 py-1">
                  <Text className="text-xs font-semibold text-white">
                    {tag}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View className="mt-8 rounded-card bg-pistachio p-5">
          <Text className="text-sm font-semibold text-ink">
            다음 단계 · 피부 설문
          </Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            피부 타입과 고민, 지속 기간, 부위, 민감 반응, 진단 이력을 6개
            문항으로 확인해요. 모든 문항은 건너뛸 수 있습니다.
          </Text>
        </View>
        <View className="mt-8">
          <Button onPress={onComplete} testID="complete-onboarding">
            동의하고 설문 시작하기
          </Button>
        </View>
        <Text className="mt-4 text-center text-xs leading-4 text-zinc-500">
          실제 개인정보나 사진은 업로드되지 않습니다.
        </Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="grow px-6 pb-10 pt-9"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-bold tracking-tight text-ink">
          Morrow
        </Text>
        <ProfileShortcut onPress={onOpenProfile} testID="open-profile-welcome" />
      </View>

      <View className="mt-16">
        <Text className="text-[45px] font-light leading-[48px] tracking-[-1px] text-ink">
          오늘의 피부는,{`\n`}어제의 루틴과{`\n`}다르니까.
        </Text>
        <Text className="mt-5 max-w-[330px] text-[17px] leading-7 text-muted">
          피부와 날씨, 가지고 있는 제품을 함께 보고 오늘 바를 순서만 간결하게
          알려드려요.
        </Text>
      </View>

      <View className="my-12 rounded-[28px] bg-aloe p-6">
        <Text className="text-xs font-semibold tracking-wide text-white">
          이번 주 루틴의 근거
        </Text>
        <View className="mt-5 gap-3">
          {facts.map(([title, body], index) => (
            <View key={title} className="flex-row items-center">
              <View className="h-9 w-9 items-center justify-center rounded-full border border-white bg-aloe">
                <Text className="text-sm font-semibold text-white">
                  {index + 1}
                </Text>
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-sm font-semibold text-white">
                  {title}
                </Text>
                <Text className="mt-0.5 text-sm text-white">{body}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className="mt-auto">
        <Button onPress={onContinue} testID="start-onboarding">
          내 루틴 확인하기
        </Button>
        <Text className="mt-4 text-center text-xs leading-4 text-zinc-500">
          분석과 추천은 준비된 데모 데이터로 시뮬레이션됩니다.
        </Text>
      </View>
    </ScrollView>
  );
}
