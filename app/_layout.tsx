import { Stack, router, useRootNavigationState } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { isOnboardingComplete } from '../utils/storage';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const [onboarded, setOnboarded] = useState(true); // assume onboarded to avoid flash
  const navState = useRootNavigationState();

  // Load fonts + check onboarding state
  useEffect(() => {
    async function check() {
      const done = await isOnboardingComplete();
      setOnboarded(done);
      setOnboardingChecked(true);
    }
    check();
  }, []);

  // Hide splash once ready
  useEffect(() => {
    if (fontsLoaded && onboardingChecked) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, onboardingChecked]);

  // After nav is ready, redirect to onboarding if needed
  useEffect(() => {
    if (!navState?.key) return; // Navigator not mounted yet
    if (!fontsLoaded || !onboardingChecked) return;
    if (!onboarded) {
      router.replace('/onboarding');
    }
  }, [navState?.key, fontsLoaded, onboardingChecked, onboarded]);

  if (!fontsLoaded || !onboardingChecked) return null;

  return (
    <>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="dark" />
    </>
  );
}
