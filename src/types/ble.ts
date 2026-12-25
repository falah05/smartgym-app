export type BleConnectionState =
  | 'disconnected'
  | 'scanning'
  | 'connecting'
  | 'connected';

export interface BleDeviceInfo {
  id: string; // deviceId (Web Bluetooth) atau device address (Capacitor)
  name: string;
  rssi?: number;
}

export interface LiveWorkoutData {
  reps: number;
  elapsedSeconds: number;
  // Nilai channel sensor mentah terakhir
  rawChannel: number;
  // Kecepatan real-time (m/s)
  instantSpeedMps: number;
  strokeChannel: number;
}

export const emptyLiveData: LiveWorkoutData = {
  reps: 0,
  elapsedSeconds: 0,
  rawChannel: 0,
  instantSpeedMps: 0,
  strokeChannel: 0,
};

// Level Baterai (0-100)
export type BatteryLevel = number | null;


export interface IBleService {
  getState(): BleConnectionState;
  onStateChange(callback: (state: BleConnectionState) => void): void;

  // Cek status implementasi pada environment (per instance, bukan hardcoded satu implementasi)
  isSupported(): boolean;

  // User memilih device yang terscan
  requestDevice(): Promise<BleDeviceInfo | null>;

  connect(device: BleDeviceInfo): Promise<boolean>;
  disconnect(): Promise<void>;

  onLiveData(callback: (data: LiveWorkoutData) => void): void;
  onBatteryChange(callback: (level: BatteryLevel) => void): void;

  // Level dalam satuan beban
  setResistanceLevel(beban: number): Promise<void>;
  // Mode dalam value BLE
  setMode(mode: number): Promise<void>;
  startSession(): Promise<void>;
  stopSession(): Promise<LiveWorkoutData>;
}
