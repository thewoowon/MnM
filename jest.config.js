module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // ESM으로 배포되는 RN 라이브러리는 변환 대상에 포함
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|@thewoowon/google-rn|@invertase)/)',
  ],
};
