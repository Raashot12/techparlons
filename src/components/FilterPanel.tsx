import type { FilterState, AggregationType } from '../types/telemetry';

interface FilterPanelProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  availableTypes: string[];
  availableSources: string[];
}

export function FilterPanel({ filters, onChange, availableTypes, availableSources }: FilterPanelProps) {
  const handleTimeRangeChange = (field: 'startTime' | 'endTime', value: string) => {
    const timestamp = new Date(value).getTime();
    onChange({ ...filters, [field]: timestamp });
  };

  const handleTypeToggle = (type: string) => {
    const newTypes = new Set(filters.eventTypes);
    if (newTypes.has(type)) {
      newTypes.delete(type);
    } else {
      newTypes.add(type);
    }
    onChange({ ...filters, eventTypes: newTypes });
  };

  const handleSourceToggle = (source: string) => {
    const newSources = new Set(filters.sources);
    if (newSources.has(source)) {
      newSources.delete(source);
    } else {
      newSources.add(source);
    }
    onChange({ ...filters, sources: newSources });
  };

  return (
    <aside className="filter-panel" aria-label="Data filters">
      <section>
        <h2>Time Range</h2>
        <label htmlFor="start-time">
          Start Time
          <input
            id="start-time"
            type="datetime-local"
            value={new Date(filters.startTime).toISOString().slice(0, 16)}
            onChange={(e) => handleTimeRangeChange('startTime', e.target.value)}
          />
        </label>
        <label htmlFor="end-time">
          End Time
          <input
            id="end-time"
            type="datetime-local"
            value={new Date(filters.endTime).toISOString().slice(0, 16)}
            onChange={(e) => handleTimeRangeChange('endTime', e.target.value)}
          />
        </label>
      </section>

      <section>
        <h2>Event Types</h2>
        <fieldset>
          <legend className="sr-only">Filter by event type</legend>
          {availableTypes.map((type) => (
            <label key={type}>
              <input
                type="checkbox"
                checked={filters.eventTypes.has(type)}
                onChange={() => handleTypeToggle(type)}
              />
              {type}
            </label>
          ))}
        </fieldset>
      </section>

      <section>
        <h2>Sources</h2>
        <fieldset>
          <legend className="sr-only">Filter by source</legend>
          {availableSources.map((source) => (
            <label key={source}>
              <input
                type="checkbox"
                checked={filters.sources.has(source)}
                onChange={() => handleSourceToggle(source)}
              />
              {source}
            </label>
          ))}
        </fieldset>
      </section>

      <section>
        <label htmlFor="aggregation">
          Aggregation
          <select
            id="aggregation"
            value={filters.aggregation}
            onChange={(e) => onChange({ ...filters, aggregation: e.target.value as AggregationType })}
          >
            <option value="count">Count</option>
            <option value="average">Average</option>
            <option value="p95">P95</option>
            <option value="sum">Sum</option>
            <option value="min">Min</option>
            <option value="max">Max</option>
          </select>
        </label>
      </section>
    </aside>
  );
}
