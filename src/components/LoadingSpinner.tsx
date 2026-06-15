import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

interface LoadingSpinnerProps {
  message?: string;
}

export default function LoadingSpinner({ message }: LoadingSpinnerProps) {
  return (
    <View className="flex-1 items-center justify-center bg-slate-950 p-6">
      <ActivityIndicator size="large" color="#3b82f6" />
      {message && (
        <Text className="mt-4 text-center text-sm font-medium text-slate-400">
          {message}
        </Text>
      )}
    </View>
  );
}
