/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

async function renderApp() {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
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

async function changeText(
  renderer: ReactTestRenderer.ReactTestRenderer,
  testID: string,
  value: string,
) {
  await ReactTestRenderer.act(async () => {
    renderer.root.findByProps({ testID }).props.onChangeText(value);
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
  await pressAndRunTimers(renderer, 'submit-login');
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

test('인증 전에는 메인 탭이 노출되지 않는다', async () => {
  const renderer = await renderApp();

  expect(renderer.root.findByProps({ testID: 'auth-screen' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
  expect(renderer.root.findAllByProps({ testID: 'tab-scan' })).toHaveLength(0);
});

test('기존 회원은 로그인 후 단일 추천 결과 기반 메인으로 이동한다', async () => {
  const renderer = await renderApp();

  jest.useFakeTimers();
  await login(renderer);
  jest.useRealTimers();
  expect(renderer.root.findByProps({ testID: 'tab-today' })).toBeTruthy();
  expect(renderer.root.findByProps({ testID: 'today-screen' })).toBeTruthy();
});

test('회원가입은 필수 설문과 사진 분석 뒤 추천 확인 전까지 메인을 잠근다', async () => {
  jest.useFakeTimers();
  const renderer = await renderApp();

  await press(renderer, 'open-signup');
  await changeText(renderer, 'signup-name', '김모로');
  await changeText(renderer, 'signup-email', 'morrow@example.com');
  await changeText(renderer, 'signup-password', 'password1234');
  await press(renderer, 'signup-agreement');
  await pressAndRunTimers(renderer, 'submit-signup');

  expect(renderer.root.findByProps({ testID: 'survey-screen' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
  expect(
    renderer.root
      .findAllByProps({ testID: 'survey-next' })
      .some(node => node.props.accessibilityState?.disabled),
  ).toBe(true);

  await finishRequiredSurvey(renderer);
  expect(
    renderer.root.findByProps({ testID: 'initial-photo-screen' }),
  ).toBeTruthy();

  await press(renderer, 'capture-initial-photo');
  await pressAndRunTimers(renderer, 'upload-initial-photo');
  expect(
    renderer.root.findByProps({ testID: 'recommendation-screen' }),
  ).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
  expect(
    renderer.root.findAllByProps({
      testID: 'recommendation-product-A000000182686',
    }),
  ).toHaveLength(2);

  await press(renderer, 'confirm-recommendation');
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
  await press(renderer, 'capture-photo');
  await press(renderer, 'capture-photo');
  await pressAndRunTimers(renderer, 'capture-photo');

  expect(renderer.root.findByProps({ testID: 'scan-screen' })).toBeTruthy();
  expect(renderer.root.findByProps({ testID: 'scan-back' })).toBeTruthy();
  jest.useRealTimers();
});

test('마이페이지 로그아웃은 인증 진입 화면으로 복귀한다', async () => {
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
