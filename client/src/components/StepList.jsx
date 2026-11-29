import Timer from './Timer.jsx';
import { humanDuration } from '../format.js';

export default function StepList({ steps }) {
  return (
    <ol className="steps">
      {steps.map((step) => (
        <li className="step" key={step.step}>
          <div className="step__body">
            <span className="step__num">{step.step}</span>
            <p className="step__text">{step.instruction}</p>
          </div>
          {step.duration_seconds > 0 && (
            <Timer durationSeconds={step.duration_seconds} label={step.timer_label || `Step ${step.step}`} />
          )}
          {step.duration_seconds > 0 && (
            <span className="step__hint">⏱ {humanDuration(step.duration_seconds)}</span>
          )}
        </li>
      ))}
    </ol>
  );
}
