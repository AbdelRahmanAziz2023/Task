import { PermissionsAndroid, Platform } from 'react-native';

let BleManagerClass: any = null;
try {
  const { BleManager } = require('react-native-ble-plx');
  BleManagerClass = BleManager;
} catch (e) {
  console.warn('react-native-ble-plx could not be imported in BluetoothService.', e);
}

export interface BluetoothDevice {
  id: string;
  name: string;
}

class BluetoothService {
  private manager: any = null;
  private isScanning = false;

  constructor() {
    this.initManager();
  }

  private initManager() {
    if (BleManagerClass && !this.manager) {
      try {
        this.manager = new BleManagerClass();
      } catch (e) {
        console.warn('Failed to construct BleManager instance:', e);
      }
    }
  }

  public async requestPermissions(): Promise<boolean> {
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
        console.error('Android permissions request error in BluetoothService:', err);
        return false;
      }
    }
    return false;
  }

  public async getAdapterState(): Promise<string> {
    this.initManager();
    if (!this.manager) return 'Unavailable';
    try {
      return await this.manager.state();
    } catch (e) {
      console.warn('Error fetching Bluetooth state in BluetoothService:', e);
      return 'Unknown';
    }
  }

  public startDeviceScan(
    onDeviceDiscovered: (device: BluetoothDevice) => void,
    onError: (error: any) => void
  ): void {
    this.initManager();

    if (!this.manager) {
      onError(new Error('BleManager is not available (native modules unlinked or missing).'));
      return;
    }

    if (this.isScanning) {
      return;
    }

    this.isScanning = true;

    try {
      this.manager.startDeviceScan(
        null,
        null,
        (error: any, device: any) => {
          if (error) {
            this.isScanning = false;
            onError(error);
            return;
          }

          if (device && device.name) {
            onDeviceDiscovered({
              id: device.id,
              name: device.name,
            });
          }
        }
      );
    } catch (err) {
      this.isScanning = false;
      onError(err);
    }
  }

  public stopDeviceScan(): void {
    if (this.manager && this.isScanning) {
      try {
        this.manager.stopDeviceScan();
      } catch (e) {
        console.warn('Error stopping BLE device scan:', e);
      }
      this.isScanning = false;
    }
  }

  public checkIsScanning(): boolean {
    return this.isScanning;
  }

  public destroy(): void {
    this.stopDeviceScan();
    if (this.manager) {
      try {
        this.manager.destroy();
      } catch (e) {
        console.warn('Error destroying BleManager instance:', e);
      }
      this.manager = null;
    }
  }
}

export const bluetoothService = new BluetoothService();
export default bluetoothService;
