import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/** 렌더링 중 예외가 나면 빈 화면 대신 보여주는 화면 (Sentry.ErrorBoundary fallback) */
const CrashFallback = ({ resetError }: { resetError: () => void }) => (
  <View style={styles.container}>
    <Text style={styles.title}>앗, 문제가 생겼어요</Text>
    <Text style={styles.body}>잠시 후 다시 시도해주세요.</Text>
    <Pressable style={styles.button} onPress={resetError}>
      <Text style={styles.buttonText}>다시 시도</Text>
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1917',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  title: { color: '#F8F5CC', fontSize: 20, fontFamily: 'GalmuriMono9' },
  body: { color: '#F8F5CC', fontSize: 14, fontFamily: 'GalmuriMono9' },
  button: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#E03A31',
  },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontFamily: 'GalmuriMono9' },
});

export default CrashFallback;
