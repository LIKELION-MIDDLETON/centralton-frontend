/* global jest */

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

const mockKeychainValues = new Map();

jest.mock('react-native-keychain', () => ({
  getGenericPassword: jest.fn(async ({ service } = {}) => {
    const password = mockKeychainValues.get(service);
    return password ? { username: 'centralton', password } : false;
  }),
  setGenericPassword: jest.fn(async (username, password, { service } = {}) => {
    mockKeychainValues.set(service, password);
    return { service, username };
  }),
  resetGenericPassword: jest.fn(async ({ service } = {}) => {
    mockKeychainValues.delete(service);
    return true;
  }),
}));

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    signIn: jest.fn(async () => ({ data: { idToken: 'test-google-id-token' } })),
    signOut: jest.fn(async () => undefined),
  },
  statusCodes: {
    SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
    IN_PROGRESS: 'IN_PROGRESS',
  },
}));

jest.mock('react-native-image-crop-picker', () => ({
  openCamera: jest.fn(async () => ({
    path: 'file:///tmp/test-front.jpg',
    filename: 'test-front.jpg',
    mime: 'image/jpeg',
    size: 1024,
  })),
  openPicker: jest.fn(async () => ({
    path: 'file:///tmp/test-library.jpg',
    filename: 'test-library.jpg',
    mime: 'image/jpeg',
    size: 1024,
  })),
}));
