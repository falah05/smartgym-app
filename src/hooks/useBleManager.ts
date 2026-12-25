import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  IBleService,
  BleConnectionState,
  BleDeviceInfo,
  LiveWorkoutData,
  BatteryLevel,
} from '../types/ble';
import { emptyLiveData } from '../types/ble';
import { WebBluetoothService } from '../services/WebBluetoothService';
import { CapacitorBluetoothService } from '../services/CapacitorBluetoothService';
import { Capacitor } from '@capacitor/core';

function createBleService(): IBleService {
  if (Capacitor.isNativePlatform()) {
    return new CapacitorBluetoothService();
  }
  return new WebBluetoothService();
}

export function useBleManager() {
  const serviceRef = useRef<IBleService>(createBleService());
  const [state, setState] = useState<BleConnectionState>('disconnected');
  const [liveData, setLiveData] = useState<LiveWorkoutData>(emptyLiveData);
  const [battery, setBattery] = useState<BatteryLevel>(null);
  const [connectedDevice, setConnectedDevice] = useState<BleDeviceInfo | null>(
    null
  );

  useEffect(() => {
    const service = serviceRef.current;
    service.onStateChange(setState);
    service.onLiveData(setLiveData);
    service.onBatteryChange(setBattery);
  }, []);

  const scanAndConnect = useCallback(async (): Promise<{
    success: boolean;
    error?: string;
  }> => {
    try {
      const device = await serviceRef.current.requestDevice();
      if (!device) {
        return { success: false, error: 'Tidak ada device dipilih.' };
      }
      const ok = await serviceRef.current.connect(device);
      if (ok) setConnectedDevice(device);
      return ok
        ? { success: true }
        : { success: false, error: 'Gagal terhubung ke device.' };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan.';
      return { success: false, error: message };
    }
  }, []);

  const disconnect = useCallback(async () => {
    await serviceRef.current.disconnect();
    setConnectedDevice(null);
    setLiveData(emptyLiveData);
    setBattery(null);
  }, []);

  const setResistanceLevel = useCallback(async (beban: number) => {
    await serviceRef.current.setResistanceLevel(beban);
  }, []);

  const setMode = useCallback(async (mode: number) => {
    await serviceRef.current.setMode(mode);
  }, []);

  // Memulai perhitungan durasi dan reps saat latihan dimulai
  const beginWorkout = useCallback(async () => {
    await serviceRef.current.startSession();
  }, []);

  // Menghentikan sesi latihan
  const finishWorkout = useCallback(async () => {
    return serviceRef.current.stopSession();
  }, []);

  return {
    state,
    liveData,
    battery,
    connectedDevice,
    isSupported: serviceRef.current.isSupported(),
    scanAndConnect,
    disconnect,
    setResistanceLevel,
    setMode,
    beginWorkout,
    finishWorkout,
  };
}
