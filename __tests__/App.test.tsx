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
  jest.useFakeTimers();
  await press(renderer, 'open-login');
  await pressAndRunTimers(renderer, 'submit-login');
  jest.useRealTimers();
}

test('기존 회원은 로그인하면 바로 메인 기능을 사용한다', async () => {
  const renderer = await renderApp();

  expect(renderer.root.findByProps({ testID: 'auth-screen' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
  expect(
    renderer.root.findAllByProps({ testID: 'profile-screen' }),
  ).toHaveLength(0);

  await login(renderer);
  expect(renderer.root.findByProps({ testID: 'tab-today' })).toBeTruthy();
  await press(renderer, 'tab-pack');
  expect(renderer.root.findByProps({ testID: 'toggle-owned' })).toBeTruthy();
  await press(renderer, 'pack-module-core-cream');
  expect(
    renderer.root.findByProps({ testID: 'module-detail-screen' }),
  ).toBeTruthy();
  await press(renderer, 'module-detail-back');
  expect(renderer.root.findByProps({ testID: 'toggle-owned' })).toBeTruthy();
  await press(renderer, 'tab-skin');
  expect(
    renderer.root.findByProps({ testID: 'tab-skin' }).props.accessibilityState
      .selected,
  ).toBe(true);
});

test('회원가입 후 필수 설문·정면 1장·키트 추천을 모두 마쳐야 메인이 열린다', async () => {
  jest.useFakeTimers();
  const renderer = await renderApp();

  await press(renderer, 'open-signup');
  await changeText(renderer, 'signup-name', '김모로');
  await changeText(renderer, 'signup-email', 'morrow@example.com');
  await changeText(renderer, 'signup-password', 'password1234');
  await press(renderer, 'signup-agreement');
  await pressAndRunTimers(renderer, 'submit-signup');

  expect(
    renderer.root
      .findAllByProps({ testID: 'survey-next' })
      .some(node => node.props.accessibilityState?.disabled),
  ).toBe(true);
  expect(
    renderer.root.findByProps({ testID: 'survey-answer-drawer' }),
  ).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'survey-skip' })).toHaveLength(
    0,
  );

  await press(renderer, 'survey-option-skinType-dry');
  const selectedSkinType = renderer.root.findByProps({
    accessibilityLabel: '건성, 선택됨',
  });
  expect(selectedSkinType.props.className).toContain('bg-aloe');
  await press(renderer, 'survey-next');

  const remainingAnswers = [
    'survey-option-concerns-pores',
    'survey-option-duration-long',
    'survey-option-areas-cheeks',
    'survey-option-reactivity-sometimes',
  ];
  for (const answer of remainingAnswers) {
    await press(renderer, answer);
    await press(renderer, 'survey-next');
  }

  await press(renderer, 'survey-option-diagnosis-other');
  expect(
    renderer.root
      .findAllByProps({ testID: 'survey-complete' })
      .some(node => node.props.accessibilityState?.disabled),
  ).toBe(true);
  await press(renderer, 'survey-option-diagnosis-none');
  await press(renderer, 'survey-complete');

  expect(
    renderer.root.findByProps({ testID: 'initial-photo-screen' }),
  ).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
  await press(renderer, 'capture-initial-photo');
  expect(
    renderer.root.findByProps({ testID: 'upload-initial-photo' }),
  ).toBeTruthy();
  await pressAndRunTimers(renderer, 'upload-initial-photo');

  expect(
    renderer.root.findByProps({ testID: 'kit-recommendation-screen' }),
  ).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
  await press(renderer, 'kit-module-core-cream');
  expect(
    renderer.root.findByProps({ testID: 'module-detail-screen' }),
  ).toBeTruthy();
  await press(renderer, 'add-module');
  expect(
    renderer.root.findByProps({ testID: 'purchase-duration-screen' }),
  ).toBeTruthy();
  await press(renderer, 'purchase-duration-2weeks');
  expect(
    renderer.root.findByProps({ testID: 'purchase-products-screen' }),
  ).toBeTruthy();
  await press(renderer, 'purchase-product-core-cream-mask');
  await press(renderer, 'add-selected-products');
  expect(renderer.root.findByProps({ testID: 'tab-today' })).toBeTruthy();
  jest.useRealTimers();
});

test('메인 주간 스캔은 3각도 품질 확인과 Firewall로 이어진다', async () => {
  jest.useFakeTimers();
  const renderer = await renderApp();

  await press(renderer, 'open-login');
  await pressAndRunTimers(renderer, 'submit-login');
  await press(renderer, 'tab-scan');
  await press(renderer, 'begin-scan');
  await press(renderer, 'retry-scan');
  await press(renderer, 'capture-photo');
  await press(renderer, 'capture-photo');
  await pressAndRunTimers(renderer, 'capture-photo');
  await pressAndRunTimers(renderer, 'check-product');
  await press(renderer, 'apply-firewall');

  expect(
    renderer.root.findByProps({ testID: 'routine-pm-ampoule' }),
  ).toBeTruthy();
  expect(
    renderer.root.findAllByProps({ testID: 'routine-pm-aha' }),
  ).toHaveLength(0);
  jest.useRealTimers();
});

test('마이페이지 로그아웃은 인증 진입 화면으로 복귀한다', async () => {
  const renderer = await renderApp();

  await login(renderer);
  await press(renderer, 'open-profile-app');
  expect(renderer.root.findByProps({ testID: 'profile-screen' })).toBeTruthy();
  await press(renderer, 'logout');
  expect(renderer.root.findByProps({ testID: 'auth-screen' })).toBeTruthy();
  expect(renderer.root.findAllByProps({ testID: 'tab-today' })).toHaveLength(0);
});
