/**
 * ============================================================
 * KONSTANTA ESTIMASI METRIK LATIHAN
 * ============================================================
 * Device belum terbukti mengirim kalori/kecepatan/panjang tarikan
 * secara langsung (belum ketemu di log manapun). Nilai-nilai di bawah
 * ini dipakai untuk MENGESTIMASI metrik tersebut dari jumlah repetisi
 * yang terdeteksi + level beban yang di-set user, berdasarkan rumus
 * fisika sederhana (kerja mekanik). SEMUA konstanta ini bisa & PERLU
 * dikalibrasi ulang setelah ada data lapangan (misal: bandingkan
 * dengan jam tangan fitness / perhitungan manual saat uji coba alat).
 */

// Formulasi Dasar Panjang Tarikan
export const STROKE_LENGTH_METERS = 1.0;
export const METERS_PER_CHANNEL = 0.00614;

export function channelDeltaToMeter(channel: number){
  return Math.abs(channel) * METERS_PER_CHANNEL;
}

// Perhitungan Total Panjang Tarikan
let totalStrokeDistance = 0;

export function addStrokeDistance(channel: number){
  totalStrokeDistance += channelDeltaToMeter(channel);
}

export function getTotalStrokeDistance(){
  return totalStrokeDistance;
}

export function resetStrokeDistance(){
  totalStrokeDistance = 0;
}

// Nilai Konstan Gravitasi Bumi
export const GRAVITY = 9.8;

// Nilai Efisiensi Mekanik Otot Manusia
export const MUSCLE_EFFICIENCY = 0.23;

// Nilai Joule per Kilo Kalori
export const JOULES_PER_KCAL = 4184;

// Formulasi Perhitungan Kalori (kkal)
export function estimateCalories(accumulatedWorkKg: number): number {
  const workJoules = accumulatedWorkKg * GRAVITY * STROKE_LENGTH_METERS;
  return workJoules / (JOULES_PER_KCAL * MUSCLE_EFFICIENCY);
}

// Formulasi Kecepatan secara Real-Time
export const CHANNEL_SWING_PER_REP = 200;
export const METERS_PER_CHANNEL_UNIT = STROKE_LENGTH_METERS / CHANNEL_SWING_PER_REP;

// Smoothing Animasi Kecepatan
export const SPEED_SMOOTHING = 0.15;

// Durasi Maksimal Update Kecepatan (Jika tidak ada diset ke 0)
export const SPEED_IDLE_TIMEOUT_MS = 1200;

export const SPEED_DEADBAND_CHANNEL_UNITS = 15;

// Batas Maksimum Jarum pada UI Speedometer
export const SPEED_GAUGE_MAX_MPS = 3;

export const MAX_PLAUSIBLE_CHANNEL_JUMP = 130;
