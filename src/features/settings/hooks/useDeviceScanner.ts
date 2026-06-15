import { useCallback, useEffect, useRef, useState } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import { DropdownItem } from '../../../components/Dropdown';

let BleManagerClass: any = null;
try {
  const { BleManager } = require('react-native-ble-plx');
  BleManagerClass = BleManager;
} catch (e) {
  console.warn('react-native-ble-plx could not be loaded in useDeviceScanner fallback.', e);
}

export default function useDeviceScanner() {
  const [devices, setDevices] = useState<DropdownItem[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // References to prevent state updates on unmounted components
  const isMountedRef = useRef<boolean>(true);
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const realScanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const managerInstanceRef = useRef<any>(null);

  const requestPermissions = async (): Promise<boolean> => {
    if (Platform.OS === 'ios') {
      return true;
    }

    if (Platform.OS === 'android') {
      try {
        const apiLevel = Platform.Version as number;

        if (apiLevel >= 31) {
          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          ]);

          return (
            granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] === PermissionsAndroid.RESULTS.GRANTED &&
            granted[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === PermissionsAndroid.RESULTS.GRANTED &&
            granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED
          );
        } else {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
      } catch (err) {
        console.warn('Android permissions request error in useDeviceScanner:', err);
        return false;
      }
    }
    return false;
  };

  const stopScannerInstance = useCallback(() => {
    if (managerInstanceRef.current) {
      try {
        managerInstanceRef.current.stopDeviceScan();
        managerInstanceRef.current.destroy();
      } catch (e) {
        console.warn('Error destroying BleManager inside useDeviceScanner:', e);
      }
      managerInstanceRef.current = null;
    }
    
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }

    if (realScanTimeoutRef.current) {
      clearTimeout(realScanTimeoutRef.current);
      realScanTimeoutRef.current = null;
    }
  }, []);

  const startScan = useCallback(async () => {
    if (!isMountedRef.current) return;

    setIsScanning(true);
    setErrorMsg(null);
    setDevices([]);
    stopScannerInstance();

    const hasPermissions = await requestPermissions();
    if (!hasPermissions) {
      if (isMountedRef.current) {
        setErrorMsg('Required location/bluetooth permissions were denied.');
        setIsScanning(false);
      }
      loadMockDevices();
      return;
    }

    let bleScannerStarted = false;

    if (BleManagerClass) {
      try {
        const manager = new BleManagerClass();
        managerInstanceRef.current = manager;
        const scannedList: DropdownItem[] = [];

        manager.startDeviceScan(
          null,
          null,
          (error: any, device: any) => {
            if (error) {
              console.error('mDNS/BLE scan error in useDeviceScanner:', error);
              return;
            }

            if (device && device.name && isMountedRef.current) {
              const exists = scannedList.some((d) => d.value === device.id);
              if (!exists) {
                const newDevice: DropdownItem = {
                  label: `${device.name} (BLE)`,
                  value: device.id,
                  type: 'bluetooth',
                  address: device.id,
                };
                scannedList.push(newDevice);
                setDevices((prev) => [...prev, newDevice]);
              }
            }
          }
        );

        bleScannerStarted = true;

        // Auto-stop BLE scan after 6 seconds
        realScanTimeoutRef.current = setTimeout(() => {
          stopScannerInstance();
        }, 6000);
      } catch (e) {
        console.warn('Failed to start real BLE scan inside useDeviceScanner:', e);
      }
    }

    // WiFi scanner fallback simulation
    scanTimeoutRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        loadMockDevices(bleScannerStarted);
        setIsScanning(false);
      }
    }, 4000);
  }, [stopScannerInstance]);

  const loadMockDevices = (mergeWithExisting = false) => {
    if (!isMountedRef.current) return;

    const mockWifiDevices: DropdownItem[] = [
      {
        label: 'HP LaserJet Pro 400 (WiFi)',
        value: 'wifi-hp-lj400',
        type: 'wifi',
        address: '192.168.1.145',
      },
      {
        label: 'Epson WorkForce Pro (WiFi)',
        value: 'wifi-epson-wf',
        type: 'wifi',
        address: '192.168.1.189',
      },
      {
        label: 'Canon PIXMA TS-9530 (WiFi)',
        value: 'wifi-canon-pixma',
        type: 'wifi',
        address: '192.168.1.202',
      },
    ];

    const mockBleDevices: DropdownItem[] = [
      {
        label: 'Star Micronics TSP100 (Bluetooth)',
        value: 'ble-star-tsp100',
        type: 'bluetooth',
        address: '00:11:22:33:FF:EE',
      },
      {
        label: 'Zebra ZQ520 Mobile Printer (Bluetooth)',
        value: 'ble-zebra-zq520',
        type: 'bluetooth',
        address: '88:44:A1:C2:55:09',
      },
    ];

    setDevices((prev) => {
      const combined = mergeWithExisting ? [...prev] : [];
      
      mockWifiDevices.forEach((item) => {
        if (!combined.some((c) => c.value === item.value)) {
          combined.push(item);
        }
      });

      if (!mergeWithExisting) {
        mockBleDevices.forEach((item) => {
          if (!combined.some((c) => c.value === item.value)) {
            combined.push(item);
          }
        });
      }

      return combined;
    });
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopScannerInstance();
    };
  }, [stopScannerInstance]);

  return {
    devices,
    isScanning,
    errorMsg,
    startScan,
  };
}
