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

test('온보딩을 마치고 네 개의 탭을 전환한다', async () => {
  const renderer = await renderApp();

  await press(renderer, 'start-onboarding');
  expect(
    renderer.root.findByProps({ testID: 'complete-onboarding' }),
  ).toBeTruthy();

  await press(renderer, 'complete-onboarding');
  expect(renderer.root.findByProps({ testID: 'tab-today' })).toBeTruthy();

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

test('스캔 품질 확인부터 Firewall 적용까지 이어진다', async () => {
  jest.useFakeTimers();
  const renderer = await renderApp();

  await press(renderer, 'start-onboarding');
  await press(renderer, 'complete-onboarding');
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
