// ===================================================================
// HistoryCard — displays a past report with Reprint action
// ===================================================================
import type { HistoryRecord } from '../types';

interface Props {
  record: HistoryRecord;
  templateName?: string;
  onReprint: () => void;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function HistoryCard({ record, templateName, onReprint }: Props) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e4e0d8',
      borderRadius: 10,
      padding: '14px 18px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 16,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 500, fontSize: 14, color: '#1a1814', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {record.title}
        </div>
        <div style={{ fontSize: 12, color: '#9e998f', display: 'flex', gap: 10 }}>
          <span>{formatDate(record.created_at)}</span>
          {templateName && <span>· {templateName}</span>}
        </div>
      </div>
      <button
        onClick={onReprint}
        style={{
          flexShrink: 0,
          background: '#f7f6f2',
          color: '#1a1814',
          border: '1px solid #e4e0d8',
          borderRadius: 7,
          padding: '6px 14px',
          fontSize: 12,
          fontWeight: 500,
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
        onMouseOver={(e) => (e.currentTarget.style.background = '#e4e0d8')}
        onMouseOut={(e) => (e.currentTarget.style.background = '#f7f6f2')}
      >
        Reprint
      </button>
    </div>
  );
}
