import customAxios from '@axios/customAxios';
import {
  setAccessToken,
  getAccessToken,
  setRefreshToken,
  deleteTokens,
} from './token';
import { API_PREFIX } from '@env';

// 로그인 및 토큰 저장
export const login = async ({
  access_token,
  refresh_token,
}: {
  access_token: string;
  refresh_token: string;
}): Promise<void> => {
  try {
    // Access 및 Refresh Token 저장
    await setAccessToken(access_token);
    await setRefreshToken(refresh_token);
  } catch (error) {
    throw error;
  }
};

// 로그아웃 및 토큰 삭제
export const logout = async (): Promise<void> => {
  try {
    await deleteTokens();
  } catch (error) {
    throw error;
  }
};

/**
 * 저장된 access token이 서버에서 유효한지 확인한다.
 * (만료된 경우 axios 인터셉터가 refresh token으로 재발급 후 재시도한다)
 * - true: 유효 / false: 토큰 없음 또는 서버가 401(재발급도 실패)
 * - throw: 네트워크 오류 등 판단 불가 → 호출 측에서 토큰을 지우면 안 된다
 */
export const validateAccessToken = async (): Promise<boolean> => {
  const token = await getAccessToken();
  if (!token) {
    return false;
  }
  try {
    const response = await customAxios.get(`${API_PREFIX}/users/me`);
    return response.status === 200;
  } catch (e: any) {
    if (e?.response?.status === 401) {
      return false;
    }
    throw e;
  }
};
