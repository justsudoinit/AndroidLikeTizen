import { Stack } from 'expo-router';
import { ScreenOrientation } from 'expo-screen-orientation';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  useEffect(() => {
    // Lock to landscape
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    
    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  return (
    <>
      <StatusBar style="light" backgroundColor="#0D0D0D" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0D0D0D' },
        }}
      >
        <Stack.Screen name="index" options={{ presentation: 'fullScreen' }} />
        <Stack.Screen name="overlay" options={{ presentation: 'fullScreen' }} />
      </Stack>
    </>
  );
}