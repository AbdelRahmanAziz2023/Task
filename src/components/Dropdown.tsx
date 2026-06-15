import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

export interface DropdownItem {
  label: string;
  value: string;
  type?: 'wifi' | 'bluetooth';
  address?: string; // MAC or IP
}

interface DropdownProps {
  label?: string;
  items: DropdownItem[];
  selectedValue: string | null;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function Dropdown({
  label,
  items,
  selectedValue,
  onValueChange,
  placeholder = 'Select a device',
  disabled = false,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedItem = items.find((item) => item.value === selectedValue);

  const handleSelect = (value: string) => {
    onValueChange(value);
    setIsOpen(false);
  };

  const renderItemIcon = (type?: 'wifi' | 'bluetooth') => {
    if (type === 'bluetooth') {
      return (
        <View className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-blue-500/10">
          <Text className="text-xs font-bold text-blue-400">⚡</Text>
        </View>
      );
    }
    if (type === 'wifi') {
      return (
        <View className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-emerald-500/10">
          <Text className="text-xs font-bold text-emerald-400">📶</Text>
        </View>
      );
    }
    return (
      <View className="mr-3 h-8 w-8 items-center justify-center rounded-full bg-slate-700/10">
        <Text className="text-xs font-bold text-slate-400">⚙️</Text>
      </View>
    );
  };

  return (
    <View className="w-full mb-4">
      {label && (
        <Text className="mb-1.5 text-sm font-medium text-slate-300">
          {label}
        </Text>
      )}

      <TouchableOpacity
        onPress={() => !disabled && setIsOpen(true)}
        disabled={disabled}
        className={`w-full flex-row items-center justify-between rounded-xl border bg-slate-900 px-4 py-3.5 ${
          disabled ? 'border-slate-800 opacity-60' : 'border-slate-800 active:border-blue-500'
        }`}
        activeOpacity={0.7}
      >
        <View className="flex-row items-center flex-1">
          {selectedItem && renderItemIcon(selectedItem.type)}
          <Text
            className={`text-base flex-1 ${
              selectedItem ? 'text-slate-100' : 'text-slate-500'
            }`}
            numberOfLines={1}
          >
            {selectedItem ? selectedItem.label : placeholder}
          </Text>
        </View>
        <Text className="text-slate-400 font-bold ml-2">▼</Text>
      </TouchableOpacity>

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
                    Select Discovered Device
                  </Text>
                  <TouchableOpacity onPress={() => setIsOpen(false)}>
                    <Text className="text-sm font-semibold text-blue-400 px-2 py-1">
                      Close
                    </Text>
                  </TouchableOpacity>
                </View>

                {items.length === 0 ? (
                  <View className="py-8 items-center justify-center">
                    <Text className="text-slate-500 text-sm font-medium text-center">
                      No devices discovered yet. Please start a scan.
                    </Text>
                  </View>
                ) : (
                  <FlatList
                    data={items}
                    keyExtractor={(item) => item.value}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        onPress={() => handleSelect(item.value)}
                        className={`flex-row items-center rounded-xl p-3 my-1 border ${
                          selectedValue === item.value
                            ? 'bg-blue-600/10 border-blue-500/30'
                            : 'bg-slate-900/40 border-transparent active:bg-slate-900'
                        }`}
                      >
                        {renderItemIcon(item.type)}
                        <View className="flex-1">
                          <Text className="text-base font-semibold text-slate-200">
                            {item.label}
                          </Text>
                          {item.address && (
                            <Text className="text-xs text-slate-500">
                              {item.address}
                            </Text>
                          )}
                        </View>
                        {selectedValue === item.value && (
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
