import { memo } from 'react';
import { List } from 'react-window';
import type { TelemetryEvent } from '../types/telemetry';

interface ResultsTableProps {
  events: TelemetryEvent[];
}

interface RowComponentProps {
  index: number;
  ariaAttributes: {
    'aria-posinset': number;
    'aria-setsize': number;
    role: 'listitem';
  };
  style: React.CSSProperties;
  events: TelemetryEvent[];
}

function RowComponent({ index, style, events }: RowComponentProps): React.ReactElement | null {
  const event = events[index];
  if (!event) return null;
  
  return (
    <div style={style} className="table-row" role="row">
      <div className="table-cell">{new Date(event.timestamp).toLocaleString()}</div>
      <div className="table-cell">
        <span className={`event-badge ${event.eventType}`}>{event.eventType}</span>
      </div>
      <div className="table-cell">{event.source}</div>
      <div className="table-cell" style={{ fontWeight: 600, color: '#111827' }}>{event.value.toFixed(2)}</div>
    </div>
  );
}

export const ResultsTable = memo(function ResultsTable({ events }: ResultsTableProps) {
  if (events.length === 0) {
    return (
      <div className="results-table" role="table" aria-label="Telemetry events">
        <div className="table-header" role="row">
          <div className="table-cell" role="columnheader">Timestamp</div>
          <div className="table-cell" role="columnheader">Type</div>
          <div className="table-cell" role="columnheader">Source</div>
          <div className="table-cell" role="columnheader">Value</div>
        </div>
        <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
          No events match the selected filters
        </div>
      </div>
    );
  }

  return (
    <div className="results-table" role="table" aria-label="Telemetry events">
      <div className="table-header" role="row">
        <div className="table-cell" role="columnheader">Timestamp</div>
        <div className="table-cell" role="columnheader">Type</div>
        <div className="table-cell" role="columnheader">Source</div>
        <div className="table-cell" role="columnheader">Value</div>
      </div>
      <List
        rowCount={events.length}
        rowHeight={50}
        rowProps={{ events }}
        rowComponent={RowComponent as any}
      >
        {null}
      </List>
    </div>
  );
});
