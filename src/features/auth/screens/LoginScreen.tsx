import React from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import useAuth from '../../../hooks/useAuth';

export default function LoginScreen() {
  const { loginWithGoogle, loginWithFacebook, isLoading, error } = useAuth();

  return (
    <SafeAreaView className="flex-1 bg-slate-950 justify-center">
      <View className="px-6 flex-col items-center justify-between py-12 h-full max-h-[600px]">
        {/* Header/Logo Section */}
        <View className="items-center mt-8">
          <View className="h-20 w-20 items-center justify-center rounded-3xl bg-blue-600 shadow-lg shadow-blue-500/50 mb-6">
            <Text className="text-4xl">🌐</Text>
          </View>
          <Text className="text-3xl font-black tracking-tight text-white mb-2 text-center">
            PortalContainer
          </Text>
          <Text className="text-sm font-medium text-slate-400 text-center px-6 leading-5">
            Your secure local container for enterprise dashboards and local hardware printers
          </Text>
        </View>

        {/* Error Notification Banner */}
        {error && (
          <View className="w-full bg-rose-500/10 border border-rose-500/20 rounded-xl p-3 mb-2">
            <Text className="text-rose-400 text-xs font-semibold text-center leading-4">
              ⚠️ {error}
            </Text>
          </View>
        )}

        {/* Buttons Section */}
        <View className="w-full gap-4 mt-6">
          <Text className="text-xs font-bold uppercase tracking-widest text-slate-500 text-center mb-2">
            Sign In with Social Account
          </Text>

          {/* Google Sign In */}
          <TouchableOpacity
            onPress={loginWithGoogle}
            disabled={isLoading}
            className={`w-full flex-row items-center justify-center rounded-xl bg-white py-4 px-6 shadow-md active:bg-slate-50 ${
              isLoading ? 'opacity-60' : ''
            }`}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#000000" />
            ) : (
              <View className="flex-row items-center">
                <View className="mr-3 h-5 w-5 items-center justify-center">
                  <Text className="text-base font-bold text-red-500">G</Text>
                </View>
                <Text className="text-base font-bold text-slate-900">
                  Continue with Google
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Facebook Sign In */}
          <TouchableOpacity
            onPress={loginWithFacebook}
            disabled={isLoading}
            className={`w-full flex-row items-center justify-center rounded-xl bg-[#1877F2] py-4 px-6 shadow-md active:bg-[#166FE5] ${
              isLoading ? 'opacity-60' : ''
            }`}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <View className="flex-row items-center">
                <View className="mr-3 h-5 w-5 items-center justify-center">
                  <Text className="text-lg font-black text-white">f</Text>
                </View>
                <Text className="text-base font-bold text-white">
                  Continue with Facebook
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer info */}
        <View className="mt-8">
          <Text className="text-xs text-slate-600 text-center">
            By signing in, you agree to our Terms and Privacy Policy.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
