import axios from 'axios';
import { Platform } from 'react-native';
import { API_PREFIX, API_URL } from '@env';
import { getAccessToken, getRefreshToken, login } from '@screens/auth/auth';

const BASE_URL = Platform.select({
  ios: API_URL,
  android: API_URL,
});

const customAxios = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: any[] = [];

// queue 처리 (동시 요청 시 리프레시 토큰 한 번만 요청)
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

// 로그인 전에 호출하는 API: access token을 붙이지 않는다
const PUBLIC_PATHS = [
  '/auth/google',
  '/auth/apple',
  '/auth/token/reissue',
  '/users/verify',
  '/app/version',
];

customAxios.interceptors.request.use(async config => {
  if (
    PUBLIC_PATHS.some(path => config.url?.startsWith(`${API_PREFIX}${path}`))
  ) {
    return config;
  }

  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

customAxios.interceptors.response.use(
  res => res,
  async error => {
    const originalRequest = error.config;
    // "data": {
    //   "code": "JWT_VERIFY_EXPIRED",
    //   "message": "인증정보가 만료 됐습니다.",
    //   "name": "TokenExpiredException",
    //   "path": "/api/v1/favorite",
    //   "statusCode": 401
    // },
    const reponseData = error.response?.data;

    const isTokenError = error.response?.status === 401;

    // 요청 config에는 Authorization 헤더가 있으므로 절대 통째로 로그에 남기지 않는다
    console.warn(
      `[API] ${error.response?.status ?? 'NETWORK'} ${
        originalRequest?.method
      } ${originalRequest?.url}`,
    );

    if (isTokenError && originalRequest) {
      // detail이 객체가 아닌 문자열로 올 때도 있다 (예: 토큰 재발급 실패)
      const errorCode = reponseData?.detail?.code;

      if (errorCode === 'JWT_VALIDATE_ERROR') {
        // 대기 중이던 요청들도 실패로 끝내야 영원히 pending 되지 않는다
        processQueue(error, null);
        isRefreshing = false;

        return handleAuthFailure(error); // 재시도 없이 바로 실패 처리
      }

      if (errorCode === 'JWT_VERIFY_EXPIRED') {
        if (originalRequest._retry) {
          return handleAuthFailure(error);
        }

        originalRequest._retry = true;

        const refreshToken = await getRefreshToken();
        if (!refreshToken) {
          return handleAuthFailure(error);
        }

        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({
              resolve: (token: string) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(customAxios(originalRequest));
              },
              reject: (err: any) => {
                reject(err);
              },
            });
          });
        }

        isRefreshing = true;

        try {
          const res = await customAxios.post(
            `${API_PREFIX}/auth/token/reissue`,
            {
              refreshToken,
            },
          );

          const newAccessToken = res.headers.authorization?.replace(
            'Bearer ',
            '',
          );
          const newRefreshToken = res.headers.refreshtoken?.replace(
            'RefreshToken ',
            '',
          );

          if (!newAccessToken || !newRefreshToken) {
            throw new Error('토큰 재발급 실패: 응답 헤더 누락');
          }

          await login({
            access_token: newAccessToken,
            refresh_token: newRefreshToken,
          });

          processQueue(null, newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return customAxios(originalRequest);
        } catch (err) {
          processQueue(err, null);
          return handleAuthFailure(err);
        } finally {
          isRefreshing = false;
        }
      }
    }

    return Promise.reject(error);
  },
);

// ❗ Hook 호출 불가 영역이므로 콜백으로 추후 주입 필요
let authFailureCallback: (() => void) | null = null;

export const setAuthFailureHandler = (fn: () => void) => {
  authFailureCallback = fn;
};

const handleAuthFailure = (error: any) => {
  if (authFailureCallback) {
    authFailureCallback(); // 로그인 화면으로 이동, 모달 등
  }
  return Promise.reject(error);
};

export default customAxios;
