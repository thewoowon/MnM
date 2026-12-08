import customAxios from '@axios/customAxios';
import { API_PREFIX } from '@env';
import { login } from './auth';

type SocialProvider = 'google' | 'apple';

export type SocialLoginResult = {
  isNewUser: boolean;
};

/**
 * 소셜 로그인 토큰을 서버에 보내고, 서버가 발급한 토큰을 저장한다.
 * - google: { id_token }
 * - apple:  { identityToken, name? }
 * 서버는 Google/Apple이 서명한 토큰만 검증해 사용자를 식별한다.
 */
export const socialLogin = async (
  provider: SocialProvider,
  body: Record<string, unknown>,
): Promise<SocialLoginResult> => {
  const response = await customAxios.post(
    `${API_PREFIX}/auth/${provider}`,
    body,
  );

  const accessToken = response.headers.authorization?.replace('Bearer ', '');
  const refreshToken = response.headers.refreshtoken?.replace(
    'RefreshToken ',
    '',
  );

  if (!accessToken || !refreshToken) {
    throw new Error('토큰을 받지 못했습니다.');
  }

  await login({ access_token: accessToken, refresh_token: refreshToken });

  return { isNewUser: response.data?.is_new_user === true };
};
