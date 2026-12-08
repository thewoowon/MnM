module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        blacklist: null,
        whitelist: null,
        safe: false,
        allowUndefined: true,
      },
    ],
    [
      'module-resolver',
      {
        root: ['./src'], // 루트 기준 폴더
        alias: {
          '@components': './src/components',
          '@screens': './src/screens',
          '@utils': './src/utils',
          '@assets': './src/assets',
          '@hooks': './src/hooks',
          '@contexts': './src/contexts',
          '@constants': './src/constants',
          '@navigation': './src/navigations',
          '@services': './src/services',
          '@storage': './src/storage',
          '@axios': './src/axios',
        },
      },
    ],
    'react-native-worklets/plugin',
  ],
  env: {
    // 릴리스 번들에서는 console.* 를 모두 제거 (토큰·개인정보가 기기 로그에 남지 않도록)
    production: {
      plugins: ['transform-remove-console'],
    },
  },
};
