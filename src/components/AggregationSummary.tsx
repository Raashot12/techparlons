import type { AggregationResult } from '../types/telemetry';

interface AggregationSummaryProps {
  totalValue: number;
  totalCount: number;
  groupedData: AggregationResult[];
  aggregationType: string;
}

export function AggregationSummary({ totalValue, totalCount, groupedData, aggregationType }: AggregationSummaryProps) {
  return (
    <section className="aggregation-summary" aria-label="Aggregation summary">
      <div className="summary-card">
        <h3>Total {aggregationType}</h3>
        <p className="metric-value">{totalValue.toFixed(2)}</p>
        <p className="metric-label">Across {totalCount.toLocaleString()} events</p>
      </div>

      <div className="grouped-results">
        <h3>By Event Type</h3>
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Count</th>
              <th>{aggregationType}</th>
            </tr>
          </thead>
          <tbody>
            {groupedData.map((item) => (
              <tr key={item.eventType}>
                <td>{item.eventType}</td>
                <td>{item.count.toLocaleString()}</td>
                <td>{item.value.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
