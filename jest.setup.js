/* eslint-env jest */

// Keychain: 테스트용 메모리 저장소
jest.mock('react-native-keychain', () => {
  const store = {};
  return {
    __store: store,
    setGenericPassword: jest.fn(async (username, password, opts) => {
      store[opts.service] = { username, password };
      return true;
    }),
    getGenericPassword: jest.fn(async opts => store[opts.service] || false),
    resetGenericPassword: jest.fn(async opts => {
      delete store[opts.service];
      return true;
    }),
  };
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@sentry/react-native', () => ({
  init: jest.fn(),
  wrap: c => c,
  ErrorBoundary: ({ children }) => children,
}));
