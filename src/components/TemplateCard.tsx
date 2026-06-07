// ===================================================================
// TemplateCard — displays a template with Generate / Edit / Delete actions
// ===================================================================
import type { ReportTemplate } from '../types';

interface Props {
  template: ReportTemplate;
  onGenerate: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  requirements: { bg: '#d8f3dc', text: '#2d6a4f' },
  deal:         { bg: '#dbeafe', text: '#1e3a8a' },
  contact:      { bg: '#fef3c7', text: '#92400e' },
  hr:           { bg: '#ede9fe', text: '#5b21b6' },
  finance:      { bg: '#d1fae5', text: '#065f46' },
};

function getCategoryStyle(cat: string | null) {
  if (!cat) return { bg: '#f0ede6', text: '#6b665c' };
  const key = cat.toLowerCase().split(' ')[0] ?? '';
  return CATEGORY_COLORS[key] ?? { bg: '#f0ede6', text: '#6b665c' };
}

export function TemplateCard({ template, onGenerate, onEdit, onDelete }: Props) {
  const catStyle = getCategoryStyle(template.category);
  const fieldCount = template.fields.length;
  const genCount = template.gen_count ?? 0;

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e4e0d8',
      borderRadius: 12,
      padding: '20px 24px',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      transition: 'box-shadow 0.15s',
      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: '#1a1814', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {template.name}
          </div>
          {template.description && (
            <div style={{ fontSize: 13, color: '#6b665c', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {template.description}
            </div>
          )}
        </div>
        {template.category && (
          <span style={{
            flexShrink: 0,
            fontSize: 11,
            fontWeight: 600,
            padding: '3px 10px',
            borderRadius: 20,
            background: catStyle.bg,
            color: catStyle.text,
            letterSpacing: '0.02em',
            textTransform: 'uppercase',
          }}>
            {template.category}
          </span>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#9e998f' }}>
        <span>📋 {fieldCount} field{fieldCount !== 1 ? 's' : ''}</span>
        <span>📄 {genCount} report{genCount !== 1 ? 's' : ''} generated</span>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
        <button
          onClick={onGenerate}
          style={{
            flex: 1,
            background: '#1a1814',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '8px 14px',
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'inherit',
            transition: 'opacity 0.15s',
          }}
          onMouseOver={(e) => (e.currentTarget.style.opacity = '0.85')}
          onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
        >
          Generate Report
        </button>
        <button
          onClick={onEdit}
          style={{
            background: '#f7f6f2',
            color: '#1a1814',
            border: '1px solid #e4e0d8',
            borderRadius: 8,
            padding: '8px 14px',
            fontSize: 13,
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = '#e4e0d8')}
          onMouseOut={(e) => (e.currentTarget.style.background = '#f7f6f2')}
        >
          Edit
        </button>
        <button
          onClick={onDelete}
          style={{
            background: '#fee2e2',
            color: '#991b1b',
            border: '1px solid #fca5a5',
            borderRadius: 8,
            padding: '8px 12px',
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = '#fca5a5')}
          onMouseOut={(e) => (e.currentTarget.style.background = '#fee2e2')}
          title="Delete template"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
