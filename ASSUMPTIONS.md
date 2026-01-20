# Telemetry Vault - Assumptions & Product Questions

## Assumptions Made (Due to Missing API/Product Spec)

### Data Model Assumptions

#### 1. Event Structure
**Assumption:**
```typescript
interface TelemetryEvent {
  id: string;          // Unique identifier
  timestamp: number;   // Unix milliseconds
  value: number;       // Numeric metric value
  eventType: 'error' | 'info' | 'warning' | 'metric';
  source: string;      // Service/source name
}
```

**Why This Matters:**
- **Missing:** Are there nested properties? (e.g., `event.metadata.userId`)
- **Missing:** Should `value` be optional for log events?
- **Missing:** Do we need trace IDs for distributed tracing?
- **Impact:** If events have nested structures, filtering/aggregation logic needs refactoring

**What I'd Validate:**
- [ ] Real event schema from backend team
- [ ] Required vs optional fields
- [ ] Data types (integers vs floats)
- [ ] Max string lengths for `source` (affects UI layout)

---

#### 2. Event Types
**Assumption:** Four categories: `error`, `info`, `warning`, `metric`

**Why This Might Be Wrong:**
- Most observability platforms have 10+ levels (debug, trace, fatal, critical)
- Custom event types might be needed per organization
- Logs vs metrics vs traces are typically separate streams

**What I'd Validate:**
- [ ] Is this a fixed enum or user-configurable?
- [ ] Should we support custom event types?
- [ ] Do different types have different fields?

---

#### 3. Time Range Defaults
**Assumption:** Last 7 days by default

