import * as Sentry from '@sentry/react-native';
import { SENTRY_DSN } from '@env';
import { APP_VERSION } from '@constants/app';

/**
 * 크래시·에러 리포팅 (Sentry).
 * - SENTRY_DSN 이 없거나 개발 모드면 아무것도 보내지 않는다.
 * - 개인정보(IP, 쿠키, 요청 본문 등)는 보내지 않는다. 일기 내용이 섞이지 않도록
 *   네트워크 요청 본문/헤더는 수집하지 않고 URL만 남긴다.
 */
export const initMonitoring = () => {
  if (!SENTRY_DSN || __DEV__) {
    return;
  }
  Sentry.init({
    dsn: SENTRY_DSN,
    release: `com.lululala.mnm@${APP_VERSION}`,
    environment: 'production',
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeBreadcrumb(breadcrumb) {
      if (breadcrumb.category === 'xhr' || breadcrumb.category === 'fetch') {
        const { url, method, status_code } = breadcrumb.data ?? {};
        return { ...breadcrumb, data: { url, method, status_code } };
      }
      return breadcrumb;
    },
  });
};

export { Sentry };
