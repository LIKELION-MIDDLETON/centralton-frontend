import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from '../../components/ui/Button';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';

interface AuthScreenProps {
  controller: SkincareDemoController;
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  testID,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  testID: string;
}) {
  return (
    <View className="border-b border-line py-4 last:border-b-0">
      <Text className="text-xs font-semibold text-muted">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#77756c"
        secureTextEntry={secureTextEntry}
        testID={testID}
        className="mt-1 min-h-12 text-base font-semibold text-ink"
      />
    </View>
  );
}

export function AuthScreen({ controller }: AuthScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState(
    controller.appStage === 'login' ? 'seoyun.demo@morrow.local' : '',
  );
  const [password, setPassword] = useState(
    controller.appStage === 'login' ? 'morrow1234' : '',
  );
  const [agreed, setAgreed] = useState(false);

  if (controller.appStage === 'auth') {
    return (
      <ScrollView
        testID="auth-screen"
        className="w-full max-w-[640px] flex-1 self-center bg-white"
        contentContainerClassName="grow px-6 pb-10 pt-9"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-base font-bold tracking-tight text-ink">
          Morrow
        </Text>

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
              필수 피부 설문과 정면 사진의 시각적 특징을 함께 보고 시작 키트를
              추천해요.
            </Text>
          </View>
        </View>

        <View className="mt-16">
          <Button onPress={controller.openSignup} testID="open-signup">
            회원가입하고 시작하기
          </Button>
          <Pressable
            accessibilityRole="button"
            onPress={controller.openLogin}
            testID="open-login"
            className="mt-3 min-h-12 items-center justify-center"
          >
            <Text className="text-sm font-semibold text-aloe">
              이미 계정이 있어요 · 로그인
            </Text>
          </Pressable>
          <Text className="mt-4 text-center text-xs leading-4 text-zinc-500">
            현재 인증과 사진 업로드는 로컬 데모로 시뮬레이션됩니다.
          </Text>
        </View>
      </ScrollView>
    );
  }

  const signup = controller.appStage === 'signup';
  const formValid = signup
    ? Boolean(name.trim() && email.trim() && password.length >= 8 && agreed)
    : Boolean(email.trim() && password.length >= 8);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        testID={signup ? 'signup-screen' : 'login-screen'}
        className="w-full max-w-[640px] flex-1 self-center bg-white"
        contentContainerClassName="grow px-6 pb-10 pt-5"
        keyboardShouldPersistTaps="handled"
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
            ? '계정을 만든 뒤 필수 피부 설문이 바로 이어집니다.'
            : '기존 회원은 로그인하면 바로 오늘의 루틴으로 이동해요.'}
        </Text>

        <View className="mt-8 rounded-[24px] border border-line bg-cream px-5">
          {signup ? (
            <Field
              label="이름"
              value={name}
              onChangeText={setName}
              placeholder="이름을 입력해 주세요"
              testID="signup-name"
            />
          ) : null}
          <Field
            label="이메일"
            value={email}
            onChangeText={setEmail}
            placeholder="name@example.com"
            testID={signup ? 'signup-email' : 'login-email'}
          />
          <Field
            label="비밀번호"
            value={password}
            onChangeText={setPassword}
            placeholder="8자 이상 입력해 주세요"
            secureTextEntry
            testID={signup ? 'signup-password' : 'login-password'}
          />
        </View>

        {signup ? (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreed }}
            onPress={() => setAgreed(current => !current)}
            testID="signup-agreement"
            className={`mt-4 min-h-14 flex-row items-center rounded-full border px-4 ${
              agreed ? 'border-aloe bg-aloe' : 'border-aloe bg-pistachio'
            }`}
          >
            <View
              className={`mr-3 h-6 w-6 items-center justify-center rounded-full border ${
                agreed ? 'border-white bg-aloe' : 'border-aloe bg-pistachio'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  agreed ? 'text-white' : 'text-aloe'
                }`}
              >
                {agreed ? '완료' : '필수'}
              </Text>
            </View>
            <Text
              className={`flex-1 text-sm font-semibold ${
                agreed ? 'text-white' : 'text-aloe'
              }`}
            >
              데모 계정과 피부 정보 처리 안내를 확인했어요.
            </Text>
          </Pressable>
        ) : (
          <Text className="mt-4 text-xs leading-4 text-muted">
            테스트를 위해 데모 계정이 미리 입력되어 있어요.
          </Text>
        )}

        {controller.authError ? (
          <Text className="mt-4 text-sm font-semibold text-ink">
            {controller.authError}
          </Text>
        ) : null}

        <View className="mt-auto pt-9">
          <Button
            onPress={() =>
              signup
                ? controller.signup({ name, email, password })
                : controller.login({ email, password })
            }
            disabled={!formValid || controller.authLoading}
            testID={signup ? 'submit-signup' : 'submit-login'}
          >
            {controller.authLoading
              ? '확인하는 중'
              : signup
              ? '계정 만들고 피부 설문 시작'
              : '로그인'}
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