**Questions:**
- [ ] What's the maximum query range allowed? (performance implications)
- [ ] Should we have quick filters (Last hour, Today, This week)?
- [ ] Do we support "relative" time ranges (e.g., "last 15 minutes")?
- [ ] What timezone should we display? (UTC vs user's local)

**Current Implementation:**
```typescript
startTime: Date.now() - 7 * 24 * 60 * 60 * 1000
```

**Edge Case I'm Ignoring:**
- Daylight saving time transitions
- Leap seconds
- Timezone conversion for multi-region teams

---

### Query & Filtering Assumptions

#### 4. Filter Behavior
**Assumption:** Multi-select is OR logic within a category

**Example:**
```
eventTypes: ['error', 'warning'] → Show events where type = 'error' OR 'warning'
sources: ['api-gateway', 'auth-service'] → AND source IN (...)
```

**What I'd Validate:**
- [ ] Should users be able to switch between AND/OR logic?
- [ ] Do we need "exclude" filters (NOT operator)?
- [ ] Should empty filter = show all or show nothing?

**Current Behavior:**
```typescript
// Empty Set = no filter applied (show all)
if (filters.eventTypes.size > 0 && !filters.eventTypes.has(event.eventType)) {
  continue; // Skip
}
```

---

#### 5. Aggregation Scope
**Assumption:** Aggregations apply to the `value` field only

**Questions:**
- [ ] Should COUNT be "number of events" or "sum of values"?
- [ ] Do we need percentiles beyond P95 (P50, P99)?
- [ ] Should we support multiple aggregations simultaneously?
- [ ] Do we need time-bucketed aggregations (e.g., hourly averages)?

**Example Ambiguity:**
- **Current:** P95 of `value` field across all filtered events
- **Alternative:** P95 latency grouped by service (requires different UI)

---

#### 6. Result Limits
**Assumption:** Show first 1,000 results in table

**Why 1,000:**
- Performance: Virtualization handles up to 10k smoothly
- UX: Users rarely scroll past first page
- Backend: Typical API pagination size

**What I'd Validate:**
- [ ] Is there a hard limit on result size?
- [ ] Should we allow users to configure limit?
- [ ] Do we need cursor-based pagination for > 1k results?
- [ ] Should we warn users when results are truncated?

---

### Performance Assumptions

#### 7. Data Volume
**Assumption:** 75,000 events is representative of typical query

**Questions:**
- [ ] What's the P95 result size in production?
- [ ] How many events per second are ingested?
- [ ] What's the largest dataset a user might query?
- [ ] Should we have a query timeout?

**Current Limits:**
- **Browser memory:** ~1M events before degradation
- **Query time:** Target < 100ms
- **Render time:** Target < 50ms

**What Would Change My Approach:**
- If typical queries return 10M+ events → Must paginate from backend
- If real-time updates every second → Need WebSocket + incremental rendering
- If 99th percentile is 10k events → Current solution is over-engineered

---

#### 8. Debounce Timing
**Assumption:** 300ms debounce on filter changes

**Why 300ms:**
- Feels instant to users (< 400ms is imperceptible)
- Prevents query spam while typing in datetime input
- Balances responsiveness with performance

**What I'd Validate:**
- [ ] Analytics on filter change frequency
- [ ] User feedback on perceived lag
- [ ] Network latency when backend is added

**Alternative Strategies:**
- Immediate for dropdowns, debounced for text input
- Adaptive debouncing based on result size

---

### UI/UX Assumptions

#### 9. Accessibility Priority
**Assumption:** WCAG 2.1 AA compliance is required

**Why I Prioritized This:**
- Legal compliance (ADA, Section 508)
- 15% of developers have some form of disability
- Good accessibility = better UX for everyone

**What I'd Validate:**
- [ ] Are there specific compliance requirements?
- [ ] Do we need screen reader testing with real users?
- [ ] Should we support high contrast mode?

---

#### 10. Mobile Support
**Assumption:** Desktop-first, mobile is not primary use case

**Why:**
- Developers don't analyze telemetry on phones
- Table UI doesn't translate well to mobile
- Added CSS grid breakpoint just in case

**What I'd Validate:**
- [ ] Is mobile access a requirement?
- [ ] Should we have a separate mobile experience?
- [ ] What about tablets?

---

#### 11. Data Visualization
**Assumption:** Table view is sufficient for MVP

**Alternative I Considered:**
- Line chart for time series
- Bar chart for aggregations by type
- Heatmap for density visualization

**Why I Chose Table:**
- Simpler implementation
- More accessible (screen readers struggle with charts)
- Users can see individual events, not just aggregates

**What I'd Validate:**
- [ ] Do users need charts to identify patterns?
- [ ] Is export-to-CSV sufficient for external analysis?
- [ ] Should we support custom visualizations?

---

### Technical Assumptions

#### 12. Browser Support
**Assumption:** Modern evergreen browsers only (Chrome 90+, Firefox 88+, Safari 15+)

**Why:**
- Web Workers (ES modules)
- Native ES6+ features (no Babel)
- CSS Grid

**What I'd Validate:**
- [ ] Do we need IE11 support? (hope not)
- [ ] Minimum browser versions?
- [ ] Should we have a "unsupported browser" warning?

---

#### 13. Authentication
**Assumption:** No auth required for prototype

**Production Reality:**
```typescript
// What I'd add:
headers: {
  'Authorization': `Bearer ${token}`,
  'X-Tenant-ID': tenantId
}
```

**What I'd Validate:**
- [ ] OAuth vs JWT?
- [ ] Session management?
- [ ] Token refresh strategy?
- [ ] Multi-tenancy model (org-level vs user-level)?

---

#### 14. Data Freshness
**Assumption:** Static dataset, no real-time updates

**Questions:**
- [ ] How soon after ingestion should events be queryable?
- [ ] Do we need live-tail mode (like `tail -f`)?
- [ ] Should we poll for new data automatically?
- [ ] What's the acceptable staleness window?

**If Real-Time Required:**
```typescript
// WebSocket implementation
const ws = new WebSocket('wss://api.telemetryvault.com/stream');
ws.on('event', (event) => {
  // Append to dataset
  // Update aggregations incrementally
});
```

---

## Product Uncertainties

### Feature Priority

**Questions for Product Manager:**

1. **Primary User Persona**
   - [ ] Backend engineers debugging production issues?
   - [ ] SREs monitoring system health?
   - [ ] Data analysts doing exploratory analysis?
   - **Impact:** Different personas need different features

2. **Top 3 Use Cases**
   - [ ] "Find all errors in the last hour"
   - [ ] "Compare traffic across services"
   - [ ] "Investigate latency spike at 3pm"
   - **Impact:** Determines which optimizations matter most

3. **Success Metrics**
   - [ ] Time to insight (how fast can user find root cause)?
   - [ ] Query latency (sub-second goal)?
   - [ ] User engagement (daily active users)?

4. **Competitive Landscape**
   - [ ] Are we competing with Datadog, New Relic?
   - [ ] What features are table stakes vs differentiators?
   - [ ] What can we NOT do to stay focused?

---

### Technical Uncertainties

**Questions for Backend/Infrastructure:**

1. **Data Retention**
   - [ ] How long are events stored?
   - [ ] Is there tiered storage (hot/warm/cold)?
   - [ ] Do aggregations persist or compute on-the-fly?

2. **Query Limits**
   - [ ] Max events per query?
   - [ ] Query timeout duration?
   - [ ] Rate limiting per user/tenant?

3. **Data Schema Evolution**
   - [ ] How are schema changes handled?
   - [ ] Backwards compatibility requirements?
   - [ ] Versioning strategy?

4. **Multi-Tenancy**
   - [ ] Row-level security model?
   - [ ] Shared database or per-tenant?
   - [ ] How are tenant IDs passed?

---

## Edge Cases I'm Not Handling

### Data Quality Issues

1. **Out-of-Order Events**
   - **Assumption:** Events arrive in chronological order
   - **Reality:** Distributed systems have clock skew
   - **Impact:** Binary search might miss events

2. **Duplicate Events**
   - **Assumption:** Event IDs are unique
   - **Reality:** Retries might create duplicates
   - **Impact:** Aggregations could be inflated

3. **Missing Fields**
   - **Assumption:** All events have required fields
   - **Reality:** Malformed events might be ingested
   - **Impact:** Filters could crash on `undefined`

4. **Extreme Values**
   - **Assumption:** Values are reasonable numbers
   - **Reality:** Could be NaN, Infinity, or very large
   - **Impact:** Aggregations might return incorrect results

**What I'd Add:**
```typescript
// Validation in QueryEngine
if (!isFinite(event.value) || event.value == null) {
  continue; // Skip invalid data
}
```

---

### Performance Edge Cases

1. **Empty Result Sets**
   - **Current:** Shows empty table gracefully
   - **Better:** Suggest loosening filters

2. **Very Large Date Ranges**
   - **Current:** Allows querying 30 days
   - **Risk:** Could query 10 years and crash browser

3. **Rapid Filter Changes**
   - **Current:** 300ms debounce
   - **Edge Case:** User changes 10 filters in 1 second

---

## What Would Make Me Completely Redesign

### Scenario 1: Real-Time Streaming
**If:** Events stream in every 100ms

**Changes Needed:**
- WebSocket connection
- Incremental aggregation updates
- Ring buffer for fixed window size
- Automatic scrolling mode (tail -f behavior)

---

### Scenario 2: Complex Queries
**If:** Users need SQL-like queries (`WHERE value > 100 AND source LIKE '%api%'`)

**Changes Needed:**
- Query builder UI
- Expression parser
- Full-text search
- Query validation

---

### Scenario 3: Distributed Tracing
**If:** Events are spans in a distributed trace

**Changes Needed:**
- Parent-child relationships
- Flame graph visualization
- Span duration calculations
- Critical path analysis

---

### Scenario 4: Alerting
**If:** Users want to save queries and get alerts

**Changes Needed:**
- Persistent storage (backend)
- Background query execution
- Notification system
- Alert history

---

## Conclusion

### High-Confidence Assumptions
✅ Time-series data sorted by timestamp
✅ Numeric aggregations on `value` field
✅ Multi-select OR filters
✅ Desktop-first interface
✅ Modern browser requirement

### Medium-Confidence Assumptions
⚠️ 4 event types is sufficient
⚠️ 7-day default window is appropriate
⚠️ Table view is preferred over charts
⚠️ 1,000 result limit is acceptable

### Low-Confidence Assumptions (High Risk)
❌ No real-time updates needed
❌ No authentication required
❌ Data is well-formed and complete
❌ No complex query language needed

### Questions I'd Ask in First Team Meeting
1. What's the #1 problem users are solving with this tool?
2. What's the typical size of a query result in production?
3. Are there compliance/security requirements I'm missing?
4. What's the timeline for backend API availability?
5. Who are the beta users, and can I observe them?

---

**Recommendation:** Run this prototype with 5-10 target users for a week, collect analytics on query patterns, and iterate based on real usage data before committing to major architectural decisions.