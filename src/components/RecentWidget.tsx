// ===================================================================
// RecentWidget — dashboard widget showing last 3 reports
// ===================================================================
import { useState, useEffect } from '../react';
import type { VencoreAPI, HistoryRecord } from '../types';

interface Props {
  vAPI: VencoreAPI;
}

function formatDate(iso: string): string {
  try { return new Date(iso).toLocaleDateString(); } catch { return iso; }
}

export function RecentWidget({ vAPI }: Props) {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    vAPI.table('report_history')
      .list({ orderBy: 'created_at', order: 'desc', limit: 3 })
      .then((rows) => setHistory(rows as unknown as HistoryRecord[]))
      .catch(() => {/* non-critical */})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ padding: 16, fontFamily: "'DM Sans', -apple-system, sans-serif" }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1814', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid #f0ede6' }}>
        Recent Reports
      </div>
      {loading ? (
        <div style={{ fontSize: 13, color: '#9e998f', textAlign: 'center', padding: '12px 0' }}>Loading…</div>
      ) : history.length === 0 ? (
        <div style={{ fontSize: 13, color: '#9e998f', textAlign: 'center', padding: '12px 0' }}>
          No reports yet. Go to <strong>Reports</strong> to generate one.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {history.map((rec) => (
            <div key={rec.id} style={{ padding: '8px 0', borderBottom: '1px solid #f0ede6' }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1814', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {rec.title}
              </div>
              <div style={{ fontSize: 11, color: '#9e998f', marginTop: 2 }}>
                {formatDate(rec.created_at)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
