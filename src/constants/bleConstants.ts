// Konfigurasi BLE Device
export const BLE_CONFIG = {
  deviceNamePrefix: 'Realtek',

  serviceUuid: '54430001-0354-432d-4a53-2d5031fbffff',
  writeCharacteristicUuid: '0000ffe1-0000-1000-8000-00805f9b34fb',
  notifyCharacteristicUuid: '0000ffe2-0000-1000-8000-00805f9b34fb',
} as const;


export const TELEMETRY_BATTERY_BYTE_INDEX = 9;

export const BATTERY_CONFIG = {
  serviceUuid: '0000180f-0000-1000-8000-00805f9b34fb',
  levelCharacteristicUuid: '00002a19-0000-1000-8000-00805f9b34fb',
} as const;

// Refresh Baterai Device Secara Berkala
export const BATTERY_REFRESH_INTERVAL_MS = 30000;

// Format Komunikasi Data
export const BLE_OPCODES = {
  // Handshake Awal
  INIT: 0x0c,
  // Request Status Device
  DEVICE_INFO: 0x23,
  // Start Session
  START_SESSION: 0x0a,
  // Set Resistance atau Beban
  SET_RESISTANCE: 0x02,
  // Set Mode Latihan
  SET_MODE: 0x06,
} as const;

// Formulasi Rentang Beban
export const BEBAN_MIN = 3;
export const BEBAN_MAX = 30;

// Konversi Beban
export function bebanToRawValue(beban: number): number {
  return Math.min(BEBAN_MAX, Math.max(BEBAN_MIN, Math.round(beban)));
}