import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  configuredUrl: string;
  isUrlLoaded: boolean;
  setConfiguredUrl: (url: string) => Promise<void>;
  loadConfiguredUrl: () => Promise<void>;
}

const STORAGE_KEY = 'APP_CONFIGURED_URL';

export const useAppStore = create<AppState>((set) => ({
  configuredUrl: '',
  isUrlLoaded: false,
  setConfiguredUrl: async (url: string) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, url);
      set({ configuredUrl: url });
    } catch (error) {
      console.error('Error saving URL to AsyncStorage:', error);
    }
  },
  loadConfiguredUrl: async () => {
    try {
      const url = await AsyncStorage.getItem(STORAGE_KEY);
      set({ configuredUrl: url || '', isUrlLoaded: true });
    } catch (error) {
      console.error('Error loading URL from AsyncStorage:', error);
      set({ isUrlLoaded: true });
    }
  },
}));
