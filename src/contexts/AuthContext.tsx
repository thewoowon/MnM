import React, { createContext, useState, useEffect, useCallback } from 'react';
import { validateAccessToken, logout } from '@screens/auth/auth';

type AuthContextType = {
  isAuthenticated: boolean;
  /** 앱 시작 시 저장된 토큰을 확인하는 중인지 (이 동안은 로그인 화면을 띄우지 않음) */
  isInitializing: boolean;
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>;
  initializeAuth: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const initializeAuth = useCallback(async () => {
    try {
      const isValid = await validateAccessToken();
      if (isValid) {
        setIsAuthenticated(true);
        return;
      }
      // 유효하지 않은 토큰이 남아 있으면 정리
      await logout().catch(() => {});
      setIsAuthenticated(false);
    } catch (e) {
      // 네트워크 오류 등: 토큰은 남겨두고 다음 실행 때 다시 확인한다
      console.warn('[Auth] init check failed (network?)');
      setIsAuthenticated(false);
    } finally {
      setIsInitializing(false);
    }
  }, []);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isInitializing,
        setIsAuthenticated,
        initializeAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
