// ===================================================================
// GeneratePage — fill template fields and generate a PDF report
// ===================================================================
import { useState, useEffect } from '../react';
import type { VencoreAPI, ReportTemplate, TemplateField } from '../types';
import { buildReportHTML, openPrintWindow } from './PrintEngine';

interface Props {
  vAPI: VencoreAPI;
  templateId: string;
  onBack: () => void;
  onGenerated: () => void;
}

interface Deal {
  value?: number;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  border: '1px solid #e4e0d8',
  borderRadius: 8,
  fontSize: 14,
  fontFamily: 'inherit',
  background: '#fff',
  color: '#1a1814',
  outline: 'none',
  boxSizing: 'border-box',
};

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: TemplateField;
  value: string;
  onChange: (v: string) => void;
}) {
  const isComputed = field.type === 'deal_total' || field.type === 'contact_count';

  if (isComputed) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <input
          type="text"
          value={value || 'Loading…'}
          readOnly
          style={{ ...inputStyle, background: '#f7f6f2', color: '#6b665c', cursor: 'default' }}
        />
        <span style={{
          fontSize: 11, fontWeight: 600, background: '#dbeafe', color: '#1e3a8a',
          borderRadius: 5, padding: '3px 8px', whiteSpace: 'nowrap',
        }}>
          AUTO
        </span>
      </div>
    );
  }

  if (field.type === 'textarea') {
    return (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder ?? ''}
        rows={3}
        required={field.required}
        style={{ ...inputStyle, resize: 'vertical' }}
      />
    );
  }

  if (field.type === 'select') {
    return (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={field.required}
        style={{ ...inputStyle, cursor: 'pointer' }}
      >
        <option value="">Select an option…</option>
        {(field.options ?? []).map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    );
  }

  const typeMap: Partial<Record<TemplateField['type'], string>> = {
    number: 'number',
    currency: 'number',
    date: 'date',
    text: 'text',
  };

  return (
    <input
      type={typeMap[field.type] ?? 'text'}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder ?? (field.type === 'currency' ? '0.00' : '')}
      required={field.required}
      step={field.type === 'currency' ? '0.01' : undefined}
      style={inputStyle}
    />
  );
}

export function GeneratePage({ vAPI, templateId, onBack, onGenerated }: Props) {
  const [template, setTemplate] = useState<ReportTemplate | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [reportTitle, setReportTitle] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      vAPI.table('report_templates').get(templateId),
      vAPI.list('deals') as Promise<Deal[]>,
    ]).then(([row, deals]) => {
      if (!row) return;
      const tpl = row as unknown as ReportTemplate;
      // Parse fields if stored as JSON string
      if (typeof (tpl.fields as unknown) === 'string') {
        try {
          tpl.fields = JSON.parse(tpl.fields as unknown as string) as TemplateField[];
        } catch {
          tpl.fields = [];
        }
      }
      setTemplate(tpl);
      setReportTitle(`${tpl.name} — ${new Date().toLocaleDateString()}`);

      // Pre-populate computed fields
      const init: Record<string, string> = {};
      for (const f of tpl.fields) {
        if (f.type === 'deal_total') {
          const total = (deals as Deal[]).reduce((sum, d) => sum + (d.value ?? 0), 0);
          init[f.id] = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total);
        } else if (f.type === 'contact_count') {
          // Will be populated after contacts fetch (done separately to avoid blocking)
          init[f.id] = '—';
        }
      }
      setValues(init);

      // Fetch contact count separately (non-blocking)
      const hasContactCount = tpl.fields.some((f) => f.type === 'contact_count');
      if (hasContactCount) {
        vAPI.list('contacts').then((contacts) => {
          setValues((prev) => {
            const next = { ...prev };
            for (const f of tpl.fields) {
              if (f.type === 'contact_count') {
                next[f.id] = String((contacts as unknown[]).length);
              }
            }
            return next;
          });
        }).catch(() => {/* non-critical */});
      }
    }).catch((e) => {
      console.error(e);
      vAPI.toast('Failed to load template.', 'error');
    }).finally(() => setLoading(false));
  }, [templateId]);

  const handleGenerate = async () => {
    if (!template) return;

    // Validate required fields
    for (const f of template.fields) {
      const isComputed = f.type === 'deal_total' || f.type === 'contact_count';
      if (f.required && !isComputed && !values[f.id]?.trim()) {
        vAPI.toast(`"${f.label}" is required.`, 'error');
        return;
      }
    }

    setGenerating(true);
    try {
      const html = buildReportHTML(template, values);
      openPrintWindow(html, reportTitle);

      // Save to history
      await vAPI.table('report_history').insert({
        title: reportTitle,
        template_id: template.id,
        target_id: template.id,
        field_values: JSON.stringify(values),
      });

      // Increment gen_count
      await vAPI.table('report_templates').update(template.id, {
        gen_count: (template.gen_count ?? 0) + 1,
        updated_at: new Date().toISOString(),
      });

      vAPI.toast('Report generated successfully!', 'success');
      onGenerated();
    } catch (e) {
      console.error(e);
      vAPI.toast('Failed to generate report.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#9e998f', fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>Loading template…</div>;
  }

  if (!template) {
    return <div style={{ padding: 40, textAlign: 'center', color: '#991b1b', fontSize: 14, fontFamily: "'DM Sans', sans-serif" }}>Template not found.</div>;
  }

  return (
    <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", maxWidth: 680, margin: '0 auto', padding: '0 0 40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <button
          onClick={onBack}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#6b665c', padding: '0 4px', lineHeight: 1 }}
        >
          ←
        </button>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: '#1a1814' }}>Generate Report</h2>
          <div style={{ fontSize: 13, color: '#6b665c', marginTop: 2 }}>Template: {template.name}</div>
        </div>
      </div>

      {/* Report title */}
      <div style={{ background: '#fff', border: '1px solid #e4e0d8', borderRadius: 12, padding: 20, marginBottom: 16 }}>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#1a1814', marginBottom: 6 }}>
          Report Title
        </label>
        <input
          type="text"
          value={reportTitle}
          onChange={(e) => setReportTitle(e.target.value)}
          style={inputStyle}
        />
      </div>

      {/* Fields */}
      <div style={{ background: '#fff', border: '1px solid #e4e0d8', borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#6b665c', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 20 }}>
          Fill in Fields
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {template.fields.map((field) => (
            <div key={field.id}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#1a1814', marginBottom: 6 }}>
                {field.label}
                {field.required && <span style={{ color: '#991b1b', marginLeft: 3 }}>*</span>}
              </label>
              <FieldInput
                field={field}
                value={values[field.id] ?? ''}
                onChange={(v) => setValues((prev) => ({ ...prev, [field.id]: v }))}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={generating}
        style={{
          width: '100%',
          background: generating ? '#6b665c' : '#1a1814',
          color: '#fff',
          border: 'none',
          borderRadius: 10,
          padding: '13px 24px',
          fontSize: 15,
          fontWeight: 600,
          cursor: generating ? 'not-allowed' : 'pointer',
          fontFamily: 'inherit',
          transition: 'opacity 0.15s',
        }}
        onMouseOver={(e) => { if (!generating) e.currentTarget.style.opacity = '0.85'; }}
        onMouseOut={(e) => { e.currentTarget.style.opacity = '1'; }}
      >
        {generating ? 'Generating…' : '📄 Generate & Print PDF'}
      </button>
    </div>
  );
}
