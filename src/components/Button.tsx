import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  className?: string;
  icon?: React.ReactNode;
}

export default function Button({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  className = '',
  icon,
}: ButtonProps) {
  const getVariantStyles = () => {
    if (disabled) return 'bg-slate-700 opacity-50';
    switch (variant) {
      case 'primary':
        return 'bg-blue-600 active:bg-blue-700';
      case 'secondary':
        return 'bg-slate-800 active:bg-slate-700 border border-slate-700';
      case 'danger':
        return 'bg-rose-600 active:bg-rose-700';
      case 'success':
        return 'bg-emerald-600 active:bg-emerald-700';
      default:
        return 'bg-blue-600';
    }
  };

  const getTextColor = () => {
    if (disabled) return 'text-slate-400';
    switch (variant) {
      case 'secondary':
        return 'text-slate-200';
      default:
        return 'text-white';
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={`w-full flex-row items-center justify-center rounded-xl py-3.5 px-4 shadow-md ${getVariantStyles()} ${className}`}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#ffffff" />
      ) : (
        <View className="flex-row items-center justify-center">
          {icon && <View className="mr-2">{icon}</View>}
          <Text className={`text-base font-semibold text-center ${getTextColor()}`}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
