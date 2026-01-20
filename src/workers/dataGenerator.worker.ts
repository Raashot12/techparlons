import type { TelemetryEvent } from '../types/telemetry';

const EVENT_TYPES = ['error', 'info', 'warning', 'metric'] as const;
const SOURCES = [
  'api-gateway',
  'auth-service',
  'payment-service',
  'notification-service',
  'analytics-service',
  'user-service',
];

function generateEvents(count: number): TelemetryEvent[] {
  const events: TelemetryEvent[] = [];
  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  for (let i = 0; i < count; i++) {
    const timestamp = thirtyDaysAgo + Math.random() * (now - thirtyDaysAgo);
    const eventType = EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)];
    const source = SOURCES[Math.floor(Math.random() * SOURCES.length)];

    // Create realistic patterns
    const hour = new Date(timestamp).getHours();
    const isBusinessHours = hour >= 9 && hour <= 17;
    const baseValue = isBusinessHours ? 100 : 30;

    // Add anomalies (5% chance)
    const isAnomaly = Math.random() < 0.05;
    const value = isAnomaly 
      ? baseValue * (5 + Math.random() * 10)
      : baseValue * (0.5 + Math.random());

    events.push({
      id: `evt_${i}_${timestamp}`,
      timestamp,
      value: Math.round(value * 100) / 100,
      eventType,
      source,
    });
  }

  // Sort by timestamp for efficient queries
  return events.sort((a, b) => a.timestamp - b.timestamp);
}

self.onmessage = (e: MessageEvent) => {
  const { type, count } = e.data;

  if (type === 'generate') {
    const events = generateEvents(count);
    self.postMessage({ type: 'complete', events });
  }
};
