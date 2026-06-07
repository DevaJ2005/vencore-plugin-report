// ===================================================================
// ReportsPage — main /reports page: template grid + history
// ===================================================================
import { useState, useEffect, useCallback } from '../react';
import type { VencoreAPI, ReportTemplate, HistoryRecord } from '../types';
import { TemplateCard } from './TemplateCard';
import { HistoryCard } from './HistoryCard';
import { TemplatesPage } from './TemplatesPage';
import { TemplateForm } from './TemplateForm';
import { GeneratePage } from './GeneratePage';
import { buildReportHTML, openPrintWindow } from './PrintEngine';

type View = 'main' | 'templates' | 'create-template' | 'edit-template' | 'generate';

interface Props {
  vAPI: VencoreAPI;
}

export function ReportsPage({ vAPI }: Props) {
  const [view, setView] = useState<View>('main');
  const [generateTemplateId, setGenerateTemplateId] = useState<string | null>(null);
  const [editTemplateId, setEditTemplateId] = useState<string | null>(null);
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const loadData = useCallback(() => {
    setLoadingTemplates(true);
    setLoadingHistory(true);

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
      .catch(() => vAPI.toast('Failed to load templates.', 'error'))
      .finally(() => setLoadingTemplates(false));

    vAPI.table('report_history')
      .list({ orderBy: 'created_at', order: 'desc', limit: 10 })
      .then((rows) => {
        setHistory(
          (rows as unknown as HistoryRecord[]).map((r) => ({
            ...r,
            field_values: typeof r.field_values === 'string'
              ? (() => { try { return JSON.parse(r.field_values as unknown as string); } catch { return null; } })()
              : r.field_values,
          })),
        );
      })
      .catch(() => {/* history is non-critical */})
      .finally(() => setLoadingHistory(false));
  }, [vAPI]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleReprint = (record: HistoryRecord) => {
    const tpl = templates.find((t) => t.id === record.template_id);
    if (!tpl || !record.field_values) {
      vAPI.toast('Cannot reprint — original data not available.', 'error');
      return;
    }
    const html = buildReportHTML(tpl, record.field_values);
    openPrintWindow(html, record.title);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete template "${name}"? This cannot be undone.`)) return;
    try {
      await vAPI.table('report_templates').delete(id);
      vAPI.toast('Template deleted.', 'success');
      loadData();
    } catch {
      vAPI.toast('Failed to delete.', 'error');
    }
  };

  // ── Sub-views ────────────────────────────────────────────────────
  if (view === 'templates') {
    return (
      <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", padding: 32, background: '#f7f6f2', minHeight: '100%' }}>
        <TemplatesPage
          vAPI={vAPI}
          onBack={() => { setView('main'); loadData(); }}
          onGenerate={(id) => { setGenerateTemplateId(id); setView('generate'); }}
        />
      </div>
    );
  }

  if (view === 'create-template') {
    return (
      <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", padding: 32, background: '#f7f6f2', minHeight: '100%' }}>
        <TemplateForm
          vAPI={vAPI}
          mode="create"
          onSaved={() => { setView('main'); loadData(); }}
          onCancel={() => setView('main')}
        />
      </div>
    );
  }

  if (view === 'edit-template' && editTemplateId) {
    return (
      <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", padding: 32, background: '#f7f6f2', minHeight: '100%' }}>
        <TemplateForm
          vAPI={vAPI}
          mode="edit"
          templateId={editTemplateId}
          onSaved={() => { setView('main'); loadData(); }}
          onCancel={() => setView('main')}
        />
      </div>
    );
  }

  if (view === 'generate' && generateTemplateId) {
    return (
      <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", padding: 32, background: '#f7f6f2', minHeight: '100%' }}>
        <GeneratePage
          vAPI={vAPI}
          templateId={generateTemplateId}
          onBack={() => setView('main')}
          onGenerated={() => { setView('main'); loadData(); }}
        />
      </div>
    );
  }

  // ── Main view ────────────────────────────────────────────────────
  const templateMap = new Map(templates.map((t) => [t.id, t]));

  return (
    <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", padding: 32, background: '#f7f6f2', minHeight: '100%' }}>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#1a1814', fontFamily: "'DM Sans', sans-serif" }}>
          Reports
        </h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setView('templates')}
            style={{
              background: '#fff',
              color: '#1a1814',
              border: '1px solid #e4e0d8',
              borderRadius: 8,
              padding: '8px 16px',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = '#f0ede6')}
            onMouseOut={(e) => (e.currentTarget.style.background = '#fff')}
          >
            Manage Templates
          </button>
          <button
            onClick={() => setView('create-template')}
            style={{
              background: '#1a1814',
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              padding: '8px 18px',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
            onMouseOver={(e) => (e.currentTarget.style.opacity = '0.85')}
            onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
          >
            + New Template
          </button>
        </div>
      </div>
      <p style={{ margin: '0 0 32px', fontSize: 14, color: '#6b665c' }}>
        Generate printable PDF reports from your workspace data using custom templates.
      </p>

      {/* Templates section */}
      <section style={{ marginBottom: 40 }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#6b665c', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>
          Templates
        </div>
        {loadingTemplates ? (
          <div style={{ color: '#9e998f', fontSize: 14, padding: '16px 0' }}>Loading…</div>
        ) : templates.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '48px 24px',
            background: '#fff',
            borderRadius: 12,
            border: '1px dashed #e4e0d8',
          }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>📋</div>
            <div style={{ fontWeight: 600, fontSize: 15, color: '#1a1814', marginBottom: 6 }}>No templates yet</div>
            <div style={{ fontSize: 13, color: '#6b665c', marginBottom: 20 }}>
              Create a template to define the fields for your reports.
            </div>
            <button
              onClick={() => setView('create-template')}
              style={{
                background: '#1a1814',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '10px 22px',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Create First Template
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {templates.map((tpl) => (
              <TemplateCard
                key={tpl.id}
                template={tpl}
                onGenerate={() => { setGenerateTemplateId(tpl.id); setView('generate'); }}
                onEdit={() => { setEditTemplateId(tpl.id); setView('edit-template'); }}
                onDelete={() => handleDelete(tpl.id, tpl.name)}
              />
            ))}
          </div>
        )}
      </section>

      {/* History section */}
      <section>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#6b665c', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>
          Recent Reports
        </div>
        {loadingHistory ? (
          <div style={{ color: '#9e998f', fontSize: 14, padding: '8px 0' }}>Loading…</div>
        ) : history.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '32px 24px',
            background: '#fff',
            borderRadius: 10,
            border: '1px solid #e4e0d8',
            color: '#9e998f',
            fontSize: 13,
          }}>
            No reports generated yet. Generate your first report from a template above.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {history.map((rec) => (
              <HistoryCard
                key={rec.id}
                record={rec}
                templateName={rec.template_id ? templateMap.get(rec.template_id)?.name : undefined}
                onReprint={() => handleReprint(rec)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
