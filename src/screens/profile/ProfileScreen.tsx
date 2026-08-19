import { useEffect } from 'react';
import {
  BackHandler,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface ProfileScreenProps {
  controller: SkincareDemoController;
}

export function ProfileScreen({ controller }: ProfileScreenProps) {
  const {
    currentUser,
    surveySummaryItems,
    googleLinked,
    googleLinkLoading,
    googleLinkError,
    linkGoogle,
  } = controller;

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        controller.closeProfile();
        return true;
      },
    );
    return () => subscription.remove();
  }, [controller]);

  if (!currentUser) {
    return <View className="flex-1 bg-white" />;
  }

  return (
    <ScrollView
      testID="profile-screen"
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="px-5 pb-10 pt-4"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-row items-center justify-between">
        <Pressable
          accessibilityLabel="이전 화면으로"
          accessibilityRole="button"
          hitSlop={6}
          onPress={controller.closeProfile}
          testID="profile-back"
          className="min-h-12 flex-row items-center justify-center rounded-full border border-aloe bg-pistachio px-4"
          style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
        >
          <Text className="mr-2 text-lg leading-5 text-aloe">‹</Text>
          <Text className="text-sm font-semibold text-aloe">이전</Text>
        </Pressable>
        <Text className="text-base font-bold tracking-tight text-ink">
          Morrow
        </Text>
        <View className="w-[76px]" />
      </View>

      <Text className="mt-8 text-sm font-medium text-muted">나의 계정</Text>
      <Text className="mt-1 text-[38px] font-light leading-[43px] tracking-tight text-ink">
        마이페이지
      </Text>

      <View className="relative mt-6 pb-3 pr-2">
        <View
          className="absolute bottom-0 left-3 right-0 top-3 border border-aloe bg-pistachio"
          style={styles.frameOffset}
        />
        <View
          className="overflow-hidden bg-aloe px-6 py-7"
          style={styles.frameMain}
        >
          <View className="flex-row items-start justify-between">
            <View className="h-16 w-16 items-center justify-center rounded-full border border-aloe bg-pistachio">
              <Text className="text-lg font-bold text-aloe">
                {currentUser.initials}
              </Text>
            </View>
            <View className="rounded-full border border-white bg-aloe px-3 py-2">
              <Text className="text-xs font-semibold text-white">
                Centralton 계정
              </Text>
            </View>
          </View>
          <Text className="mt-8 text-[32px] font-light leading-9 tracking-tight text-white">
            {currentUser.name}님의{`\n`}루틴 아카이브
          </Text>
          <Text className="mt-4 text-sm leading-5 text-white">
            서버에서 확인한 계정과 온보딩 상태를 이 화면에서 관리해요.
          </Text>
        </View>
      </View>

      <Text className="mb-3 mt-9 text-[22px] font-semibold tracking-tight text-ink">
        계정 정보
      </Text>
      <Card>
        <View className="border-b border-line pb-4">
          <Text className="text-xs font-semibold text-muted">이메일</Text>
          <Text className="mt-1 text-base font-semibold text-ink">
            {currentUser.email}
          </Text>
        </View>
        <View className="pt-4">
          <Text className="text-xs font-semibold text-muted">데이터 연결</Text>
          <Text className="mt-1 text-base font-semibold text-ink">
            Centralton 세션
          </Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            액세스 토큰은 메모리에, 갱신 토큰은 기기 보안 저장소에 보관됩니다.
          </Text>
        </View>
      </Card>

      <Text className="mb-3 mt-9 text-[22px] font-semibold tracking-tight text-ink">
        계정 연결
      </Text>
      <Card tone="pistachio">
        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1">
            <Text className="text-base font-semibold text-ink">Google</Text>
            <Text className="mt-1 text-sm leading-5 text-muted">
              {googleLinked
                ? 'Google 계정이 연결되어 있어요.'
                : 'Google 계정을 연결해 다음 로그인부터 빠르게 시작하세요.'}
            </Text>
          </View>
          {!googleLinked ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Google 계정 연결"
              accessibilityState={{ disabled: googleLinkLoading }}
              disabled={googleLinkLoading}
              onPress={linkGoogle}
              testID="link-google"
              className="min-h-11 items-center justify-center rounded-full border border-aloe bg-pistachio px-4"
            >
              <Text className="text-xs font-semibold text-aloe">
                {googleLinkLoading ? '연결 중' : '연결하기'}
              </Text>
            </Pressable>
          ) : null}
        </View>
        {googleLinkError ? (
          <Text testID="google-link-error" className="mt-3 text-sm font-semibold text-ink">
            {googleLinkError}
          </Text>
        ) : null}
      </Card>

      <Text className="mb-3 mt-9 text-[22px] font-semibold tracking-tight text-ink">
        피부 프로필
      </Text>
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
              아직 선택한 피부 프로필이 없어요.
            </Text>
          )}
        </View>
      </Card>

      <View className="mt-9 border-t border-line pt-7">
        <Text className="text-lg font-semibold text-ink">세션 관리</Text>
        <Text className="mb-5 mt-2 text-sm leading-5 text-muted">
          로그아웃하면 이 기기의 세션 정보와 현재 진행 상태를 초기화합니다.
        </Text>
        <Button variant="outline" onPress={controller.logout} testID="logout">
          로그아웃
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  frameOffset: {
    borderTopLeftRadius: 54,
    borderTopRightRadius: 92,
    borderBottomRightRadius: 46,
    borderBottomLeftRadius: 78,
  },
  frameMain: {
    borderTopLeftRadius: 82,
    borderTopRightRadius: 44,
    borderBottomRightRadius: 86,
    borderBottomLeftRadius: 38,
  },
});
