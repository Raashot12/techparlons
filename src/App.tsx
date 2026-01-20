import { useState, useMemo, useCallback } from 'react';
import { FilterPanel } from './components/FilterPanel';
import { ResultsTable } from './components/ResultsTable';
import { AggregationSummary } from './components/AggregationSummary';
import { useTelemetryData } from './hooks/useTelemetryData';
import { useFilteredData } from './hooks/useFilteredData';
import { useDebounce } from './hooks/useDebounce';
import type { FilterState } from './types/telemetry';
import './App.css';

const EVENT_COUNT = 75000;

function App() {
  const { events, loading, error } = useTelemetryData(EVENT_COUNT);

  const [filters, setFilters] = useState<FilterState>(() => ({
    startTime: Date.now() - 7 * 24 * 60 * 60 * 1000, // Last 7 days
    endTime: Date.now(),
    eventTypes: new Set(),
    sources: new Set(),
    aggregation: 'count',
  }));

  // Debounce filter changes to avoid excessive recomputation
  const debouncedFilters = useDebounce(filters, 300);

  const { filteredEvents, aggregatedValue, groupedData, totalCount } = useFilteredData(
    events,
    debouncedFilters
  );

  const availableTypes = useMemo(() => {
    return Array.from(new Set(events.map(e => e.eventType)));
  }, [events]);

  const availableSources = useMemo(() => {
    return Array.from(new Set(events.map(e => e.source)));
  }, [events]);

  const handleFilterChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters);
  }, []);

  if (loading) {
    return (
      <div className="loading-screen" role="status" aria-live="polite">
        <h1>Telemetry Vault</h1>
        <p>Generating {EVENT_COUNT.toLocaleString()} telemetry events...</p>
        <div className="spinner" aria-hidden="true"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen" role="alert">
        <h1>Error</h1>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h1>Telemetry Vault</h1>
        <p>{events.length.toLocaleString()} events loaded</p>
      </header>

      <main className="main-content">
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          availableTypes={availableTypes}
          availableSources={availableSources}
        />

        <section className="results-section">
          <AggregationSummary
            totalValue={aggregatedValue}
            totalCount={totalCount}
            groupedData={groupedData}
            aggregationType={filters.aggregation}
          />

          <ResultsTable events={filteredEvents.slice(0, 1000)} />
          
          {filteredEvents.length > 1000 && (
            <p className="result-limit-notice">
              Showing first 1,000 of {totalCount.toLocaleString()} results
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
