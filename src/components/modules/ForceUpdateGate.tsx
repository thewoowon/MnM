import React, { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import customAxios from '@axios/customAxios';
import { API_PREFIX } from '@env';
import { APP_VERSION } from '@constants/app';
import { compareVersions } from '@utils/version';

type PlatformVersionInfo = { min_version: string; store_url: string };

/**
 * 서버가 알려주는 최소 버전보다 낮으면 앱 사용을 막고 스토어로 안내한다.
 * 버전 확인에 실패하면(오프라인 등) 막지 않는다.
 */
const ForceUpdateGate = ({ children }: { children: React.ReactNode }) => {
  const [storeUrl, setStoreUrl] = useState<string | null>(null);

  useEffect(() => {
    customAxios
      .get(`${API_PREFIX}/app/version`, { timeout: 5000 })
      .then(res => {
        const info: PlatformVersionInfo | undefined =
          Platform.OS === 'ios' ? res.data?.ios : res.data?.android;
        if (info && compareVersions(APP_VERSION, info.min_version) < 0) {
          setStoreUrl(info.store_url || '');
        }
      })
      .catch(() => {});
  }, []);

  if (storeUrl === null) {
    return <>{children}</>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>새 버전이 나왔어요</Text>
      <Text style={styles.body}>
        더 안전하고 매끄러운 영화앤미를 위해{'\n'}최신 버전으로 업데이트해주세요.
      </Text>
      {storeUrl ? (
        <Pressable
          style={styles.button}
          onPress={() => Linking.openURL(storeUrl).catch(() => {})}
        >
          <Text style={styles.buttonText}>업데이트하러 가기</Text>
        </Pressable>
      ) : (
        <Text style={styles.body}>스토어에서 영화앤미를 업데이트해주세요.</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1917',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 20,
  },
  title: {
    color: '#F8F5CC',
    fontSize: 20,
    fontFamily: 'GalmuriMono9',
  },
  body: {
    color: '#F8F5CC',
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'GalmuriMono9',
    textAlign: 'center',
  },
  button: {
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#E03A31',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'GalmuriMono9',
  },
});

export default ForceUpdateGate;
