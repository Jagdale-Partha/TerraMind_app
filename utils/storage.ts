import AsyncStorage from '@react-native-async-storage/async-storage';
import { Corner } from './leafletHtml';

const KEYS = {
  ONBOARDING_COMPLETE: 'terramind_onboarding_complete',
  FARM_CORNERS: 'terramind_farm_corners',
  FARM_AREA: 'terramind_farm_area',
  USER_NAME: 'terramind_user_name',
  USER_MODE: 'terramind_user_mode', // 'google' | 'guest'
};

export async function isOnboardingComplete(): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
    return val === 'true';
  } catch {
    return false;
  }
}

export async function setOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, 'true');
}

export async function getFarmCorners(): Promise<Corner[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.FARM_CORNERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function getFarmArea(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.FARM_AREA);
    return raw ? parseFloat(raw) : 0;
  } catch {
    return 0;
  }
}

export async function saveFarmData(corners: Corner[], area: number): Promise<void> {
  await AsyncStorage.setItem(KEYS.FARM_CORNERS, JSON.stringify(corners));
  await AsyncStorage.setItem(KEYS.FARM_AREA, String(area));
}

export async function saveUserMode(mode: 'google' | 'guest', name?: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_MODE, mode);
  if (name) await AsyncStorage.setItem(KEYS.USER_NAME, name);
}

export async function getUserName(): Promise<string> {
  try {
    const name = await AsyncStorage.getItem(KEYS.USER_NAME);
    return name ?? 'Farmer';
  } catch {
    return 'Farmer';
  }
}

export async function resetOnboarding(): Promise<void> {
  await AsyncStorage.multiRemove([
    KEYS.ONBOARDING_COMPLETE,
    KEYS.FARM_CORNERS,
    KEYS.FARM_AREA,
    KEYS.USER_MODE,
    KEYS.USER_NAME,
  ]);
}
