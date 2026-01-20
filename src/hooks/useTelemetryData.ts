import { useState, useEffect, useCallback } from 'react';
import type { TelemetryEvent } from '../types/telemetry';

export function useTelemetryData(targetCount: number) {
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const worker = new Worker(
      new URL('../workers/dataGenerator.worker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (e: MessageEvent) => {
      if (e.data.type === 'complete') {
        setEvents(e.data.events);
        setLoading(false);
        setProgress(100);
      }
    };

    worker.onerror = (err) => {
      setError(err.message);
      setLoading(false);
    };

    worker.postMessage({ type: 'generate', count: targetCount });

    return () => worker.terminate();
  }, [targetCount]);

  const refresh = useCallback(() => {
    setLoading(true);
    setProgress(0);
    setError(null);
    // Trigger re-generation
  }, []);

  return { events, loading, progress, error, refresh };
}
