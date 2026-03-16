import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen 
          name="organization/index" 
          options={{ 
            title: 'Организация',
            headerShown: true,
            presentation: 'modal'
          }} 
        />
        <Stack.Screen 
          name="organization/[id]" 
          options={{ 
            title: 'Организация',
            headerShown: true,
            presentation: 'modal',
          }} 
        />
        <Stack.Screen 
          name="organization/edit/[id]" 
          options={{ 
            title: 'Редактировать организацию',
            headerShown: true,
            presentation: 'modal'
          }} 
        />
        <Stack.Screen 
          name="transaction/index" 
          options={{ 
            title: 'Операция',
            headerShown: true,
            presentation: 'modal'
          }} 
        />
        <Stack.Screen 
          name="transaction/[id]" 
          options={{ 
            title: 'Операция',
            headerShown: true,
            presentation: 'modal'
          }} 
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
