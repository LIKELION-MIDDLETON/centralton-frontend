import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '../../components/ui/Button';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import { runtimeConfig } from '../../config/runtime';

interface AuthScreenProps {
  controller: SkincareDemoController;
}

function GoogleButton({
  label,
  onPress,
  disabled,
  testID,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
  testID: string;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      className="min-h-12 flex-row items-center justify-center rounded-full border border-aloe bg-pistachio px-5"
      style={({ pressed }) => ({ opacity: pressed ? 0.72 : disabled ? 0.42 : 1 })}
    >
      {disabled ? <ActivityIndicator size="small" color="#2cad5d" /> : null}
      <Text className="text-base font-semibold text-aloe">{label}</Text>
    </Pressable>
  );
}

export function AuthScreen({ controller }: AuthScreenProps) {
  const [agreed, setAgreed] = useState(false);
  const [mockGoogleChecked, setMockGoogleChecked] = useState(false);
  const signup = controller.appStage === 'signup';
  const busy = controller.authLoading;
  const mockGoogleAuthEnabled = __DEV__ && runtimeConfig.enableMockGoogleAuth;

  if (controller.appStage === 'auth') {
    return (
      <ScrollView
        testID="auth-screen"
        className="w-full max-w-[640px] flex-1 self-center bg-white"
        contentContainerClassName="grow px-6 pb-10 pt-9"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-base font-bold tracking-tight text-ink">Morrow</Text>

        <View className="relative mt-14 pb-3 pr-2">
          <View
            className="absolute bottom-0 left-3 right-0 top-3 border border-aloe bg-pistachio"
            style={styles.frameOffset}
          />
          <View className="bg-aloe p-7" style={styles.frameMain}>
            <Text className="mt-5 text-[38px] font-light leading-[43px] tracking-tight text-white">
              정면 사진 한 장으로,{`\n`}나의 첫 루틴을.
            </Text>
            <Text className="mt-5 text-sm leading-6 text-white">
              Google 계정으로 안전하게 시작하고, 필수 설문과 사진 분석을 거쳐
              추천 세트를 확인해요.
            </Text>
          </View>
        </View>

        <View className="mt-16 gap-3">
          <Button onPress={controller.openSignup} testID="open-signup">
            회원가입하고 시작하기
          </Button>
          <GoogleButton
            label={busy ? 'Google 연결 중' : 'Google로 계속하기'}
            onPress={() => controller.signInWithGoogle()}
            disabled={busy}
            testID="auth-google"
          />
          <Pressable
            accessibilityRole="button"
            onPress={controller.openLogin}
            testID="open-login"
            className="mt-1 min-h-12 items-center justify-center"
          >
            <Text className="text-sm font-semibold text-aloe">
              이미 계정이 있어요 · 로그인
            </Text>
          </Pressable>
        </View>
        {controller.authError ? (
          <Text
            accessibilityLiveRegion="polite"
            testID="auth-error"
            className="mt-4 text-center text-sm font-semibold text-ink"
          >
            {controller.authError}
          </Text>
        ) : null}
        <Text className="mt-4 text-center text-xs leading-4 text-zinc-500">
          Google 인증 후 Centralton 세션을 발급받습니다. 사진 분석은 API 연결
          상태를 화면에 명확히 안내해요.
        </Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      testID={signup ? 'signup-screen' : 'login-screen'}
      className="w-full max-w-[640px] flex-1 self-center bg-white"
      contentContainerClassName="grow px-6 pb-10 pt-5"
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        accessibilityRole="button"
        onPress={controller.backToAuth}
        testID="auth-back"
        className="min-h-12 justify-center self-start rounded-full border border-aloe bg-pistachio px-4"
      >
        <Text className="text-sm font-semibold text-aloe">‹ 이전</Text>
      </Pressable>

      <Text className="mt-8 text-[38px] font-light leading-[43px] tracking-tight text-ink">
        {signup ? '계정 만들기' : '다시 만나요'}
      </Text>
      <Text className="mt-3 text-base leading-6 text-muted">
        {signup
          ? 'Google 계정을 연결하면 필수 피부 설문이 바로 이어집니다.'
          : 'Google로 로그인하면 저장된 온보딩 상태에서 이어집니다.'}
      </Text>

      {signup ? (
        <Pressable
          accessibilityLabel="서비스 약관과 피부 정보 처리 안내 동의"
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed, disabled: busy }}
          disabled={busy}
          onPress={() => setAgreed(current => !current)}
          testID="signup-agreement"
          className={`mt-8 min-h-14 flex-row items-center rounded-full border px-4 ${
            agreed ? 'border-aloe bg-aloe' : 'border-aloe bg-pistachio'
          }`}
        >
          <View
            className={`mr-3 h-6 w-6 items-center justify-center rounded-full border ${
              agreed ? 'border-white bg-aloe' : 'border-aloe bg-pistachio'
            }`}
          >
            <Text className={`text-xs font-bold ${agreed ? 'text-white' : 'text-aloe'}`}>
              {agreed ? '✓' : '필수'}
            </Text>
          </View>
          <Text className={`flex-1 text-sm font-semibold ${agreed ? 'text-white' : 'text-aloe'}`}>
            서비스 약관과 피부 정보 처리 안내를 확인했어요.
          </Text>
        </Pressable>
      ) : null}

      {signup && mockGoogleAuthEnabled ? (
        <Pressable
          accessibilityLabel="개발용: Google 인증을 건너뛰고 테스트 계정 사용"
          accessibilityRole="checkbox"
          accessibilityState={{ checked: mockGoogleChecked, disabled: busy }}
          disabled={busy}
          onPress={() => setMockGoogleChecked(current => !current)}
          testID="signup-mock-google"
          className={`mt-4 min-h-14 flex-row items-center rounded-xl border px-4 ${
            mockGoogleChecked ? 'border-amber-700 bg-amber-50' : 'border-amber-300 bg-amber-50'
          }`}
        >
          <View
            className={`mr-3 h-6 w-6 items-center justify-center rounded border ${
              mockGoogleChecked ? 'border-amber-800 bg-amber-700' : 'border-amber-700 bg-white'
            }`}
          >
            {mockGoogleChecked ? <Text className="text-xs font-bold text-white">✓</Text> : null}
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-amber-950">
              개발용: Google 인증을 건너뛰고 테스트 계정 사용
            </Text>
            <Text className="mt-1 text-xs leading-4 text-amber-900">
              개발 빌드에서만 보이며, 운영 계정이나 일반 로그인 기능이 아닙니다.
            </Text>
          </View>
        </Pressable>
      ) : null}

      {controller.authError ? (
        <Text
          accessibilityLiveRegion="polite"
          testID="auth-error"
          className="mt-5 text-sm font-semibold text-ink"
        >
          {controller.authError}
        </Text>
      ) : null}

      <View className="mt-auto gap-3 pt-10">
        <GoogleButton
          label={busy
            ? mockGoogleChecked ? '테스트 계정 시작 중' : 'Google 연결 중'
            : signup && mockGoogleChecked
              ? '테스트 계정으로 시작하기'
              : signup
                ? 'Google로 회원가입'
                : 'Google로 로그인'}
          onPress={() => {
            if (signup && mockGoogleChecked) {
              controller.signInWithMockGoogle(agreed);
              return;
            }
            controller.signInWithGoogle(signup ? agreed : undefined);
          }}
          disabled={busy || (signup && !agreed)}
          testID={signup ? 'signup-google' : 'login-google'}
        />
        {signup ? (
          <Text className="text-center text-xs leading-4 text-muted">
            약관에 동의해야 {mockGoogleChecked ? '테스트 계정을' : 'Google 회원가입을'} 시작할 수 있어요.
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  frameOffset: {
    borderTopLeftRadius: 58,
    borderTopRightRadius: 98,
    borderBottomRightRadius: 50,
    borderBottomLeftRadius: 84,
  },
  frameMain: {
    borderTopLeftRadius: 92,
    borderTopRightRadius: 46,
    borderBottomRightRadius: 96,
    borderBottomLeftRadius: 42,
  },
});
