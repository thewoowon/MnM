import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { format } from 'date-fns';
import customAxios from '@axios/customAxios';
import { API_PREFIX } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@contexts/theme';
import BaseInput from '@components/atoms/inputs/BaseInput';
import { useForm } from '@contexts/FormContext';
import { BookMarkIcon, ProfileIcon, RightArrowIcon } from '@components/Icons';
import { useToast } from '@contexts/ToastContext';
import { localDateString } from '@utils/date';

const MainScreen = ({ navigation, route }: any) => {
  const { colors } = useTheme();
  const [contents, setContents] = useState<string>('');
  const { form, setForm, resetForm } = useForm();

  // YYYY년 M월 d일
  const formattedDate = format(new Date(), 'yyyy년 M월 d일');

  const today = localDateString();
  const draftKey = `diaryDraft:${today}`;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();
  const hasContents = contents.trim().length > 0;

  /** 임시 저장: 오늘 날짜 키로 기기에 저장 (다음에 들어오면 복원) */
  const saveDraft = async () => {
    try {
      await AsyncStorage.setItem(draftKey, contents);
      showToast('임시 저장했어요.', 'success');
    } catch (error) {
      showToast('임시 저장에 실패했어요.', 'error');
    }
  };

  /** 오늘 쓴 일기 불러오기: 서버에 저장된 일기 → 없으면 임시 저장본 */
  const loadContent = async () => {
    let saved = '';
    try {
      // 서버의 "today"는 서버 시간(UTC) 기준이라 한국 아침에 어제 일기가 나온다.
      // 기기 날짜로 조회한다.
      const response = await customAxios.get(
        `${API_PREFIX}/diaries/date/${today}`,
      );
      saved = response.data?.content ?? '';
    } catch (error) {
      // 404: 오늘 저장한 일기 없음
    }
    if (!saved) {
      saved = (await AsyncStorage.getItem(draftKey).catch(() => null)) ?? '';
    }
    // 불러오는 사이 사용자가 이미 입력을 시작했다면 덮어쓰지 않는다
    if (saved) {
      setContents(current => (current ? current : saved));
    }
  };

  const nextStep = async () => {
    if (!hasContents || isSubmitting) return;
    setIsSubmitting(true);
    try {
      // 같은 날 다시 저장하면 서버가 내용을 수정한다
      await customAxios.post(`${API_PREFIX}/diaries/`, {
        content: contents,
        diary_date: today,
      });
      await AsyncStorage.removeItem(draftKey).catch(() => {});
    } catch (error) {
      showToast('일기를 저장하지 못했어요. 다시 시도해주세요.', 'error');
      setIsSubmitting(false);
      return;
    }
    setIsSubmitting(false);
    setForm({ ...form, diary: contents });
    navigation.navigate('MainSelectScreen');
  };

  // 키보드가 올라오면 입력창이 보이도록 맨 아래로 스크롤한다
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    loadContent();
    resetForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetForm]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.primary,
        },
      ]}
    >
      <StatusBar barStyle="dark-content" />
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <SafeAreaView style={[styles.backgroundStyle]}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: 20,
              paddingVertical: 18,
              paddingHorizontal: 20,
            }}
          >
            <Pressable
              onPress={() =>
                navigation.navigate('Ticket', {
                  screen: 'TicketScreen',
                })
              }
            >
              <BookMarkIcon />
            </Pressable>
            <Pressable
              onPress={() =>
                navigation.navigate('MyPage', {
                  screen: 'MyPageScreen',
                })
              }
            >
              <ProfileIcon />
            </Pressable>
          </View>
          {/* 하단 버튼도 KeyboardAvoidingView 안에 둬야 키보드 위로 올라온다.
              밖에 두면 iPhone에서 일기를 쓰는 동안 키보드에 가려 '티켓' 버튼을 누를 수 없다. */}
          <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
            <ScrollView
              ref={scrollRef}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            >
              <View
                style={{
                  flex: 1,
                  paddingHorizontal: 42,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  paddingTop: 56,
                }}
              >
                <View
                  style={{
                    paddingHorizontal: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 27,
                  }}
                >
                  <View
                    style={[
                      styles.flexColumnBox,
                      {
                        alignItems: 'center',
                      },
                    ]}
                  >
                    <Image
                      source={require('@assets/images/eye-glasses.png')}
                      style={{ width: 119, height: 119 }}
                      resizeMode="contain"
                    />
                    <Text style={styles.dateText}>{formattedDate}</Text>
                  </View>
                  <View
                    style={[
                      styles.flexColumnBox,
                      {
                        alignItems: 'center',
                      },
                    ]}
                  >
                    <Text style={styles.mainText}>어서오세요.</Text>
                    <Text style={styles.mainText}>
                      오늘 어떤 일이 있었나요?
                    </Text>
                  </View>
                </View>
                <View style={{ width: '100%' }}>
                  <BaseInput
                    multiline
                    numberOfLines={4}
                    placeholder="오늘 있었던 일, 지금 감정을 입력해보세요. 당신을 다시 태어나게 해줄 영화를 추천해줄게요"
                    placeholderTextColor={theme.colors.gray}
                    textAlignVertical="top"
                    style={{
                      height: 200,
                      width: '100%',
                      fontSize: 16,
                      lineHeight: 24,
                      fontFamily: 'Pretendard-Regular',
                      marginTop: 72,
                      backgroundColor: 'transparent',
                      color: '#F8F5CC',
                    }}
                    onChangeText={text => {
                      setContents(text);
                    }}
                    value={contents}
                  />
                </View>
              </View>
            </ScrollView>
            <View
              style={{
                paddingHorizontal: 20,
                paddingBottom: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <Pressable
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingHorizontal: 20,
                  paddingVertical: 10,
                  gap: 6,
                  backgroundColor: hasContents ? '#E03A31' : 'transparent',
                }}
                disabled={!hasContents || isSubmitting}
                onPress={nextStep}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text
                      style={{
                        color: hasContents ? '#FFFFFF' : '#737373',
                        fontSize: 14,
                        fontFamily: 'GalmuriMono9',
                      }}
                    >
                      티켓
                    </Text>
                    <RightArrowIcon
                      color={hasContents ? '#FFFFFF' : '#737373'}
                    />
                  </>
                )}
              </Pressable>
              {hasContents && (
                <Pressable
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    gap: 6,
                    backgroundColor: '#1C1917',
                  }}
                  onPress={saveDraft}
                >
                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontSize: 14,
                      fontFamily: 'GalmuriMono9',
                    }}
                  >
                    임시 저장
                  </Text>
                </Pressable>
              )}
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </TouchableWithoutFeedback>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundStyle: {
    flex: 1,
  },
  flexBox: {
    display: 'flex',
  },
  flexRowBox: {
    display: 'flex',
    flexDirection: 'row',
  },
  flexColumnBox: {
    display: 'flex',
    flexDirection: 'column',
  },
  searchBox: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  searchBoxLabel: {
    gap: 4,
    flexDirection: 'row',
    padding: 8,
  },
  columnDivider: {
    width: 1,
    backgroundColor: '#E9E9E9',
    height: 16,
  },
  mainText: {
    color: '#F8F5CC',
    fontSize: 20,
    lineHeight: 26,
    fontFamily: 'GalmuriMono9',
    letterSpacing: -0.01,
  },
  dateText: {
    color: '#F8F5CC',
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'GalmuriMono9',
    letterSpacing: -0.01,
  },
  keyboardAvoid: {
    flex: 1,
  },
});

export default MainScreen;
