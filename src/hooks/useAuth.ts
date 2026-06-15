import { useState, useCallback } from 'react';
import authService, { GoogleSignInResponse, FacebookSignInResponse } from '../services/AuthService';
import { useAuthStore, UserProfile } from '../features/auth/store/useAuthStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_STORAGE_KEY = 'APP_USER_SESSION';

export function useAuth() {
  const { isAuthenticated, user, isLoading, logout: storeLogout } = useAuthStore();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  const loginWithGoogle = useCallback(async (): Promise<boolean> => {
    setErrorMsg(null);
    setIsAuthLoading(true);

    try {
      const response: GoogleSignInResponse = await authService.signInWithGoogle();

      if (response.success && response.user) {
        const profile: UserProfile = {
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          avatar: response.user.photo || undefined,
          provider: 'google',
        };

        useAuthStore.setState({
          isAuthenticated: true,
          user: profile,
          isLoading: false,
        });

        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
        setIsAuthLoading(false);
        return true;
      }

      if (response.cancelled) {
        setErrorMsg('Google Sign-In was cancelled.');
        setIsAuthLoading(false);
        return false;
      }

      console.warn('Google Sign-In Failed:', response.error || 'Unknown error');

      if (response.code === 'DEVELOPER_ERROR') {
        setErrorMsg('Google Sign-In configuration mismatch (Developer Error). Loading demo session...');
        await triggerDemoFallback('google');
        setIsAuthLoading(false);
        return true;
      }

      setErrorMsg(response.error || 'Google Sign-In error.');
      setIsAuthLoading(false);
      return false;
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during Google sign-in.');
      setIsAuthLoading(false);
      return false;
    }
  }, []);

  const loginWithFacebook = useCallback(async (): Promise<boolean> => {
    setErrorMsg(null);
    setIsAuthLoading(true);

    try {
      const response: FacebookSignInResponse = await authService.signInWithFacebook();

      if (response.success && response.user) {
        // SUCCESS: Save user information to Zustand and AsyncStorage
        const profile: UserProfile = {
          id: response.user.id,
          name: response.user.name,
          email: response.user.email,
          avatar: response.user.picture || undefined,
          provider: 'facebook',
        };

        useAuthStore.setState({
          isAuthenticated: true,
          user: profile,
          isLoading: false,
        });

        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
        setIsAuthLoading(false);
        return true;
      }

      if (response.cancelled) {
        // CANCEL: Handle cancellation gracefully
        setErrorMsg('Facebook Login was cancelled.');
        setIsAuthLoading(false);
        return false;
      }

      // ERROR: Handle SDK errors (e.g. SDK not configured)
      console.warn('Facebook Login Failed:', response.error || 'Unknown error');

      // Check if SDK configuration error occurs on sandbox/simulators, and fall back to mock
      if (
        response.error?.includes('module') ||
        response.error?.includes('not available') ||
        response.error?.includes('FacebookAppID')
      ) {
        setErrorMsg('Facebook SDK is not configured in this build. Loading demo session...');
        await triggerDemoFallback('facebook');
        setIsAuthLoading(false);
        return true;
      }

      setErrorMsg(response.error || 'Facebook Login error.');
      setIsAuthLoading(false);
      return false;
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred during Facebook login.');
      setIsAuthLoading(false);
      return false;
    }
  }, []);

  const triggerDemoFallback = async (provider: 'google' | 'facebook') => {
    const mockUser: UserProfile = {
      id: `${provider}-mock-999`,
      name: `${provider === 'google' ? 'Google' : 'Facebook'} Sandbox User`,
      email: `${provider}.sandbox@example.com`,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
      provider: provider,
    };

    useAuthStore.setState({
      isAuthenticated: true,
      user: mockUser,
      isLoading: false,
    });

    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser));
  };

  const logout = useCallback(async () => {
    setIsAuthLoading(true);
    try {
      await authService.signOutGoogle();
      await authService.signOutFacebook();
      await storeLogout();
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      setIsAuthLoading(false);
    }
  }, [storeLogout]);

  return {
    user,
    isAuthenticated,
    isLoading: isLoading || isAuthLoading,
    error: errorMsg,
    loginWithGoogle,
    loginWithFacebook,
    logout,
  };
}

export default useAuth;
