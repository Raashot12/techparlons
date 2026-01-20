import type { TelemetryEvent, AggregationType, FilterState, AggregationResult } from '../types/telemetry';

export class QueryEngine {
  private events: TelemetryEvent[];

  constructor(events: TelemetryEvent[]) {
    this.events = events;
  }

  // Binary search for time range (events are sorted)
  private findStartIndex(timestamp: number): number {
    let left = 0;
    let right = this.events.length - 1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (this.events[mid].timestamp < timestamp) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }
    return left;
  }

  private findEndIndex(timestamp: number): number {
    let left = 0;
    let right = this.events.length - 1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (this.events[mid].timestamp <= timestamp) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }
    return left;
  }

  query(filters: FilterState): TelemetryEvent[] {
    const startIdx = this.findStartIndex(filters.startTime);
    const endIdx = this.findEndIndex(filters.endTime);

    const results: TelemetryEvent[] = [];

    for (let i = startIdx; i < endIdx; i++) {
      const event = this.events[i];

      if (filters.eventTypes.size > 0 && !filters.eventTypes.has(event.eventType)) {
        continue;
      }

      if (filters.sources.size > 0 && !filters.sources.has(event.source)) {
        continue;
      }

      results.push(event);
    }

    return results;
  }

  aggregate(events: TelemetryEvent[], type: AggregationType): number {
    if (events.length === 0) return 0;

    const values = events.map(e => e.value);

    switch (type) {
      case 'count':
        return events.length;
      
      case 'sum':
        return values.reduce((sum, val) => sum + val, 0);
      
      case 'average':
        return values.reduce((sum, val) => sum + val, 0) / values.length;
      
      case 'min':
        return Math.min(...values);
      
      case 'max':
        return Math.max(...values);
      
      case 'p95': {
        const sorted = [...values].sort((a, b) => a - b);
        const index = Math.floor(sorted.length * 0.95);
        return sorted[index];
      }
      
      default:
        return 0;
    }
  }

  groupBy(events: TelemetryEvent[], field: 'eventType' | 'source', aggregation: AggregationType): AggregationResult[] {
    const groups = new Map<string, TelemetryEvent[]>();

    events.forEach(event => {
      const key = event[field];
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(event);
    });

    return Array.from(groups.entries()).map(([key, groupEvents]) => ({
      [field]: key,
      value: this.aggregate(groupEvents, aggregation),
      count: groupEvents.length,
    }));
  }
}
