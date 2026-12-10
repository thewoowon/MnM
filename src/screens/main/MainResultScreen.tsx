import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { format } from 'date-fns';
import customAxios from '@axios/customAxios';
import { API_PREFIX } from '@env';
import { SafeAreaView } from 'react-native-safe-area-context';
import Movie from '../../type/movie';
import { useForm } from '@contexts/FormContext';
import { CommonActions } from '@react-navigation/native';
import { useToast } from '@contexts/ToastContext';
import LeftTextHeader from '@components/layout/LeftTextHeader';
import { BookMarkIcon, RefreshIcon } from '@components/Icons';
import ImageMaskViewer from '@components/molecules/ImageMaskViewer';

const MainResultScreen = ({ navigation, route }: any) => {
  const { colors } = useTheme();
  const [response, setResponse] = useState<{
    explanation: string;
    movies: Movie[];
    keywords: string[];
  }>({
    explanation: '',
    movies: [],
    keywords: [],
  });
  const { form } = useForm();
  const [movieIndex, setMovieIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { showToast } = useToast();

  // YYYY년 M월 d일
  const formattedDate = format(new Date(), 'yyyy년 M월 d일');

  const fetchMovies = async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      if (!form) {
        throw new Error('추천에 필요한 입력값이 없습니다.');
      }
      const res = await customAxios.post(`${API_PREFIX}/movies/recommend`, {
        diary_content: form.diary,
        purpose: form.value,
        top_k: 3,
      });
      setResponse(res.data);
      setMovieIndex(0);
    } catch (error) {
      console.warn('[MainResult] recommend failed');
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  // 화면에 처음 들어왔을 때 한 번만 추천받는다.
  // (포커스마다 다시 부르면 다른 화면에 갔다 올 때 추천 결과가 바뀐다)
  useEffect(() => {
    fetchMovies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentMovie: Movie | undefined = response.movies[movieIndex];

  /** 저장이 끝난 뒤에 티켓 목록으로 이동한다 (먼저 이동하면 새 티켓이 목록에 안 보일 수 있음) */
  const saveTicketAndGoToList = async () => {
    if (!currentMovie || isSaving) return;
    setIsSaving(true);
    try {
      await customAxios.post(`${API_PREFIX}/tickets/`, {
        movie_id: currentMovie.id,
        purpose: form?.value || '',
        explanation: response.explanation,
        comment: '',
      });
    } catch (error) {
      console.warn('[MainResult] save ticket failed');
      showToast('보관에 실패했어요. 다시 시도해주세요.', 'error');
      setIsSaving(false);
      return;
    }
    setIsSaving(false);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'Ticket',
            state: {
              routes: [{ name: 'TicketScreen' }],
              index: 0,
            },
          },
        ],
      }),
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.primary,
        },
      ]}
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.primary}
        translucent={false}
      />
      {response.movies[movieIndex]?.url && (
        <Image
          source={{ uri: response.movies[movieIndex].url }}
          style={styles.backgroundImage}
          blurRadius={10}
        />
      )}
      <SafeAreaView style={[styles.backgroundStyle]}>
        <LeftTextHeader
          title="얻고싶은 것 다시 선택"
          onPress={() => navigation.goBack()}
          isBack={true}
        />
        {isLoading ? (
          <View
            style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
          >
            <ActivityIndicator
              size="large"
              color={'#F8F5CC'}
              style={{ marginBottom: 20 }}
            />
            <Text
              style={{
                color: '#F8F5CC',
                fontSize: 16,
                fontFamily: 'GalmuriMono9',
                lineHeight: 24,
                letterSpacing: -0.01,
              }}
            >
              영화를 준비하고 있어요
            </Text>
            <Text
              style={{
                color: '#F8F5CC',
                fontSize: 16,
                fontFamily: 'GalmuriMono9',
                lineHeight: 24,
                letterSpacing: -0.01,
              }}
            >
              조금만 기다려주세요
            </Text>
          </View>
        ) : hasError ? (
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <Text style={styles.errorText}>
              영화를 불러오지 못했어요.{'\n'}잠시 후 다시 시도해주세요.
            </Text>
            <Pressable style={styles.retryButton} onPress={fetchMovies}>
              <Text style={styles.retryButtonText}>다시 시도</Text>
            </Pressable>
          </View>
        ) : (
          <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <View style={{ flex: 1 }}>
                <View
                  style={{
                    paddingHorizontal: 20,
                    marginTop: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 60,
                  }}
                >
                  <View style={{ marginTop: 32 }}>
                    <Text style={styles.summary}>{response.explanation}</Text>
                  </View>
                  {response.movies.length === 0 ? (
                    <Text style={styles.mainText}>추천 영화가 없습니다.</Text>
                  ) : (
                    <View
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 32,
                        alignItems: 'center',
                      }}
                    >
                      <View
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                        }}
                      >
                        <Text style={styles.dateText}>{formattedDate}</Text>
                        <Text style={styles.titleText}>오늘의 영화</Text>
                      </View>
                      <View
                        style={{
                          position: 'relative',
                          // maxWidth: 314,
                          width: '100%',
                          height: 555,
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        {currentMovie && (
                          <ImageMaskViewer movie={currentMovie} />
                        )}
                      </View>
                    </View>
                  )}
                  <View style={{ alignItems: 'center', gap: 15 }}>
                    <View
                      style={{
                        paddingHorizontal: 20,
                        display: 'flex',
                        flexDirection: 'row',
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
                          backgroundColor: '#404040',
                        }}
                        disabled={response.movies.length === 0}
                        onPress={() => {
                          const nextIndex =
                            (movieIndex + 1) % response.movies.length;
                          setMovieIndex(nextIndex);
                        }}
                      >
                        <RefreshIcon />
                      </Pressable>
                      <Pressable
                        style={{
                          flex: 1,
                          flexDirection: 'row',
                          justifyContent: 'center',
                          alignItems: 'center',
                          paddingHorizontal: 20,
                          paddingVertical: 10,
                          gap: 6,
                          backgroundColor: '#E03A31',
                        }}
                        disabled={!currentMovie || isSaving}
                        onPress={saveTicketAndGoToList}
                      >
                        <BookMarkIcon color="#FFFFFF" />
                        <Text
                          style={{
                            color: '#FFFFFF',
                            fontSize: 14,
                            fontFamily: 'GalmuriMono9',
                          }}
                        >
                          이 영화 보관하기
                        </Text>
                      </Pressable>
                    </View>
                    <Text
                      style={[
                        styles.mainText,
                        {
                          color: '#525252',
                        },
                      ]}
                    >
                      한 영화를 선택하면 다른 하나는 저장할 수 없어요
                    </Text>
                  </View>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  errorText: {
    color: '#F8F5CC',
    fontSize: 16,
    fontFamily: 'GalmuriMono9',
    lineHeight: 24,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#E03A31',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'GalmuriMono9',
  },
  container: {
    flex: 1,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.1,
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
  soldoutCover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  soldoutText: {
    color: 'white',
    fontSize: 18,
    lineHeight: 28,
    fontFamily: 'Pretendard-Bold',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  modalText: {
    fontFamily: 'Pretendard-Regular',
    fontSize: 14,
    lineHeight: 22,
    letterSpacing: -0.5,
  },
  modalPadding: {
    paddingVertical: 5,
  },
  summary: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Pretendard-Regular',
  },
  titleText: {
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
  mainText: {
    color: '#F8F5CC',
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Pretendard-Bold',
  },
});

export default MainResultScreen;
