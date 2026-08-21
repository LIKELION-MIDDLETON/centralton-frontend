import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { useSkincareDemo } from '../src/hooks/useSkincareDemo';
import type { AuthService } from '../src/services/authService';
import { demoUserProfile } from '../src/mocks/profile';
import { demoRecommendation } from '../src/mocks/recommendation';
import { MemoryPendingAnalysisStore } from '../src/storage/pendingAnalysisStore';
import type { SkincareService } from '../src/services/skincareService';

function Probe({ authService }: { authService: AuthService }) {
  const controller = useSkincareDemo(undefined, authService);
  return (
    <Text testID={controller.authBootstrapLoading ? 'bootstrap-loading' : controller.appStage}>
      {controller.appStage}
    </Text>
  );
}

function ResumeProbe({
  service,
  authService,
  pendingAnalysisStore,
}: {
  service: SkincareService;
  authService: AuthService;
  pendingAnalysisStore: MemoryPendingAnalysisStore;
}) {
  const controller = useSkincareDemo(service, authService, undefined, pendingAnalysisStore);
  return <Text testID={`resume-${controller.appStage}`}>{controller.appStage}</Text>;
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

test('인증 복구 시 저장된 analysisId를 서버 polling으로 이어가고 완료 후 삭제한다', async () => {
  const pendingAnalysisStore = new MemoryPendingAnalysisStore();
  pendingAnalysisStore.setScope?.(demoUserProfile.email);
  await pendingAnalysisStore.write('analysis-resume-1');
  const resumePhotoAnalysis = jest.fn(async (analysisId: string) => ({
    analysisId,
    status: 'COMPLETED' as const,
    recommendationId: 'recommendation-1',
  }));
  const service: SkincareService = {
    getRecommendation: jest.fn(async () => demoRecommendation),
    analyzePhoto: jest.fn(async () => undefined),
    resumePhotoAnalysis,
  };
  const authService: AuthService = {
    restoreSession: jest.fn(async () => ({
      user: demoUserProfile,
      onboardingStatus: 'photo' as const,
    })),
    signInWithGoogle: jest.fn(),
    signInWithMockGoogle: jest.fn(),
    updateProfile: jest.fn(),
    logout: jest.fn(),
  };
  let renderer!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(
      <ResumeProbe
        service={service}
        authService={authService}
        pendingAnalysisStore={pendingAnalysisStore}
      />,
    );
    await Promise.resolve();
    await Promise.resolve();
  });

  expect(resumePhotoAnalysis).toHaveBeenCalledWith('analysis-resume-1', expect.any(Object));
  expect(renderer.root.findByProps({ testID: 'resume-recommendation' })).toBeTruthy();
  await expect(pendingAnalysisStore.read()).resolves.toBeNull();
});
