import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  ActivityIndicator,
} from 'react-native';
import { BluetoothDevice } from '../services/BluetoothService';

interface DeviceDropdownProps {
  label?: string;
  devices: BluetoothDevice[];
  selectedValue: string | null;
  onValueChange: (value: string) => void;
  placeholder?: string;
  isScanning?: boolean;
  onScanPress?: () => void;
  error?: string | null;
}

export default function DeviceDropdown({
  label,
  devices,
  selectedValue,
  onValueChange,
  placeholder = 'Select a Bluetooth device',
  isScanning = false,
  onScanPress,
  error,
}: DeviceDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedItem = devices.find((device) => device.id === selectedValue);

  const handleSelect = (id: string) => {
    onValueChange(id);
    setIsOpen(false);
  };

  return (
    <View className="w-full mb-4">
      {label && (
        <Text className="mb-1.5 text-sm font-medium text-slate-300">
          {label}
        </Text>
      )}

      <View className="flex-row gap-2">
        {/* Dropdown Selector */}
        <TouchableOpacity
          onPress={() => setIsOpen(true)}
          className="flex-1 flex-row items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3.5 active:border-blue-500"
          activeOpacity={0.7}
        >
          <View className="flex-row items-center flex-1">
            {/* Bluetooth icon wrapper */}
            <View className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-blue-500/10">
              <Text className="text-xs font-bold text-blue-400">⚡</Text>
            </View>
            <Text
              className={`text-base flex-1 ${
                selectedItem ? 'text-slate-100' : 'text-slate-500'
              }`}
              numberOfLines={1}
            >
              {selectedItem ? selectedItem.name : placeholder}
            </Text>
          </View>
          <Text className="text-slate-400 font-bold ml-2">▼</Text>
        </TouchableOpacity>

        {/* Scan Trigger Button next to it */}
        {onScanPress && (
          <TouchableOpacity
            onPress={onScanPress}
            disabled={isScanning}
            className={`items-center justify-center rounded-xl bg-slate-800 border border-slate-700 px-4 py-3.5 active:bg-slate-700 ${
              isScanning ? 'opacity-60' : ''
            }`}
          >
            {isScanning ? (
              <ActivityIndicator size="small" color="#3b82f6" />
            ) : (
              <Text className="text-sm font-bold text-slate-200">Scan</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <Text className="mt-2 text-xs font-semibold text-rose-500">
          {error}
        </Text>
      )}

      {/* Dropdown Options Modal */}
      <Modal
        visible={isOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
          <View className="flex-1 justify-center bg-black/60 px-6">
            <TouchableWithoutFeedback>
              <View className="max-h-[60%] w-full rounded-2xl border border-slate-800 bg-slate-950 p-4 shadow-2xl">
                <View className="flex-row items-center justify-between border-b border-slate-900 pb-3 mb-2">
                  <Text className="text-lg font-bold text-slate-200">
                    Bluetooth Peripherals
                  </Text>
                  <TouchableOpacity onPress={() => setIsOpen(false)}>
                    <Text className="text-sm font-semibold text-blue-400 px-2 py-1">
                      Close
                    </Text>
                  </TouchableOpacity>
                </View>

                {devices.length === 0 ? (
                  <View className="py-8 items-center justify-center">
                    {isScanning ? (
                      <View className="items-center">
                        <ActivityIndicator size="small" color="#3b82f6" className="mb-2" />
                        <Text className="text-slate-400 text-sm font-medium">
                          Scanning for nearby devices...
                        </Text>
                      </View>
                    ) : (
                      <Text className="text-slate-500 text-sm font-medium text-center">
                        No bluetooth devices found. Press Scan to start searching.
                      </Text>
                    )}
                  </View>
                ) : (
                  <FlatList
                    data={devices}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        onPress={() => handleSelect(item.id)}
                        className={`flex-row items-center rounded-xl p-3 my-1 border ${
                          selectedValue === item.id
                            ? 'bg-blue-600/10 border-blue-500/30'
                            : 'bg-slate-900/40 border-transparent active:bg-slate-900'
                        }`}
                      >
                        <View className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-blue-500/10">
                          <Text className="text-xs font-bold text-blue-400">⚡</Text>
                        </View>
                        <View className="flex-1">
                          <Text className="text-base font-semibold text-slate-200">
                            {item.name}
                          </Text>
                          <Text className="text-xs text-slate-500">
                            {item.id}
                          </Text>
                        </View>
                        {selectedValue === item.id && (
                          <Text className="text-blue-400 font-bold ml-2">✓</Text>
                        )}
                      </TouchableOpacity>
                    )}
                  />
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}
