import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { useSkincareDemo } from '../src/hooks/useSkincareDemo';
import type { AuthService } from '../src/services/authService';

function Probe({ authService }: { authService: AuthService }) {
  const controller = useSkincareDemo(undefined, authService);
  return (
    <Text testID={controller.authBootstrapLoading ? 'bootstrap-loading' : controller.appStage}>
      {controller.appStage}
    </Text>
  );
}

test('보안 세션 복원이 끝날 때까지 인증·메인 단계가 노출되지 않는다', async () => {
  let release!: (value: null) => void;
  const restore = new Promise<null>(resolve => {
    release = resolve;
  });
  const authService: AuthService = {
    restoreSession: () => restore,
    signInWithGoogle: jest.fn(),
    signInWithMockGoogle: jest.fn(),
    updateProfile: jest.fn(),
    logout: jest.fn(),
  };
  let renderer!: ReactTestRenderer.ReactTestRenderer;

  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<Probe authService={authService} />);
  });
  expect(renderer.root.findByProps({ testID: 'bootstrap-loading' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'app' })).toHaveLength(0);

  await ReactTestRenderer.act(async () => {
    release(null);
    await restore;
  });
  expect(renderer.root.findByProps({ testID: 'auth' })).toBeTruthy();
});
