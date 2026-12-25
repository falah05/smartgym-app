import { Icon } from './Icon';

interface TargetControlProps {
  targetReps: number;
  onTargetRepsChange: (value: number) => void;
  targetMinutes: number;
  onTargetMinutesChange: (value: number) => void;
  disabled: boolean;
}

function stripLeadingZeros(raw: string): string {
  return raw.replace(/^0+(?=\d)/, '');
}

export function TargetControl({
  targetReps,
  onTargetRepsChange,
  targetMinutes,
  onTargetMinutesChange,
  disabled,
}: TargetControlProps) {
  return (
    <div className="target-control">
      <div className="target-control__header">
        <Icon name="bullseye" /> Target Otomatis
      </div>
      <p className="target-control__hint">
        Isi salah satu atau keduanya — latihan otomatis selesai begitu target
        tercapai. Isi 0 untuk mematikan.
      </p>
      <div className="target-control__fields">
        <label className="target-control__field">
          <span>
            <Icon name="arrow-repeat" /> Target Repetisi
          </span>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={targetReps}
            disabled={disabled}
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/[^0-9]/g, '');
              const cleaned = stripLeadingZeros(digitsOnly);
              onTargetRepsChange(cleaned === '' ? 0 : Number(cleaned));
            }}
            placeholder="0 = tanpa batas"
          />
        </label>
        <label className="target-control__field">
          <span>
            <Icon name="stopwatch" /> Target Waktu (menit)
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={targetMinutes}
            disabled={disabled}
            onChange={(e) => {
              let raw = e.target.value.replace(/[^0-9.]/g, '');
              // Cegah lebih dari 1 titik desimal (kalau user paste teks aneh)
              const parts = raw.split('.');
              if (parts.length > 2) raw = parts[0] + '.' + parts.slice(1).join('');
              const cleaned = stripLeadingZeros(raw);
              onTargetMinutesChange(
                cleaned === '' || cleaned === '.' ? 0 : Number(cleaned)
              );
            }}
            placeholder="0 = tanpa batas"
          />
        </label>
      </div>
    </div>
  );
}