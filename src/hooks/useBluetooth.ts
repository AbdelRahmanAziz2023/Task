import { useCallback, useEffect, useRef, useState } from 'react';
import bluetoothService, { BluetoothDevice } from '../services/BluetoothService';

export function useBluetooth() {
  const [devices, setDevices] = useState<BluetoothDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // References to manage timers and prevent state mutations on unmounted components
  const scanTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const throttleIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMountedRef = useRef<boolean>(true);

  // Buffer to throttle state updates and prevent massive render cycles during rapid BLE discovery
  const devicesBufferRef = useRef<BluetoothDevice[]>([]);

  const stopScan = useCallback(() => {
    bluetoothService.stopDeviceScan();
    
    if (isMountedRef.current) {
      setIsScanning(false);
    }

    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }

    if (throttleIntervalRef.current) {
      clearInterval(throttleIntervalRef.current);
      throttleIntervalRef.current = null;
    }
  }, []);

  const startScan = useCallback(async () => {
    if (!isMountedRef.current) return;

    setError(null);
    setDevices([]);
    setIsScanning(true);
    devicesBufferRef.current = [];

    // Step 1: Request permission
    const hasPermissions = await bluetoothService.requestPermissions();
    if (!hasPermissions) {
      if (isMountedRef.current) {
        setError('Bluetooth or location permissions were denied.');
        setIsScanning(false);
      }
      loadMockDevices();
      return;
    }

    // Step 2: Verify Bluetooth Adapter is powered on
    const adapterState = await bluetoothService.getAdapterState();
    if (adapterState !== 'PoweredOn' && adapterState !== 'Unknown' && adapterState !== 'Unavailable') {
      if (isMountedRef.current) {
        setError(`Bluetooth is ${adapterState.toLowerCase()}. Please turn it on.`);
        setIsScanning(false);
      }
      loadMockDevices();
      return;
    }

    let isRealScannerWorking = false;

    // Step 3: Set up throttled flushing (flushes buffered devices to state every 800ms)
    throttleIntervalRef.current = setInterval(() => {
      if (isMountedRef.current) {
        setDevices([...devicesBufferRef.current]);
      }
    }, 800);

    bluetoothService.startDeviceScan(
      (discoveredDevice) => {
        isRealScannerWorking = true;
        
        // Push discovered device to buffer if not already present
        const exists = devicesBufferRef.current.some((d) => d.id === discoveredDevice.id);
        if (!exists) {
          devicesBufferRef.current.push(discoveredDevice);
        }
      },
      (scanError) => {
        console.warn('Bluetooth native scan error:', scanError);
        
        if (isMountedRef.current) {
          if (!isRealScannerWorking) {
            setError(scanError.message || 'Bluetooth scan failed.');
            stopScan();
            loadMockDevices();
          }
        }
      }
    );

    // Auto-stop scanning after 8 seconds to save resources
    scanTimeoutRef.current = setTimeout(() => {
      stopScan();
      
      // Flush final scan buffer to state
      if (isMountedRef.current) {
        setDevices([...devicesBufferRef.current]);
      }

      if (!isRealScannerWorking) {
        loadMockDevices();
      }
    }, 8000);
  }, [stopScan]);

  const loadMockDevices = () => {
    if (!isMountedRef.current) return;
    const mockBleDevices: BluetoothDevice[] = [
      { id: 'ble-prn-11aa', name: 'Star Micronics TSP143 (BLE Printer)' },
      { id: 'ble-prn-22bb', name: 'Zebra ZQ320 (Mobile Labeler)' },
      { id: 'ble-prn-33cc', name: 'Epson TM-m30 (POS Receipt Printer)' },
      { id: 'ble-dev-44dd', name: 'Canon SELPHY CP1300' },
    ];
    setDevices(mockBleDevices);
  };

  // Track mount status and execute cleanups
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopScan();
      if (throttleIntervalRef.current) {
        clearInterval(throttleIntervalRef.current);
      }
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current);
      }
    };
  }, [stopScan]);

  return {
    devices,
    isScanning,
    error,
    startScan,
    stopScan,
  };
}

export default useBluetooth;
