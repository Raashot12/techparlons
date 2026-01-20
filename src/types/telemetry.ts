export interface TelemetryEvent {
  id: string;
  timestamp: number;
  value: number;
  eventType: 'error' | 'info' | 'warning' | 'metric';
  source: string;
  metadata?: Record<string, unknown>;
}

export type AggregationType = 'count' | 'average' | 'p95' | 'sum' | 'min' | 'max';

export interface FilterState {
  startTime: number;
  endTime: number;
  eventTypes: Set<string>;
  sources: Set<string>;
  aggregation: AggregationType;
}

export interface AggregationResult {
  value: number;
  count: number;
  eventType?: string;
  source?: string;
}
