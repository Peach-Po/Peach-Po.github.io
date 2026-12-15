import { useEffect, useState } from 'react';

function formatClock(timezone?: string): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: timezone || undefined,
    });
    return formatter.format(new Date());
  } catch {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }
}

export function useDeskClock(timezone?: string, reducedMotion = false): string {
  const [timeText, setTimeText] = useState<string>(() => formatClock(timezone));

  useEffect(() => {
    setTimeText(formatClock(timezone));
    if (reducedMotion) return undefined;

    const intervalId = window.setInterval(() => {
      setTimeText(formatClock(timezone));
    }, 30_000);

    return () => window.clearInterval(intervalId);
  }, [timezone, reducedMotion]);

  return timeText;
}
