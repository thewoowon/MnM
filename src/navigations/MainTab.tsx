import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MainStack } from '../screens/main';
import { TicketStack } from '../screens/ticket';
import { MyPageStack } from '@screens/myPage';
import { HomeIcon, MyPageIcon } from '../components/Icons';
import { Alert, StyleSheet, Text } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useUser } from '@contexts/UserContext';
import useAuth from '@hooks/useAuth';
import { logout } from '@screens/auth/auth';

export type RootStackParamList = {
  Tabs: undefined;
};

export type TabsParamList = {
  Main: undefined;
  Ticket: undefined;
  MyPage: undefined;
};

const RootStack = createStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabsParamList>();

const MainTab = () => {
  const { scale } = useTheme();
  const { isGuest } = useUser();
  const { setIsAuthenticated } = useAuth();

  return (
    <Tabs.Navigator
      screenOptions={() => ({
        sceneStyle: { backgroundColor: '#fff' },
        headerShown: false,
        tabBarStyle: { display: 'none' },
        tabBarHideOnKeyboard: true,
        tabBarItemStyle: {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 2,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontFamily: 'Pretendard-Regular',
          color: '#8E979E',
        },
        tabBarActiveTintColor: 'blue',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tabs.Screen
        name="Main"
        component={MainStack}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <HomeIcon color={focused ? 'black' : '#C7CDD1'} />
          ),
          tabBarLabel: ({ focused }: { focused: boolean }) => (
            <Text
              style={[
                styles.tabBarItemTextStyle,
                {
                  color: focused ? scale.gray.gray1 : scale.gray.gray5,
                },
              ]}
            >
              메인
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="Ticket"
        component={TicketStack}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <HomeIcon color={focused ? 'black' : '#C7CDD1'} />
          ),
          tabBarLabel: ({ focused }: { focused: boolean }) => (
            <Text
              style={[
                styles.tabBarItemTextStyle,
                {
                  color: focused ? scale.gray.gray1 : scale.gray.gray5,
                },
              ]}
            >
              티켓
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="MyPage"
        component={MyPageStack}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <MyPageIcon color={focused ? 'black' : '#C7CDD1'} />
          ),
          tabBarLabel: ({ focused }: { focused: boolean }) => (
            <Text
              style={[
                styles.tabBarItemTextStyle,
                {
                  color: focused ? scale.gray.gray1 : scale.gray.gray5,
                },
              ]}
            >
              MY
            </Text>
          ),
        }}
        listeners={({ navigation }: { navigation: any; route: any }) => ({
          tabPress: (e: any) => {
            if (isGuest) {
              e.preventDefault(); // 탭 이동 막기
              Alert.alert(
                '로그인이 필요합니다',
                '마이페이지는 로그인 후 이용할 수 있어요.',
                [
                  { text: '취소', style: 'cancel' },
                  {
                    text: '로그인 하기',
                    onPress: async () => {
                      setIsAuthenticated(false); // 로그아웃 처리
                      await logout(); // 로그아웃 서비스 호출
                    },
                  },
                ],
              );
            }
          },
        })}
      />
    </Tabs.Navigator>
  );
};

function RootNavigator() {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name="Tabs" component={MainTab} />
    </RootStack.Navigator>
  );
}

export default RootNavigator;

const styles = StyleSheet.create({
  tabBarItemTextStyle: {
    fontFamily: 'Pretendard-Regular',
    fontSize: 12,
    lineHeight: 18,
  },
  visibleTabBar: {
    height: 90,
    paddingTop: 7,
  },
  hiddenTabBar: {
    height: 0,
    overflow: 'hidden',
    display: 'none',
  },
});
