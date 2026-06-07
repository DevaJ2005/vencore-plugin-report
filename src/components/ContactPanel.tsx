// ===================================================================
// ContactPanel — sidebar panel on contact detail page
// Shows template picker and generates a contact report
// ===================================================================
import { useState, useEffect } from '../react';
import type { VencoreAPI, ReportTemplate } from '../types';
import { buildReportHTML, openPrintWindow } from './PrintEngine';

interface Props {
  vAPI: VencoreAPI;
}

interface Contact {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
}

export function ContactPanel({ vAPI }: Props) {
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    vAPI.table('report_templates')
      .list({ orderBy: 'gen_count', order: 'desc' })
      .then((rows) => {
        setTemplates(
          (rows as unknown as ReportTemplate[]).map((r) => ({
            ...r,
            fields: typeof (r.fields as unknown) === 'string'
              ? (() => { try { return JSON.parse(r.fields as unknown as string); } catch { return []; } })()
              : r.fields ?? [],
          })),
        );
      })
      .catch(() => {/* non-critical */})
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = async () => {
    if (!selectedId) { vAPI.toast('Select a template first.', 'error'); return; }
    const tpl = templates.find((t) => t.id === selectedId);
    if (!tpl) return;

    setGenerating(true);
    try {
      // Fetch the most recent contact as context (panel doesn't pass record_id in current shim)
      const contacts = await vAPI.list('contacts', { limit: 1 }) as Contact[];
      const contact = contacts[0] ?? {};
      const deals = await vAPI.list('deals') as Array<{ value?: number }>;

      // Auto-fill computed fields; leave others blank for quick report
      const values: Record<string, string> = {};
      for (const f of tpl.fields) {
        if (f.type === 'deal_total') {
          const total = deals.reduce((s, d) => s + (d.value ?? 0), 0);
          values[f.id] = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total);
        } else if (f.type === 'contact_count') {
          values[f.id] = '1';
        } else if (f.label.toLowerCase().includes('name') && contact.name) {
          values[f.id] = contact.name;
        } else if (f.label.toLowerCase().includes('email') && contact.email) {
          values[f.id] = contact.email;
        }
      }

      const html = buildReportHTML(tpl, values);
      const title = `${tpl.name} — ${contact.name ?? 'Contact'}`;
      openPrintWindow(html, title);

      await vAPI.table('report_history').insert({
        title,
        template_id: tpl.id,
        target_id: contact.id ?? 'contact',
        field_values: JSON.stringify(values),
      });

      vAPI.toast('Report generated!', 'success');
    } catch (e) {
      console.error(e);
      vAPI.toast('Failed to generate report.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div style={{ padding: 16, fontFamily: "'DM Sans', -apple-system, sans-serif", background: '#fff', borderRadius: 10, border: '1px solid #e4e0d8' }}>
      <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1814', marginBottom: 10 }}>
        Generate Report
      </div>
      <p style={{ fontSize: 13, color: '#6b665c', margin: '0 0 14px', lineHeight: 1.5 }}>
        Select a template to generate a printable PDF for this contact.
      </p>

      {loading ? (
        <div style={{ fontSize: 13, color: '#9e998f' }}>Loading templates…</div>
      ) : templates.length === 0 ? (
        <div style={{ fontSize: 13, color: '#9e998f' }}>
          No templates yet. Create one in the Reports page.
        </div>
      ) : (
        <>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: '1px solid #e4e0d8',
              borderRadius: 7,
              fontSize: 13,
              fontFamily: 'inherit',
              background: '#f7f6f2',
              color: '#1a1814',
              marginBottom: 12,
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <option value="">Select a template…</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          <button
            onClick={handleGenerate}
            disabled={generating || !selectedId}
            style={{
              width: '100%',
              background: generating || !selectedId ? '#e4e0d8' : '#1a1814',
              color: generating || !selectedId ? '#9e998f' : '#fff',
              border: 'none',
              borderRadius: 7,
              padding: '9px 12px',
              fontSize: 13,
              fontWeight: 500,
              cursor: generating || !selectedId ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              transition: 'all 0.15s',
            }}
          >
            {generating ? 'Generating…' : 'Generate & Print PDF'}
          </button>
        </>
      )}
    </div>
  );
}
