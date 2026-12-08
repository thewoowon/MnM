module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    'react-native/no-inline-styles': 'off',
    'react-native/no-color-literals': 'off',
    // 화면/아이콘 컴포넌트가 받기만 하는 props(route, color 등)와 catch 변수는 허용
    '@typescript-eslint/no-unused-vars': [
      'error',
      { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true },
    ],
    // React Navigation의 tabBarIcon 등 render prop 패턴은 허용
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],
    'react/self-closing-comp': [
      'error',
      {
        component: true,
        html: true,
      },
    ],
  },
};
