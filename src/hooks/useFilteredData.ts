import { useMemo } from 'react';
import type { TelemetryEvent, FilterState } from '../types/telemetry';
import { QueryEngine } from '../utils/queryEngine';

export function useFilteredData(events: TelemetryEvent[], filters: FilterState) {
  const engine = useMemo(() => new QueryEngine(events), [events]);

  const filteredEvents = useMemo(() => {
    return engine.query(filters);
  }, [engine, filters]);

  const aggregatedValue = useMemo(() => {
    return engine.aggregate(filteredEvents, filters.aggregation);
  }, [engine, filteredEvents, filters.aggregation]);

  const groupedData = useMemo(() => {
    return engine.groupBy(filteredEvents, 'eventType', filters.aggregation);
  }, [engine, filteredEvents, filters.aggregation]);

  return {
    filteredEvents,
    aggregatedValue,
    groupedData,
    totalCount: filteredEvents.length,
  };
}
