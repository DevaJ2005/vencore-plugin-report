// ===================================================================
// FieldRow — single dynamic field editor inside TemplateForm
// ===================================================================
import type { TemplateField, FieldType } from '../types';

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text:          'Short Text',
  number:        'Number',
  currency:      'Currency ($)',
  date:          'Date',
  textarea:      'Long Text',
  select:        'Dropdown',
  deal_total:    'Total Deal Value (auto)',
  contact_count: 'Contact Count (auto)',
};

interface Props {
  field: TemplateField;
  index: number;
  onChange: (updated: TemplateField) => void;
  onRemove: () => void;
}

export function FieldRow({ field, index, onChange, onRemove }: Props) {
  const isComputed = field.type === 'deal_total' || field.type === 'contact_count';

  return (
    <div style={{
      background: '#f7f6f2',
      border: '1px solid #e4e0d8',
      borderRadius: 10,
      padding: '14px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    }}>
      {/* Row header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#9e998f', minWidth: 20 }}>
          {index + 1}.
        </span>
        {/* Label */}
        <input
          type="text"
          value={field.label}
          placeholder="Field label (e.g. Total Cost)"
          onChange={(e) => onChange({ ...field, label: e.target.value })}
          style={{
            flex: 1,
            padding: '7px 10px',
            border: '1px solid #e4e0d8',
            borderRadius: 7,
            fontSize: 13,
            fontFamily: 'inherit',
            background: '#fff',
            color: '#1a1814',
            outline: 'none',
          }}
        />
        {/* Type selector */}
        <select
          value={field.type}
          onChange={(e) => onChange({ ...field, type: e.target.value as FieldType })}
          style={{
            padding: '7px 10px',
            border: '1px solid #e4e0d8',
            borderRadius: 7,
            fontSize: 13,
            fontFamily: 'inherit',
            background: '#fff',
            color: '#1a1814',
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          {(Object.keys(FIELD_TYPE_LABELS) as FieldType[]).map((t) => (
            <option key={t} value={t}>{FIELD_TYPE_LABELS[t]}</option>
          ))}
        </select>
        {/* Required toggle */}
        {!isComputed && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6b665c', cursor: 'pointer', whiteSpace: 'nowrap' }}>
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => onChange({ ...field, required: e.target.checked })}
              style={{ cursor: 'pointer' }}
            />
            Required
          </label>
        )}
        {/* Remove */}
        <button
          onClick={onRemove}
          title="Remove field"
          style={{
            background: 'transparent',
            border: 'none',
            color: '#9e998f',
            cursor: 'pointer',
            fontSize: 16,
            padding: '2px 6px',
            lineHeight: 1,
            borderRadius: 4,
          }}
          onMouseOver={(e) => (e.currentTarget.style.color = '#991b1b')}
          onMouseOut={(e) => (e.currentTarget.style.color = '#9e998f')}
        >
          ✕
        </button>
      </div>

      {/* Auto-computed badge */}
      {isComputed && (
        <div style={{ fontSize: 12, color: '#1e3a8a', background: '#dbeafe', borderRadius: 6, padding: '4px 10px', display: 'inline-block' }}>
          ⚡ Auto-populated at report generation time — no user input needed
        </div>
      )}

      {/* Placeholder input for non-computed fields */}
      {!isComputed && (
        <input
          type="text"
          value={field.placeholder ?? ''}
          placeholder="Placeholder hint (optional)"
          onChange={(e) => onChange({ ...field, placeholder: e.target.value })}
          style={{
            padding: '6px 10px',
            border: '1px solid #e4e0d8',
            borderRadius: 7,
            fontSize: 12,
            fontFamily: 'inherit',
            background: '#fff',
            color: '#6b665c',
            outline: 'none',
            marginLeft: 28,
          }}
        />
      )}

      {/* Options for select type */}
      {field.type === 'select' && (
        <div style={{ marginLeft: 28 }}>
          <div style={{ fontSize: 12, color: '#6b665c', marginBottom: 4 }}>
            Options (one per line):
          </div>
          <textarea
            value={(field.options ?? []).join('\n')}
            onChange={(e) =>
              onChange({
                ...field,
                options: e.target.value.split('\n').filter((o) => o.trim() !== ''),
              })
            }
            rows={3}
            placeholder={'In Progress\nReview\nApproved\nRejected'}
            style={{
              width: '100%',
              padding: '7px 10px',
              border: '1px solid #e4e0d8',
              borderRadius: 7,
              fontSize: 12,
              fontFamily: 'inherit',
              background: '#fff',
              color: '#1a1814',
              resize: 'vertical',
              outline: 'none',
            }}
          />
        </div>
      )}
    </div>
  );
}
