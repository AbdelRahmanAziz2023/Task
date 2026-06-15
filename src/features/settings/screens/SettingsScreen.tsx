import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { useNavigation } from '@react-navigation/native';

import { useAppStore } from '../../../store/useAppStore';
import { useAuthStore } from '../../auth/store/useAuthStore';
import useDeviceScanner from '../hooks/useDeviceScanner';
import useBluetooth from '../../../hooks/useBluetooth';
import { NavigationProp } from '../../../navigation/types';

import Input from '../../../components/Input';
import Button from '../../../components/Button';
import Dropdown from '../../../components/Dropdown';
import DeviceDropdown from '../../../components/DeviceDropdown';

interface FormValues {
  url: string;
}

export default function SettingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { configuredUrl, setConfiguredUrl } = useAppStore();
  const { user, logout } = useAuthStore();
  
  const { devices, isScanning, errorMsg, startScan } = useDeviceScanner();
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  const {
    devices: btDevices,
    isScanning: isBtScanning,
    error: btError,
    startScan: startBtScan,
  } = useBluetooth();
  const [selectedBtDevice, setSelectedBtDevice] = useState<string | null>(null);

  // Initialize React Hook Form with stored URL
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      url: configuredUrl,
    },
  });

  // Sync state if it changes outside (e.g. on load)
  useEffect(() => {
    setValue('url', configuredUrl);
  }, [configuredUrl, setValue]);

  const onSaveUrl = async (data: FormValues) => {
    Keyboard.dismiss();
    const formattedUrl = data.url.trim();
    await setConfiguredUrl(formattedUrl);
    Alert.alert('Settings Saved', 'Website URL has been successfully saved to local storage.', [
      { text: 'OK' },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/i;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView className="flex-1 bg-slate-950">
        <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 40 }}>
          
          {/* User Profile Header */}
          <View className="flex-row items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-4 mt-6 mb-6">
            <View className="flex-row items-center flex-1">
              <View className="h-12 w-12 items-center justify-center rounded-full bg-blue-600/20 border border-blue-500/30">
                <Text className="text-xl">
                  {user?.provider === 'google' ? '👤' : '👥'}
                </Text>
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-slate-100 font-bold text-base" numberOfLines={1}>
                  {user?.name || 'Authorized User'}
                </Text>
                <Text className="text-slate-400 text-xs uppercase font-medium tracking-wide">
                  Signed in via {user?.provider}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleLogout}
              className="bg-rose-500/10 border border-rose-500/20 px-3.5 py-2 rounded-xl active:bg-rose-500/20"
            >
              <Text className="text-rose-400 font-bold text-xs">Sign Out</Text>
            </TouchableOpacity>
          </View>

          {/* Section 1: WebView Configuration */}
          <View className="mb-6 bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <Text className="text-slate-200 font-bold text-lg mb-4 flex-row items-center">
              ⚙️ WebView Configuration
            </Text>

            <Controller
              control={control}
              name="url"
              rules={{
                required: 'Website URL is required',
                pattern: {
                  value: urlRegex,
                  message: 'Please enter a valid website URL',
                },
                validate: (value) => {
                  if (!value.startsWith('http://') && !value.startsWith('https://')) {
                    return 'URL must start with http:// or https://';
                  }
                  return true;
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Target Website URL"
                  placeholder="https://example.com"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={errors.url?.message}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              )}
            />

            <Button
              title="Save URL Config"
              onPress={handleSubmit(onSaveUrl)}
              variant="primary"
              className="mt-2"
              disabled={!isDirty}
            />

            {configuredUrl ? (
              <Button
                title="Launch WebView Container"
                onPress={() => navigation.navigate('WebView')}
                variant="success"
                className="mt-3"
              />
            ) : (
              <View className="mt-3 bg-slate-950 border border-dashed border-slate-800 rounded-xl p-3">
                <Text className="text-center text-xs text-slate-500 font-medium">
                  Please configure and save a URL to launch the WebView.
                </Text>
              </View>
            )}
          </View>

          {/* Section 2: Bluetooth Device Discovery (react-native-ble-plx) */}
          <View className="mb-6 bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-slate-200 font-bold text-lg">
                ⚡ Bluetooth Discovery
              </Text>
              {isBtScanning && <ActivityIndicator size="small" color="#3b82f6" />}
            </View>

            <Text className="text-slate-400 text-xs mb-4 leading-4">
              Scan for nearby Bluetooth Low Energy (BLE) peripherals in your workspace using react-native-ble-plx.
            </Text>

            <DeviceDropdown
              label="Selected Bluetooth Device"
              devices={btDevices}
              selectedValue={selectedBtDevice}
              onValueChange={setSelectedBtDevice}
              placeholder={isBtScanning ? 'Scanning BLE devices...' : 'Select a device'}
              isScanning={isBtScanning}
              onScanPress={startBtScan}
              error={btError}
            />
          </View>

          {/* Section 3: Local Device Discovery */}
          <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-slate-200 font-bold text-lg">
                📡 Nearby Network Devices
              </Text>
              {isScanning && <ActivityIndicator size="small" color="#3b82f6" />}
            </View>

            <Text className="text-slate-400 text-xs mb-4 leading-4">
              Discover and select nearby WiFi smart printers (Bonjour/mDNS) and Bluetooth (BLE) peripherals in your current workspace.
            </Text>

            <Dropdown
              label="Selected Print Device"
              items={devices}
              selectedValue={selectedDevice}
              onValueChange={setSelectedDevice}
              placeholder={isScanning ? 'Scanning for peripherals...' : 'Select a nearby device'}
              disabled={isScanning}
            />

            <Button
              title={isScanning ? 'Scanning Peripherals...' : 'Scan Nearby Devices'}
              onPress={startScan}
              variant="secondary"
              loading={isScanning}
              className="mt-2"
            />

            {errorMsg && (
              <Text className="mt-2 text-center text-xs text-rose-500 font-bold">
                {errorMsg}
              </Text>
            )}
          </View>

        </ScrollView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}
