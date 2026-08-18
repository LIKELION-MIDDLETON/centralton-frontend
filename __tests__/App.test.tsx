/**
 * @format
 */

import React from 'react';
import { ScrollView } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

async function renderApp() {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(async () => {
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

async function completeOnboarding(
  renderer: ReactTestRenderer.ReactTestRenderer,
) {
  await press(renderer, 'start-onboarding');
  await press(renderer, 'complete-onboarding');
  expect(
    renderer.root.findByProps({ testID: 'survey-option-skinType-dry' }),
  ).toBeTruthy();
  for (let index = 0; index < 5; index += 1) {
    await press(renderer, 'survey-next');
  }
  await press(renderer, 'survey-complete');
}

test('온보딩을 마치고 네 개의 탭을 전환한다', async () => {
  const renderer = await renderApp();

  await press(renderer, 'open-profile-welcome');
  expect(renderer.root.findByProps({ testID: 'profile-screen' })).toBeTruthy();
  await press(renderer, 'profile-back');
  expect(renderer.root.findByProps({ testID: 'start-onboarding' })).toBeTruthy();

  await press(renderer, 'start-onboarding');
  expect(
    renderer.root.findByProps({ testID: 'complete-onboarding' }),
  ).toBeTruthy();
  await press(renderer, 'complete-onboarding');
  const firstSurveyScroll = renderer.root.findByType(ScrollView);
  const selectedSkinType = renderer.root.findByProps({
    accessibilityLabel: '건성, 선택됨',
  });
  expect(selectedSkinType.props.className).toContain('bg-aloe');
  expect(
    selectedSkinType.findAll(
      node =>
        typeof node.props.className === 'string' &&
        node.props.className.includes('text-white'),
    ).length,
  ).toBeGreaterThan(0);
  const unselectedSkinType = renderer.root.findByProps({
    accessibilityLabel: '지성',
  });
  expect(unselectedSkinType.props.className).toContain('bg-pistachio');
  expect(unselectedSkinType.props.className).toContain('border-aloe');
  expect(
    unselectedSkinType.findAll(
      node =>
        typeof node.props.className === 'string' &&
        node.props.className.includes('text-aloe'),
    ).length,
  ).toBeGreaterThan(0);
  await press(renderer, 'survey-next');
  expect(renderer.root.findByType(ScrollView)).not.toBe(firstSurveyScroll);
  await press(renderer, 'survey-back');
  expect(
    renderer.root.findByProps({ accessibilityLabel: '건성, 선택됨' }),
  ).toBeTruthy();
  await press(renderer, 'survey-next');
  await press(renderer, 'survey-option-concerns-none');
  expect(
    renderer.root.findByProps({
      accessibilityLabel: '특별한 고민 없음, 선택됨',
    }),
  ).toBeTruthy();
  expect(
    renderer.root.findByProps({ accessibilityLabel: '블랙헤드/모공' }),
  ).toBeTruthy();
  await press(renderer, 'survey-option-concerns-pores');
  expect(
    renderer.root.findByProps({ accessibilityLabel: '블랙헤드/모공, 선택됨' }),
  ).toBeTruthy();
  expect(
    renderer.root.findByProps({ accessibilityLabel: '특별한 고민 없음' }),
  ).toBeTruthy();
  for (let index = 0; index < 4; index += 1) {
    await press(renderer, 'survey-next');
  }
  await press(renderer, 'survey-option-diagnosis-other');
  expect(
    renderer.root
      .findAllByProps({ testID: 'survey-complete' })
      .some(node => node.props.accessibilityState?.disabled),
  ).toBe(true);
  expect(
    renderer.root.findByProps({ accessibilityLabel: '기타 피부 질환 입력' }),
  ).toBeTruthy();
  await press(renderer, 'survey-option-diagnosis-severe-acne');
  expect(
    renderer.root.findByProps({ accessibilityLabel: '여드름(중증), 선택됨' }),
  ).toBeTruthy();
  expect(
    renderer.root.findByProps({ accessibilityLabel: '아토피피부염' }),
  ).toBeTruthy();
  await press(renderer, 'survey-option-diagnosis-atopic');
  await press(renderer, 'survey-complete');
  expect(renderer.root.findByProps({ testID: 'tab-today' })).toBeTruthy();
  expect(
    renderer.root.findByProps({ testID: 'tab-today' }).props.className,
  ).toContain('bg-aloe');
  expect(
    renderer.root.findByProps({ testID: 'tab-scan' }).props.className,
  ).toContain('bg-pistachio');

  await press(renderer, 'tab-pack');
  expect(renderer.root.findByProps({ testID: 'toggle-owned' })).toBeTruthy();
  await press(renderer, 'prepare-pack');
  expect(renderer.root.findByProps({ testID: 'pack-prepared' })).toBeTruthy();

  await press(renderer, 'tab-skin');
  expect(
    renderer.root.findByProps({ testID: 'tab-skin' }).props.accessibilityState
      .selected,
  ).toBe(true);
});

test('마이페이지에서 로그아웃하면 데모 세션을 초기화한다', async () => {
  const renderer = await renderApp();

  await completeOnboarding(renderer);
  await press(renderer, 'routine-am-cleanser');
  await press(renderer, 'open-profile-app');
  expect(renderer.root.findByProps({ testID: 'profile-screen' })).toBeTruthy();
  await press(renderer, 'profile-back');
  expect(renderer.root.findByProps({ testID: 'tab-today' })).toBeTruthy();

  await press(renderer, 'open-profile-app');
  await press(renderer, 'logout');
  expect(renderer.root.findByProps({ testID: 'start-onboarding' })).toBeTruthy();

  await completeOnboarding(renderer);
  expect(
    renderer.root.findByProps({ testID: 'routine-am-cleanser' }).props
      .accessibilityState.checked,
  ).toBe(false);
});

test('스캔 품질 확인부터 Firewall 적용까지 이어진다', async () => {
  jest.useFakeTimers();
  const renderer = await renderApp();

  await completeOnboarding(renderer);
  await press(renderer, 'tab-scan');
  await press(renderer, 'begin-scan');
  expect(renderer.root.findByProps({ testID: 'retry-scan' })).toBeTruthy();
  await press(renderer, 'scan-back');
  expect(renderer.root.findByProps({ testID: 'begin-scan' })).toBeTruthy();
  await press(renderer, 'begin-scan');

  await press(renderer, 'retry-scan');
  await press(renderer, 'capture-photo');
  await press(renderer, 'capture-photo');

  await ReactTestRenderer.act(async () => {
    const promise = renderer.root
      .findByProps({ testID: 'capture-photo' })
      .props.onPress();
    jest.runAllTimers();
    await promise;
  });

  await ReactTestRenderer.act(async () => {
    const promise = renderer.root
      .findByProps({ testID: 'check-product' })
      .props.onPress();
    jest.runAllTimers();
    await promise;
  });

  await press(renderer, 'apply-firewall');
  expect(renderer.root.findByProps({ testID: 'open-sos' })).toBeTruthy();
  expect(
    renderer.root.findByProps({ testID: 'routine-pm-ampoule' }),
  ).toBeTruthy();
  expect(
    renderer.root.findAllByProps({ testID: 'routine-pm-aha' }),
  ).toHaveLength(0);
  jest.useRealTimers();
});

test('설문 전체를 건너뛰면 빈 안전 프로필을 안내한다', async () => {
  const renderer = await renderApp();

  await press(renderer, 'start-onboarding');
  await press(renderer, 'complete-onboarding');
  for (let index = 0; index < 6; index += 1) {
    await press(renderer, 'survey-skip');
  }
  await press(renderer, 'tab-skin');

  expect(
    renderer.root.findByProps({
      children: '선택한 프로필 정보가 없어요. 설문을 건너뛴 상태입니다.',
    }),
  ).toBeTruthy();
});
