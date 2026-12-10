import * as Keychain from 'react-native-keychain';
import { API_PREFIX } from '@env';
import customAxios from '@axios/customAxios';
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  socialLogin,
  validateAccessToken,
} from '@screens/auth/auth';

type Handler = (config: any) => { status: number; data?: any; headers?: any };
let handler: Handler;
const requests: any[] = [];

// axios 요청을 실제 네트워크 대신 handler로 보낸다
customAxios.defaults.adapter = async (config: any) => {
  requests.push(config);
  const res = handler(config);
  if (res.status === 0) {
    const err: any = new Error('Network Error');
    err.config = config;
    throw err;
  }
  const response = {
    config,
    data: res.data ?? {},
    headers: res.headers ?? {},
    status: res.status,
    statusText: '',
  };
  if (res.status >= 400) {
    const err: any = new Error(`HTTP ${res.status}`);
    err.config = config;
    err.response = response;
    throw err;
  }
  return response;
};

const store = (Keychain as any).__store as Record<string, unknown>;

beforeEach(() => {
  requests.length = 0;
  Object.keys(store).forEach(k => delete store[k]);
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('socialLogin', () => {
  it('구글 id_token을 보내고, 받은 토큰을 저장하고, 신규 여부를 돌려준다', async () => {
    handler = () => ({
      status: 200,
      data: { user: {}, is_new_user: true },
      headers: { authorization: 'Bearer AT', refreshtoken: 'RefreshToken RT' },
    });

    const result = await socialLogin('google', { id_token: 'google-id-token' });

    expect(requests[0].url).toBe(`${API_PREFIX}/auth/google`);
    expect(JSON.parse(requests[0].data)).toEqual({
      id_token: 'google-id-token',
    });
    expect(result).toEqual({ isNewUser: true });
    expect(await getAccessToken()).toBe('AT');
    expect(await getRefreshToken()).toBe('RT');
  });

  it('구 서버처럼 is_new_user가 없으면 기존 사용자로 본다', async () => {
    handler = () => ({
      status: 200,
      headers: { authorization: 'Bearer AT', refreshtoken: 'RefreshToken RT' },
    });
    await expect(
      socialLogin('apple', { identityToken: 't' }),
    ).resolves.toEqual({ isNewUser: false });
  });

  it('응답에 토큰이 없으면 실패하고 아무것도 저장하지 않는다', async () => {
    handler = () => ({ status: 200, headers: {} });
    await expect(socialLogin('google', { id_token: 'x' })).rejects.toThrow();
    expect(await getAccessToken()).toBeNull();
  });
});

describe('요청 인터셉터', () => {
  it('로그인 API에는 access token을 붙이지 않는다', async () => {
    await setAccessToken('AT');
    handler = () => ({ status: 200 });
    await customAxios.post(`${API_PREFIX}/auth/google`, {});
    expect(requests[0].headers.Authorization).toBeUndefined();
  });

  it('로그아웃 등 나머지 API에는 access token을 붙인다', async () => {
    await setAccessToken('AT');
    handler = () => ({ status: 200 });
    await customAxios.post(`${API_PREFIX}/auth/logout`);
    await customAxios.get(`${API_PREFIX}/users/me`);
    expect(requests[0].headers.Authorization).toBe('Bearer AT');
    expect(requests[1].headers.Authorization).toBe('Bearer AT');
  });

  it('401 응답에 detail이 없어도 TypeError 없이 원래 에러를 돌려준다', async () => {
    await setAccessToken('AT');
    handler = () => ({ status: 401, data: {} });
    await expect(
      customAxios.get(`${API_PREFIX}/users/me`),
    ).rejects.toMatchObject({ response: { status: 401 } });
  });
});

describe('validateAccessToken', () => {
  it('토큰이 없으면 서버에 묻지 않고 false', async () => {
    handler = () => ({ status: 200 });
    await expect(validateAccessToken()).resolves.toBe(false);
    expect(requests).toHaveLength(0);
  });

  it('서버가 401이면 false', async () => {
    await setAccessToken('AT');
    handler = () => ({
      status: 401,
      data: { detail: { code: 'JWT_VALIDATE_ERROR' } },
    });
    await expect(validateAccessToken()).resolves.toBe(false);
  });

  it('네트워크 오류면 throw 한다 (오프라인에서 토큰이 지워지지 않도록)', async () => {
    await setAccessToken('AT');
    handler = () => ({ status: 0 });
    await expect(validateAccessToken()).rejects.toThrow('Network Error');
    expect(await getAccessToken()).toBe('AT');
  });
});
