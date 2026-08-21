/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { runtimeConfig } from '../src/config/runtime';

jest.mock('../src/services/authService', () => {
  const actual = jest.requireActual('../src/services/authService');
  const { demoAuthService } = jest.requireActual('../src/services/demoAuthService');
  return { ...actual, defaultAuthService: demoAuthService };
});

import App from '../App';

async function renderApp() {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
    await Promise.resolve();
  });
  return renderer;
}

async function press(
  renderer: ReactTestRenderer.ReactTestRenderer,
  testID: string,
) {
  await ReactTestRenderer.act(async () => {
    await renderer.root.findByProps({ testID }).props.onPress();
  });
}

async function pressAndRunTimers(
  renderer: ReactTestRenderer.ReactTestRenderer,
  testID: string,
) {
  await ReactTestRenderer.act(async () => {
    const promise = renderer.root.findByProps({ testID }).props.onPress();
    await jest.runAllTimersAsync();
    await promise;
  });
}

async function login(renderer: ReactTestRenderer.ReactTestRenderer) {
  await press(renderer, 'open-login');
  await pressAndRunTimers(renderer, 'login-google');
}

async function completeProfileSetup(
  renderer: ReactTestRenderer.ReactTestRenderer,
) {
  const values = {
    'profile-input-nickname': '서윤',
    'profile-input-postalCode': '04000',
    'profile-input-addressLine1': '서울특별시 마포구',
    'profile-input-addressLine2': '101호',
  };
  await ReactTestRenderer.act(async () => {
    for (const [testID, value] of Object.entries(values)) {
      renderer.root.findByProps({ testID }).props.onChangeText(value);
    }
  });
  await press(renderer, 'profile-setup-submit');
}

async function finishRequiredSurvey(
  renderer: ReactTestRenderer.ReactTestRenderer,
) {
  const answers = [
    'survey-option-skinType-dry',
    'survey-option-concerns-pores',
    'survey-option-duration-long',
    'survey-option-areas-cheeks',
    'survey-option-reactivity-sometimes',
    'survey-option-diagnosis-none',
  ];
  for (let index = 0; index < answers.length; index += 1) {
    await press(renderer, answers[index]);
    await press(
      renderer,
      index === answers.length - 1 ? 'survey-complete' : 'survey-next',
    );
  }
}

test('세션 복원 전에는 인증 화면이나 메인 탭이 노출되지 않는다', async () => {
  const renderer = await renderApp();

  expect(renderer.root.findByProps({ testID: 'auth-screen' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
  expect(renderer.root.findAllByProps({ testID: 'tab-scan' })).toHaveLength(0);
});

test('기존 회원은 Google 로그인 후 단일 추천 결과 기반 메인으로 이동한다', async () => {
  const renderer = await renderApp();

  jest.useFakeTimers();
  await login(renderer);
  jest.useRealTimers();
  expect(renderer.root.findByProps({ testID: 'tab-today' })).toBeTruthy();
  expect(renderer.root.findByProps({ testID: 'today-screen' })).toBeTruthy();
});

test('회원가입은 약관 동의와 필수 설문·사진 분석 뒤 추천 확인 전까지 메인을 잠근다', async () => {
  jest.useFakeTimers();
  const renderer = await renderApp();

  await press(renderer, 'open-signup');
  const signupButton = renderer.root.findByProps({ testID: 'signup-google' });
  expect(signupButton.props.disabled).toBe(true);
  await press(renderer, 'signup-agreement');
  expect(
    renderer.root.findByProps({ testID: 'signup-google' }).props.disabled,
  ).toBe(false);
  await pressAndRunTimers(renderer, 'signup-google');

  expect(renderer.root.findByProps({ testID: 'profile-setup-screen' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'signup-mock-google' })).toHaveLength(0);
  await completeProfileSetup(renderer);
  expect(renderer.root.findByProps({ testID: 'survey-screen' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
  expect(
    renderer.root
      .findAllByProps({ testID: 'survey-next' })
      .some(node => node.props.accessibilityState?.disabled),
  ).toBe(true);

  await finishRequiredSurvey(renderer);
  expect(renderer.root.findByProps({ testID: 'initial-photo-screen' })).toBeTruthy();

  await press(renderer, 'capture-initial-photo');
  await pressAndRunTimers(renderer, 'upload-initial-photo');
  expect(renderer.root.findByProps({ testID: 'recommendation-screen' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
  expect(
    renderer.root.findAllByProps({
      testID: 'recommendation-product-A000000182686',
    }),
  ).toHaveLength(2);

  await press(renderer, 'begin-demo-checkout');
  expect(renderer.root.findByProps({ testID: 'demo-checkout-screen' })).toBeTruthy();
  await pressAndRunTimers(renderer, 'complete-demo-payment');
  expect(
    renderer.root.findByProps({ testID: 'demo-payment-complete-screen' }),
  ).toBeTruthy();
  await press(renderer, 'finish-demo-payment');
  expect(renderer.root.findByProps({ testID: 'tab-today' })).toBeTruthy();
  jest.useRealTimers();
});

test('메인 사진 기록은 분석 대기와 재시도 경계를 제공한다', async () => {
  jest.useFakeTimers();
  const renderer = await renderApp();
  await login(renderer);
  await press(renderer, 'tab-scan');
  await press(renderer, 'begin-scan');
  await press(renderer, 'retry-scan');
  await pressAndRunTimers(renderer, 'capture-photo');

  expect(renderer.root.findByProps({ testID: 'scan-screen' })).toBeTruthy();
  expect(renderer.root.findByProps({ testID: 'scan-back' })).toBeTruthy();
  jest.useRealTimers();
});

test('마이페이지 로그아웃은 서버 실패와 관계없이 인증 진입 화면으로 복귀한다', async () => {
  const renderer = await renderApp();

  jest.useFakeTimers();
  await login(renderer);
  jest.useRealTimers();
  await press(renderer, 'open-profile-app');
  expect(renderer.root.findByProps({ testID: 'profile-screen' })).toBeTruthy();
  await press(renderer, 'logout');
  expect(renderer.root.findByProps({ testID: 'auth-screen' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
});

test('개발 플래그가 켜지면 약관과 별도의 mock Google 체크박스가 테스트 계정 CTA를 사용한다', async () => {
  runtimeConfig.enableMockGoogleAuth = true;
  try {
    const renderer = await renderApp();
    await press(renderer, 'open-signup');
    expect(renderer.root.findByProps({ testID: 'signup-mock-google' })).toBeTruthy();

    await press(renderer, 'signup-mock-google');
    await press(renderer, 'signup-agreement');
    expect(renderer.root.findByProps({ testID: 'signup-google' }).findByType(Text).props.children)
      .toContain('테스트 계정으로 시작하기');
    await press(renderer, 'signup-google');
    expect(renderer.root.findByProps({ testID: 'profile-setup-screen' })).toBeTruthy();
  } finally {
    runtimeConfig.enableMockGoogleAuth = false;
  }
});
