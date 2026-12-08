import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import AuthStack from './AuthStack'; // 인증 스택
import MainTab from './MainTab'; // 메인 스택
import { useAuth } from '../hooks';
import { useModal } from '@contexts/ModalContext';
import customAxios, { setAuthFailureHandler } from '@axios/customAxios';
import { useUser } from '@contexts/UserContext';
import { logout } from '@screens/auth/auth';
import { API_PREFIX } from '@env';

const RootNavigator = () => {
  const { isAuthenticated, isInitializing, setIsAuthenticated } = useAuth();
  const { user, setUser, resetUser } = useUser();
  const { showModal } = useModal();
  const queryClient = useQueryClient();

  // 로그인되면 내 정보를 불러오고, 로그아웃되면 이전 계정의 상태를 모두 비운다
  useEffect(() => {
    if (!isAuthenticated) {
      resetUser();
      queryClient.clear();
      return;
    }
    if (user) {
      return;
    }

    let cancelled = false;
    customAxios
      .get(`${API_PREFIX}/users/me`)
      .then(res => {
        if (cancelled) return;
        const me = res.data.data;
        setUser({ email: me.email, name: me.name, photoUrl: me.profile_pic });
      })
      .catch(() => {
        if (cancelled) return;
        console.warn('[Root] failed to fetch my info');
        setIsAuthenticated(false);
      });
    return () => {
      cancelled = true;
    };
  }, [
    isAuthenticated,
    user,
    setUser,
    resetUser,
    setIsAuthenticated,
    queryClient,
  ]);

  // 토큰 재발급까지 실패하면: 토큰 삭제 후 로그인 화면으로
  useEffect(() => {
    setAuthFailureHandler(() => {
      showModal('세션이 만료되었습니다. 다시 로그인해주세요.', async () => {
        await logout().catch(() => {});
        setIsAuthenticated(false);
      });
    });
  }, [showModal, setIsAuthenticated]);

  if (isInitializing) {
    // 저장된 토큰 확인 중: 로그인 화면이 깜빡이지 않도록 배경만 보여준다
    return <View style={{ flex: 1, backgroundColor: '#1C1917' }} />;
  }

  return isAuthenticated ? <MainTab /> : <AuthStack />;
};

export default RootNavigator;
