import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { AuthError, type AuthService } from '../src/services/authService';
import { useSkincareDemo } from '../src/hooks/useSkincareDemo';

const session = {
  user: {
    name: 'Google User',
    initials: 'GU',
    email: 'user@example.com',
    accountLabel: 'Centralton 회원',
  },
  onboardingStatus: 'profileSetup' as const,
};

function Probe({ authService }: { authService: AuthService }) {
  const controller = useSkincareDemo(undefined, authService);
  return <Text testID="profile-stage">{controller.appStage}</Text>;
}

function serviceWith(
  updateProfile: AuthService['updateProfile'],
): AuthService {
  return {
    restoreSession: jest.fn().mockResolvedValue(session),
    signInWithGoogle: jest.fn(),
    signInWithMockGoogle: jest.fn(),
    updateProfile,
    logout: jest.fn(),
  };
}

test('PROFILE_REQUIRED 세션을 profileSetup으로 복원한다', async () => {
  const authService = serviceWith(jest.fn());
  let renderer!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<Probe authService={authService} />);
    await Promise.resolve();
  });

  expect(renderer.root.findByProps({ testID: 'profile-stage' }).props.children).toBe('profileSetup');
});

test('프로필 저장은 클라이언트 오류와 409 필드 오류에서 단계 이동하지 않는다', async () => {
  let controller!: ReturnType<typeof useSkincareDemo>;
  const authService = serviceWith(
    jest.fn().mockRejectedValue(
      new AuthError('AUTH_PROFILE_VALIDATION', '이미 사용 중인 닉네임이에요.', {
        fieldErrors: { nickname: '이미 사용 중인 닉네임이에요.' },
        status: 409,
      }),
    ),
  );
  function ControllerProbe() {
    controller = useSkincareDemo(undefined, authService);
    return <Text testID="profile-stage">{controller.appStage}</Text>;
  }
  let renderer!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<ControllerProbe />);
    await Promise.resolve();
  });
  await ReactTestRenderer.act(async () => {
    await controller.submitProfileSetup();
  });
  expect(controller.profileSetupErrors.nickname).toBeTruthy();
  expect(renderer.root.findByProps({ testID: 'profile-stage' }).props.children).toBe('profileSetup');

  await ReactTestRenderer.act(async () => {
    controller.updateProfileSetupField('nickname', '서윤');
    controller.updateProfileSetupField('postalCode', '04000');
    controller.updateProfileSetupField('addressLine1', '서울특별시 마포구');
  });
  await ReactTestRenderer.act(async () => {
    await controller.submitProfileSetup();
  });
  expect(controller.profileSetupErrors.nickname).toBe('이미 사용 중인 닉네임이에요.');
  expect(renderer.root.findByProps({ testID: 'profile-stage' }).props.children).toBe('profileSetup');
});
