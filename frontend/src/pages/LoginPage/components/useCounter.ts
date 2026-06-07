import { useState, useEffect, useRef } from 'react';

export function useCounter(target: number, duration = 1800, startDelay = 0) {
  const [count, setCount] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (started.current) return;
      started.current = true;

      const step = Math.ceil(target / (duration / 16));
      let current = 0;
      const timer = setInterval(() => {
        current = Math.min(current + step, target);
        setCount(current);
        if (current >= target) clearInterval(timer);
      }, 16);
    }, startDelay);

    return () => clearTimeout(timeout);
  }, [target, duration, startDelay]);

  return count;
}
