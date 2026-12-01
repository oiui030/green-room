import { GAUGE_TICKS } from '../lib/insights.js';

// A row of ticks: how much of the watering interval is left. `m` comes from moisture().
export function Gauge({ m, wide = false }) {
  return (
    <span className={`gauge ${m.state}${wide ? ' wide' : ''}`} role="img" aria-label={`물 상태 추정: ${m.label}`}>
      {Array.from({ length: GAUGE_TICKS }, (_, i) => <span key={i} className={i < m.ticks ? 'on' : ''} />)}
    </span>
  );
}

const ROWS = 4;

// Seven columns of stacked blocks, one per weekday; a filled block is one care action.
export function WeekBlocks({ days }) {
  const total = days.reduce((n, d) => n + d.count, 0);
  return (
    <div className="blocks" role="img" aria-label={`이번 주 돌봄 ${total}번`}>
      {days.map((d) => (
        <div key={d.date} className={`blocks-col${d.today ? ' today' : ''}${d.future ? ' future' : ''}`}>
          <div className="blocks-stack">
            {Array.from({ length: ROWS }, (_, i) => <span key={i} className={ROWS - i <= Math.min(d.count, ROWS) ? 'on' : ''} />)}
          </div>
          <span className="blocks-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
