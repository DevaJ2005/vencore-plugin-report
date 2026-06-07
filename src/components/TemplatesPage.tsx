// ===================================================================
// TemplatesPage — list, edit, delete templates; create new
// ===================================================================
import { useState, useEffect, useCallback } from '../react';
import type { VencoreAPI, ReportTemplate } from '../types';
import { TemplateCard } from './TemplateCard';
import { TemplateForm } from './TemplateForm';

interface Props {
  vAPI: VencoreAPI;
  onBack: () => void;
  onGenerate: (templateId: string) => void;
}

type View = 'list' | 'create' | 'edit';

export function TemplatesPage({ vAPI, onBack, onGenerate }: Props) {
  const [view, setView] = useState<View>('list');
  const [editTemplateId, setEditTemplateId] = useState<string | null>(null);
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTemplates = useCallback(() => {
    setLoading(true);
    vAPI.table('report_templates')
      .list({ orderBy: 'gen_count', order: 'desc' })
      .then((rows) => {
        setTemplates(
          (rows as unknown as ReportTemplate[]).map((r) => ({
            ...r,
            fields: typeof (r.fields as unknown) === 'string'
              ? JSON.parse(r.fields as unknown as string)
              : r.fields ?? [],
          })),
        );
      })
      .catch(() => vAPI.toast('Failed to load templates.', 'error'))
      .finally(() => setLoading(false));
  }, [vAPI]);

  useEffect(() => { loadTemplates(); }, [loadTemplates]);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete template "${name}"? This cannot be undone.`)) return;
    try {
      await vAPI.table('report_templates').delete(id);
      vAPI.toast('Template deleted.', 'success');
      loadTemplates();
    } catch {
      vAPI.toast('Failed to delete template.', 'error');
    }
  };

  if (view === 'create') {
    return (
      <TemplateForm
        vAPI={vAPI}
        mode="create"
        onSaved={() => { setView('list'); loadTemplates(); }}
        onCancel={() => setView('list')}
      />
    );
  }

  if (view === 'edit' && editTemplateId) {
    return (
      <TemplateForm
        vAPI={vAPI}
        mode="edit"
        templateId={editTemplateId}
        onSaved={() => { setView('list'); loadTemplates(); }}
        onCancel={() => setView('list')}
      />
    );
  }

  return (
    <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", padding: '0 0 40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={onBack}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#6b665c', padding: '0 4px', lineHeight: 1 }}
          >
            ←
          </button>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: '#1a1814' }}>
            Report Templates
          </h2>
          {!loading && (
            <span style={{ fontSize: 13, color: '#9e998f', marginTop: 1 }}>
              {templates.length} template{templates.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <button
          onClick={() => setView('create')}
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

      {/* List */}
      {loading ? (
        <div style={{ textAlign: 'center', color: '#9e998f', padding: 40, fontSize: 14 }}>Loading…</div>
      ) : templates.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '48px 24px',
          background: '#f7f6f2',
          borderRadius: 12,
          border: '1px dashed #e4e0d8',
          color: '#9e998f',
          fontSize: 14,
        }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>📋</div>
          <div style={{ fontWeight: 500, marginBottom: 6 }}>No templates yet</div>
          <div>Create your first template to get started.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {templates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              onGenerate={() => onGenerate(tpl.id)}
              onEdit={() => { setEditTemplateId(tpl.id); setView('edit'); }}
              onDelete={() => handleDelete(tpl.id, tpl.name)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
