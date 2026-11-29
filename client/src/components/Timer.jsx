import { useEffect, useRef, useState } from 'react';
import { formatTime } from '../format.js';

function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
    osc.onended = () => ctx.close();
  } catch {
    /* audio not available — ignore */
  }
}

/**
 * A self-contained countdown timer. Multiple timers can run at once (e.g. while
 * something simmers you can start the next step's timer). Beeps and flashes
 * when it reaches zero.
 */
export default function Timer({ durationSeconds, label }) {
  const total = Number(durationSeconds) || 0;
  const [remaining, setRemaining] = useState(total);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const intervalRef = useRef(null);
  const endRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    endRef.current = Date.now() + remaining * 1000;
    intervalRef.current = setInterval(() => {
      const left = Math.max(0, (endRef.current - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 0) {
        clearInterval(intervalRef.current);
        setRunning(false);
        setDone(true);
        beep();
      }
    }, 250);
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  function start() {
    if (remaining <= 0) setRemaining(total);
    setDone(false);
    setRunning(true);
  }
  function pause() {
    setRunning(false);
  }
  function reset() {
    clearInterval(intervalRef.current);
    setRunning(false);
    setDone(false);
    setRemaining(total);
  }

  const pct = total > 0 ? Math.round((1 - remaining / total) * 100) : 0;

  return (
    <div className={`timer ${done ? 'timer--done' : ''} ${running ? 'timer--running' : ''}`}>
      <div className="timer__ring" style={{ '--pct': `${pct}` }}>
        <span className="timer__time">{formatTime(remaining)}</span>
      </div>
      <div className="timer__meta">
        <span className="timer__label">{label || 'Timer'}</span>
        <div className="timer__controls">
          {running ? (
            <button className="btn btn--small" onClick={pause}>Pause</button>
          ) : (
            <button className="btn btn--small btn--primary" onClick={start}>
              {remaining <= 0 || remaining === total ? 'Start' : 'Resume'}
            </button>
          )}
          <button className="btn btn--small" onClick={reset}>Reset</button>
        </div>
      </div>
      {done && <span className="timer__done-flag">⏰ Time's up!</span>}
    </div>
  );
}
