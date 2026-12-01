import React from 'react';
import { useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ScheduleScreen } from '@/app/ScheduleScreen';
import { LessonEditorScreen } from '@/app/LessonEditorScreen';
import { WidgetSettingsScreen } from '@/app/WidgetSettingsScreen';
import { RootStackParamList } from '@/app/navigation';
import { navTheme } from '@/theme/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const dark = useColorScheme() === 'dark';
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme(dark)}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Stack.Navigator
          screenOptions={{
            headerTransparent: true,
            headerTintColor: dark ? '#F8FAFC' : '#0F172A',
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: 'transparent' },
          }}
        >
          <Stack.Screen name="Schedule" component={ScheduleScreen} options={{ title: '' }} />
          <Stack.Screen name="LessonEditor" component={LessonEditorScreen} options={{ title: 'Урок' }} />
          <Stack.Screen name="WidgetSettings" component={WidgetSettingsScreen} options={{ title: 'Виджеты' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
