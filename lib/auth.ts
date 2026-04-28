import AsyncStorage from "@react-native-async-storage/async-storage";

import type { FakeUserProfile } from "@/lib/api";

const AUTH_USER_KEY = "lottery.auth.user";

export async function getStoredUser(): Promise<FakeUserProfile | null> {
  const raw = await AsyncStorage.getItem(AUTH_USER_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as FakeUserProfile;
  } catch {
    await AsyncStorage.removeItem(AUTH_USER_KEY);
    return null;
  }
}

export async function storeUser(user: FakeUserProfile): Promise<void> {
  await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

export async function clearStoredUser(): Promise<void> {
  await AsyncStorage.removeItem(AUTH_USER_KEY);
}
