import { useEffect, useRef, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BrandWordmark } from '../../components/brand/BrandWordmark';
import type { SkincareDemoController } from '../../hooks/useSkincareDemo';
import type { ProfileField } from '../../types/profile';

interface ProfileSetupScreenProps {
  controller: SkincareDemoController;
}

const fields: Array<{ key: ProfileField; label: string; placeholder: string }> = [
  { key: 'nickname', label: '닉네임', placeholder: '2~20자로 입력해 주세요' },
  { key: 'postalCode', label: '우편번호', placeholder: '숫자 5자리' },
  { key: 'addressLine1', label: '기본 주소', placeholder: '예: 서울특별시 마포구 ...' },
  { key: 'addressLine2', label: '상세 주소 (선택)', placeholder: '동·호수 등' },
];

export function ProfileSetupScreen({ controller }: ProfileSetupScreenProps) {
  const refs = useRef<Record<ProfileField, ComponentRef<typeof TextInput> | null>>({
    nickname: null,
    postalCode: null,
    addressLine1: null,
    addressLine2: null,
  });
  const { profileSetupErrors } = controller;

  useEffect(() => {
    const firstError = fields.find(field => profileSetupErrors[field.key]);
    if (firstError) refs.current[firstError.key]?.focus();
  }, [profileSetupErrors]);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        testID="profile-setup-screen"
        className="w-full max-w-[640px] flex-1 self-center bg-white"
        contentContainerClassName="grow px-6 pb-10 pt-5"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between">
          <BrandWordmark />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="로그아웃"
            onPress={controller.logout}
            testID="profile-setup-logout"
            className="min-h-12 justify-center rounded-full px-3"
          >
            <Text className="text-sm font-semibold text-aloe">로그아웃</Text>
          </Pressable>
        </View>

        <Text className="mt-12 text-[38px] font-light leading-[43px] tracking-tight text-ink">
          몇 가지만 더 알려주세요
        </Text>
        <Text className="mt-4 text-base leading-6 text-muted">
          Google 계정의 표시 이름은 다시 묻지 않아요. 추천과 배송 안내에 필요한
          정보만 입력해 주세요.
        </Text>

        <View className="mt-8 rounded-card border border-line bg-cream p-5">
          <Text className="text-sm font-semibold text-ink">주소를 입력하는 이유</Text>
          <Text className="mt-2 text-sm leading-5 text-muted">
            우편번호와 주소는 서비스 이용 지역과 배송 안내에 사용됩니다. 입력한 주소는
            프로필 저장 시 서버에 보관돼요.
          </Text>
        </View>

        <View className="mt-8 gap-5">
          {fields.map((field, index) => {
            const error = profileSetupErrors[field.key];
            const nextField = fields[index + 1];
            return (
              <View key={field.key}>
                <Text className="mb-2 text-sm font-semibold text-ink">{field.label}</Text>
                <TextInput
                  ref={input => {
                    refs.current[field.key] = input;
                  }}
                  accessibilityLabel={field.label}
                  accessibilityState={{ disabled: controller.profileSetupLoading }}
                  autoCapitalize={field.key === 'nickname' ? 'none' : 'sentences'}
                  autoCorrect={false}
                  blurOnSubmit={field.key === 'addressLine2'}
                  editable={!controller.profileSetupLoading}
                  keyboardType={field.key === 'postalCode' ? 'number-pad' : 'default'}
                  maxLength={field.key === 'nickname' ? 20 : field.key === 'postalCode' ? 5 : 120}
                  onChangeText={value => controller.updateProfileSetupField(field.key, value)}
                  onSubmitEditing={() => {
                    if (nextField) refs.current[nextField.key]?.focus();
                  }}
                  placeholder={field.placeholder}
                  placeholderTextColor="#71717a"
                  returnKeyType={nextField ? 'next' : 'done'}
                  value={controller.profileSetupInput[field.key]}
                  testID={`profile-input-${field.key}`}
                  className={`min-h-12 rounded-lg border bg-white px-4 text-base text-ink ${
                    error ? 'border-red-600' : 'border-line'
                  }`}
                />
                {error ? (
                  <Text
                    accessibilityLiveRegion="polite"
                    className="mt-2 text-sm font-semibold text-red-700"
                    testID={`profile-error-${field.key}`}
                  >
                    {error}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </View>

        {controller.profileSetupError ? (
          <Text
            accessibilityLiveRegion="polite"
            className="mt-5 text-sm font-semibold text-red-700"
            testID="profile-setup-error"
          >
            {controller.profileSetupError}
          </Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="프로필 저장하고 피부 설문 시작하기"
          accessibilityState={{ disabled: controller.profileSetupLoading }}
          disabled={controller.profileSetupLoading}
          onPress={controller.submitProfileSetup}
          testID="profile-setup-submit"
          className="mt-8 min-h-12 flex-row items-center justify-center rounded-full border border-aloe bg-aloe px-6"
          style={({ pressed }) => ({
            opacity: pressed ? 0.72 : controller.profileSetupLoading ? 0.45 : 1,
          })}
        >
          {controller.profileSetupLoading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-base font-semibold text-white">
              저장하고 피부 설문 시작하기
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
