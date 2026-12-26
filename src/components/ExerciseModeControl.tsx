import type { ExerciseMode } from "../types/workout";
import type { ReactElement } from "react";
import { EXERCISE_MODES } from "../types/workout";
import { Icon } from "./Icon";

interface ExerciseModeControlProps {
  mode: ExerciseMode;
  onModeChange: (mode: ExerciseMode) => void;
  disabled: boolean;
}

function StandardModeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="17" x2="20" y2="17" />
    </svg>
  );
}

function EccentricModeIcon() {
  return <Icon name="arrow-up-right" className="mode-icon-svg" />;
}

function ConcentricModeIcon() {
  return <Icon name="arrow-down-left" className="mode-icon-svg" />;
}

const MODE_ICON: Record<ExerciseMode, () => ReactElement> = {
  Hip: StandardModeIcon,
  Leg: EccentricModeIcon,
  Arm: ConcentricModeIcon,
};

const MODE_LABEL: Record<ExerciseMode, string> = {
  Hip: 'Standar Mode',
  Leg: 'Eccentric Mode',
  Arm: 'Concentric Mode',
}

export function ExerciseModeControl({
  mode, onModeChange, disabled,
}: ExerciseModeControlProps) {
  return (
    <div className="exercise-mode-control">
      <div className="exercise-mode-control__header">
        <Icon name="person-arms-up" /> Jenis Latihan
      </div>
      <div className="chip-group">
        {EXERCISE_MODES.map((m) => {
          const ModeIcon = MODE_ICON[m];
          return (
            <button
              key={m}
              className={`chip chip--icon ${mode === m ? 'chip--selected' : ''}`}
              disabled={disabled}
              onClick={() => onModeChange(m)}
              title={MODE_LABEL[m]}
              aria-label={MODE_LABEL[m]}
            >
              <ModeIcon />
              <span>{MODE_LABEL[m].replace(' Mode', '')}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}