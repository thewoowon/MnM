import React, { useEffect } from 'react';
import GoogleAuthModule from '@thewoowon/google-rn';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AlertModal } from '@components/modules';
import ForceUpdateGate from '@components/modules/ForceUpdateGate';
import CrashFallback from '@components/modules/CrashFallback';
import { initMonitoring, Sentry } from '@utils/monitoring';
import { AuthProvider, ThemeProvider } from '@contexts/index';
import { ToastProvider } from '@contexts/ToastContext';
import { ModalProvider, useModal } from '@contexts/ModalContext';

// Google OAuth 설정
import {
  IOS_GOOGLE_CLIENT_ID,
  ANDROID_GOOGLE_CLIENT_ID,
  IOS_GOOGLE_REDIRECT_URI,
  ANDROID_GOOGLE_REDIRECT_URI,
} from '@env';

import { Platform } from 'react-native';
import { UserProvider } from '@contexts/UserContext';
import { RootNavigator } from './src/navigations';
import { NavigationContainer } from '@react-navigation/native';

const clientId = Platform.select({
  ios: IOS_GOOGLE_CLIENT_ID,
  android: ANDROID_GOOGLE_CLIENT_ID,
  default: '',
});

const redirectUri = Platform.select({
  ios: IOS_GOOGLE_REDIRECT_URI,
  android: ANDROID_GOOGLE_REDIRECT_URI,
  default: '',
});

const GOOGLE_CLIENT_ID = clientId!;
const GOOGLE_REDIRECT_URI = redirectUri!;

initMonitoring();

const queryClient = new QueryClient();

function AppContent() {
  useEffect(() => {
    // Google OAuth 설정 (앱 시작시 한번만)
    GoogleAuthModule.configure({
      clientId: GOOGLE_CLIENT_ID,
      redirectUri: GOOGLE_REDIRECT_URI,
      scopes: ['openid', 'profile', 'email'],
    }).catch(() => {
      console.warn('[App] Google Auth configuration failed');
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer
        theme={{
          dark: false,
          colors: {
            primary: '#FF6B6B',
            background: '#FFFFFF',
            card: '#FFFFFF',
            text: '#000000',
            border: '#E5E5E5',
            notification: '#FF6B6B',
          },
          fonts: {
            regular: {
              fontFamily: 'Pretendard-Regular',
              fontWeight: 'normal',
            },
            medium: {
              fontFamily: 'Pretendard-Medium',
              fontWeight: 'normal',
            },
            bold: {
              fontFamily: 'Pretendard-Bold',
              fontWeight: 'normal',
            },
            heavy: {
              fontFamily: 'Pretendard-ExtraBold',
              fontWeight: 'normal',
            },
          },
        }}
      >
        <UserProvider>
          <RootNavigator />
        </UserProvider>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

function App() {
  return (
    <Sentry.ErrorBoundary fallback={CrashFallback}>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <ThemeProvider>
            <ModalProvider>
              <ForceUpdateGate>
                <AppContent />
                <GlobalModalRenderer />
              </ForceUpdateGate>
            </ModalProvider>
          </ThemeProvider>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
    </Sentry.ErrorBoundary>
  );
}

export default Sentry.wrap(App);

// GlobalModalRenderer.tsx
const GlobalModalRenderer = () => {
  const { isVisible, message, onConfirm, hideModal } = useModal();

  if (!isVisible) return null;

  return (
    <AlertModal
      visible={isVisible}
      message={message}
      onConfirm={() => {
        onConfirm?.();
        hideModal();
      }}
    />
  );
};
