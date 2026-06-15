import React from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerClassName?: string;
}

export default function Input({
  label,
  error,
  containerClassName = '',
  ...props
}: InputProps) {
  return (
    <View className={`w-full mb-4 ${containerClassName}`}>
      {label && (
        <Text className="mb-1.5 text-sm font-medium text-slate-300">
          {label}
        </Text>
      )}
      <TextInput
        placeholderTextColor="#64748b" // slate-500
        className={`w-full rounded-xl border bg-slate-900 px-4 py-3 text-base text-slate-100 placeholder:text-slate-500 ${
          error ? 'border-rose-500 focus:border-rose-500' : 'border-slate-800 focus:border-blue-500'
        }`}
        {...props}
      />
      {error && (
        <Text className="mt-1 text-xs font-semibold text-rose-500">
          {error}
        </Text>
      )}
    </View>
  );
}
