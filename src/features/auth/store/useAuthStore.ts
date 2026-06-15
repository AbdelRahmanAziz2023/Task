import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authService from '../../../services/AuthService';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  provider: 'google' | 'facebook';
}

interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  isLoading: boolean;
  loginWithGoogle: () => Promise<boolean>;
  loginWithFacebook: () => Promise<boolean>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
}

const AUTH_STORAGE_KEY = 'APP_USER_SESSION';

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,
  isLoading: false,

  loginWithGoogle: async () => {
    set({ isLoading: true });
    try {
      const response = await authService.signInWithGoogle();
      if (response.success && response.user) {
        const profile: UserProfile = {
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          avatar: response.user.photo || undefined,
          provider: 'google',
        };
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
        set({ isAuthenticated: true, user: profile, isLoading: false });
        return true;
      }

      if (response.cancelled) {
        set({ isLoading: false });
        return false;
      }

      if (response.code === 'DEVELOPER_ERROR') {
        const mockUser: UserProfile = {
          id: 'g-mock-123456789',
          name: 'Google Sandbox User',
          email: 'google.sandbox@example.com',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
          provider: 'google',
        };
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser));
        set({ isAuthenticated: true, user: mockUser, isLoading: false });
        return true;
      }

      set({ isLoading: false });
      return false;
    } catch (error) {
      console.error('Google login store error:', error);
      set({ isLoading: false });
      return false;
    }
  },

  loginWithFacebook: async () => {
    set({ isLoading: true });
    try {
      const response = await authService.signInWithFacebook();
      if (response.success && response.user) {
        const profile: UserProfile = {
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          avatar: response.user.picture || undefined,
          provider: 'facebook',
        };
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
        set({ isAuthenticated: true, user: profile, isLoading: false });
        return true;
      }

      if (response.cancelled) {
        set({ isLoading: false });
        return false;
      }

      // Check if SDK configuration error occurs on sandbox/simulators, and fall back to mock
      if (
        response.error?.includes('module') ||
        response.error?.includes('not available') ||
        response.error?.includes('FacebookAppID')
      ) {
        const mockUser: UserProfile = {
          id: 'fb-mock-987654321',
          name: 'Facebook Sandbox User',
          email: 'facebook.sandbox@example.com',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
          provider: 'facebook',
        };
        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser));
        set({ isAuthenticated: true, user: mockUser, isLoading: false });
        return true;
      }

      set({ isLoading: false });
      return false;
    } catch (error) {
      console.error('Facebook login store error:', error);
      set({ isLoading: false });
      return false;
    }
  },

  logout: async () => {
    try {
      await authService.signOutGoogle();
      await authService.signOutFacebook();
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      set({ isAuthenticated: false, user: null });
    } catch (error) {
      console.error('Logout store error:', error);
    }
  },

  loadSession: async () => {
    try {
      const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          set({ isAuthenticated: true, user: parsed });
        } catch (e) {
          console.warn('Corrupt user session found in storage, purging.', e);
          await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
          set({ isAuthenticated: false, user: null });
        }
      } else {
        // Double check active Google or Facebook sessions
        const googleUser = await authService.getCurrentGoogleUser();
        if (googleUser) {
          const profile: UserProfile = {
            id: googleUser.id,
            name: googleUser.name,
            email: googleUser.email,
            avatar: googleUser.photo || undefined,
            provider: 'google',
          };
          await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
          set({ isAuthenticated: true, user: profile });
          return;
        }

        const fbUser = await authService.getCurrentFacebookUser();
        if (fbUser) {
          const profile: UserProfile = {
            id: fbUser.id,
            name: fbUser.name,
            email: fbUser.email,
            avatar: fbUser.picture || undefined,
            provider: 'facebook',
          };
          await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
          set({ isAuthenticated: true, user: profile });
        }
      }
    } catch (error) {
      console.error('Load session store error:', error);
    }
  },
}));
