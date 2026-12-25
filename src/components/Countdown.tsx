import { Fragment, useEffect, useState } from 'react';

const LABELS = ['DAYS', 'HOURS', 'MINUTES', 'SECONDS'];

function timeLeft(target: string) {
  const seconds = Math.floor(Math.max(0, Date.parse(target) - Date.now()) / 1000);
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
}

export function Countdown({ target }: { target: string }) {
  const [values, setValues] = useState(() => timeLeft(target));

  useEffect(() => {
    const interval = window.setInterval(() => setValues(timeLeft(target)), 1000);
    return () => window.clearInterval(interval);
  }, [target]);

  return (
    <div className="countdown" role="timer" aria-label="Countdown to the conference">
      {values.map((value, index) => (
        <Fragment key={LABELS[index]}>
          {index > 0 && <span className="countdown-separator" aria-hidden="true">:</span>}
          <div className="countdown-block">
            <div className="countdown-digits">{[...String(value).padStart(2, '0')].map((digit, i) => <span key={i}>{digit}</span>)}</div>
            <span className="countdown-label">{LABELS[index]}</span>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
