import React, { useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { useAuth } from '../../hooks';
import SocialLoginButton from '@components/molecules/SocialLoginButton';
import { useToast } from '@contexts/ToastContext';
import { socialLogin, type SocialLoginResult } from '@screens/auth/auth';
import { SafeAreaView } from 'react-native-safe-area-context';
import GoogleAuthModule from '@thewoowon/google-rn';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import { LogoTitleIcon } from '@components/Icons';

const isCancelError = (error: any) =>
  error?.code === 'CANCELLED' || error?.code === appleAuth.Error.CANCELED;

/** Google 로그인 창을 띄우고, 받은 id_token으로 서버 로그인 */
const signInWithGoogle = async (): Promise<SocialLoginResult> => {
  const result = await GoogleAuthModule.signIn();
  if (!result?.idToken) {
    throw new Error('Google id_token을 받지 못했습니다.');
  }
  return socialLogin('google', { id_token: result.idToken });
};

/** Apple 로그인 창을 띄우고, 받은 identityToken으로 서버 로그인 */
const signInWithApple = async (): Promise<SocialLoginResult> => {
  const response = await appleAuth.performRequest({
    requestedOperation: appleAuth.Operation.LOGIN,
    requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
  });

  if (!response.identityToken) {
    throw new Error('Apple identityToken을 받지 못했습니다.');
  }

  const credentialState = await appleAuth.getCredentialStateForUser(
    response.user,
  );
  if (credentialState !== appleAuth.State.AUTHORIZED) {
    throw new Error('Apple 인증 상태가 유효하지 않습니다.');
  }

  // 이름은 Apple이 최초 로그인 때만 준다. 서버는 신규 가입 시에만 사용한다.
  const { fullName } = response;
  const name = fullName
    ? `${fullName.givenName || ''} ${fullName.familyName || ''}`.trim()
    : '';

  return socialLogin('apple', {
    identityToken: response.identityToken,
    ...(name ? { name } : {}),
  });
};

const SignInScreen = ({ navigation }: any) => {
  const { showToast } = useToast();
  const { setIsAuthenticated } = useAuth();
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleSignIn = async (provider: ProviderType) => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    try {
      const { isNewUser } =
        provider === 'APPLE'
          ? await signInWithApple()
          : await signInWithGoogle();

      if (isNewUser) {
        // 가입 완료 화면에서 setIsAuthenticated(true) 처리
        navigation.navigate('SignUp');
      } else {
        setIsAuthenticated(true);
      }
    } catch (error: any) {
      if (!isCancelError(error)) {
        console.warn('[SignIn] failed:', provider, error?.code);
        showToast('로그인 중 오류가 발생했습니다. 다시 시도해주세요.', 'error');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const socialLoginButton = (name: ProviderType) => {
    return (
      <View style={styles.socialLoginWrapper}>
        <SocialLoginButton name={name} onPress={() => handleSignIn(name)} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        translucent={true}
        backgroundColor="transparent"
      />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LogoTitleIcon />
            </View>
            <View
              style={{
                gap: 20,
                paddingBottom: 76,
              }}
            >
              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 27,
                }}
              >
                <View
                  style={{
                    flex: 1,
                    height: 1,
                    backgroundColor: '#525252',
                  }}
                />
                <Text style={styles.description}>소셜로그인으로 계속하기</Text>
                <View
                  style={{
                    flex: 1,
                    height: 1,
                    backgroundColor: '#525252',
                  }}
                />
              </View>
              <View style={styles.socialLoginContainer}>
                {socialLoginButton('GOOGLE')}
                {Platform.OS === 'ios' && socialLoginButton('APPLE')}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1917',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  contentWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  contentContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: Platform.select({
      ios: 40,
      android: 20,
    }),
  },
  headerContainer: {
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000000',
  },
  subtitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000000',
  },
  description: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 22,
    fontFamily: 'Pretendard-Regular',
  },
  bottomContainer: {
    paddingTop: 20,
  },
  socialLoginContainer: {
    justifyContent: 'center',
    gap: 12,
    marginBottom: Platform.select({
      ios: 0,
      android: 40,
    }),
  },
  socialLoginWrapper: {
    position: 'relative',
  },
  recentLoginIndicator: {
    position: 'absolute',
    top: -30,
    right: 8,
    zIndex: 1,
  },
  keyboardAvoid: {
    flex: 1,
  },
  button: {
    backgroundColor: '#FEE500',
    borderRadius: 40,
    borderWidth: 1,
    width: 250,
    height: 40,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 10,
  },
  text: {
    textAlign: 'center',
  },
});

export default SignInScreen;
