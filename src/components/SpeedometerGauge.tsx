import { useEffect, useRef } from "react";
import { SPEED_GAUGE_MAX_MPS } from "../constants/metricsConstants";

interface SpeedometerGaugeProps {
  speedMps: number;
}

const TOTAL_TICKS = 21;
const CENTER = 150;
const RADIUS_OUTER = 130;
const NEEDLE_LENGTH = 108;
const LERP_FACTOR = 0.08;

function polar(cx: number, cy: number, r: number, angleDeg: number){
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export function SpeedometerGauge({ speedMps }: SpeedometerGaugeProps) {
  const needleRef = useRef<SVGGElement | null>(null);
  const valueTextRef = useRef<HTMLSpanElement | null>(null);
  const targetRef = useRef(0);
  const displayedRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);

  const ticks = Array.from({length: TOTAL_TICKS}, (_, i) => {
    const angle = 180 + (i / (TOTAL_TICKS - 1)) * 180;
    const isMajor = i % 4 === 0;
    const innerR = isMajor ? RADIUS_OUTER - 22 : RADIUS_OUTER - 14;
    const p1 = polar(CENTER, CENTER, RADIUS_OUTER, angle);
    const p2 = polar(CENTER, CENTER, innerR, angle);
    return { key: i, p1, p2, isMajor};
  });

  const needleBaseTip = polar(CENTER, CENTER, NEEDLE_LENGTH, 180);

  useEffect(() => {
    const clamped = Math.max(0, Math.min(speedMps, SPEED_GAUGE_MAX_MPS));
    targetRef.current = clamped;
  }, [speedMps]);

  useEffect(() => {
    const tick = () => {
      const target = targetRef.current;
      const current = displayedRef.current;
      const next = current + (target - current) * LERP_FACTOR;
      displayedRef.current = Math.abs(target - next) < 0.001 ? target : next;

      const ratio = displayedRef.current / SPEED_GAUGE_MAX_MPS;
      const needleRotation = ratio * 180;

      if (needleRef.current) {
        needleRef.current.style.transform = `rotate(${needleRotation}deg)`;
      }
      if (valueTextRef.current) {
        valueTextRef.current.textContent = displayedRef.current.toFixed(2);
      }
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  return (
    <div className="speedometer">
      <svg viewBox="0 0 300 165" className="speedometer__svg">
        {ticks.map((t) => (
          <line 
            key={t.key}
            x1={t.p1.x}
            y1={t.p1.y}
            x2={t.p2.x}
            y2={t.p2.y}
            strokeWidth={t.isMajor ? 4 : 2}
            className={t.isMajor ? 'speedometer__tick speedometer__tick--major' : 'speedometer__tick'}
          />
        ))}
        <g
          ref={needleRef}
          className="speedometer__needle"
          style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
        >
          <line
            x1={CENTER}
            y1={CENTER}
            x2={needleBaseTip.x}
            y2={needleBaseTip.y}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </g>
        <circle cx={CENTER} cy={CENTER} r={9} className="speedometer__pivot" />
      </svg>

      <div className="speedometer__readout">
        <span className="speedometer__value" ref={valueTextRef}>
          0.00
        </span>
        <span className="speedometer__label">Nilai Kecepatan (m/s)</span>
      </div>
    </div>
  )
}