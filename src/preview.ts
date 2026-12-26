import type { AggregateMetrics, WorkoutSession } from './types/workout';
import { buildSessionLabel } from './types/workout';

/** true = tampilkan data contoh untuk cek UI. Ubah ke false sebelum dipakai sungguhan. */
export const PREVIEW_UI = true;

export const previewMetrics: AggregateMetrics = {
  totalReps: 48,
  caloriesBurned: 12.6,
  speedMps: 1.4,
  totalWeightKg: 720,
  totalLengthM: 36.5,
  elapsedSeconds: 754,
  totalBebanAktif: 30,
};

function makeSession(daysAgo: number, reps: number, beban: number): WorkoutSession {
  const today = new Date();
  const day = Math.max(1, today.getDate() - daysAgo);
  const start = new Date(today.getFullYear(), today.getMonth(), day, 7, 30);
  const repTimestampsMs = Array.from({ length: reps }, (_, i) => (i + 1) * 4000 + (i % 3) * 700);
  const end = new Date(start.getTime() + reps * 4000 + 10000);

  return {
    id: `preview-${daysAgo}`,
    userId: 'preview',
    startTime: start.toISOString(),
    endTime: end.toISOString(),
    totalReps: reps,
    caloriesBurned: reps * beban * 0.0102,
    totalWeightKg: reps * beban,
    totalLengthM: reps * 0.75,
    exerciseMode: 'Hip',
    autoFinished: false,
    deviceSummary: 'Data contoh',
    userName: 'Contoh',
    userAge: 21,
    label: buildSessionLabel('Contoh', start),
    bebanSetting: beban,
    repTimestampsMs,
  };
}

export const previewSessions: WorkoutSession[] = [
  makeSession(0, 48, 15),
  makeSession(2, 60, 12),
  makeSession(5, 36, 18),
  makeSession(9, 52, 10),
];