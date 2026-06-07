// ===================================================================
// TemplateForm — Create / Edit a report template
// ===================================================================
import { useState, useEffect } from '../react';
import type { VencoreAPI, ReportTemplate, TemplateField } from '../types';
import { FieldRow } from './FieldRow';

type Mode = 'create' | 'edit';

interface Props {
  vAPI: VencoreAPI;
  mode: Mode;
  templateId?: string;
  onSaved: () => void;
  onCancel: () => void;
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

function emptyField(): TemplateField {
  return {
    id: generateId(),
    label: '',
    type: 'text',
    required: false,
    placeholder: '',
  };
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

export function TemplateForm({ vAPI, mode, templateId, onSaved, onCancel }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [fields, setFields] = useState<TemplateField[]>([emptyField()]);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(mode === 'edit');

  // Load existing template when editing
  useEffect(() => {
    if (mode !== 'edit' || !templateId) return;
    setLoadingTemplate(true);
    vAPI.table('report_templates').get(templateId).then((row) => {
      if (!row) { setLoadError('Template not found.'); return; }
      const tpl = row as unknown as ReportTemplate;
      setName(tpl.name ?? '');
      setDescription(tpl.description ?? '');
      setCategory(tpl.category ?? '');
      const rawFields = Array.isArray(tpl.fields) ? tpl.fields : [];
      setFields(rawFields.length > 0 ? rawFields : [emptyField()]);
    }).catch(() => setLoadError('Failed to load template.')).finally(() => setLoadingTemplate(false));
  }, [mode, templateId]);

  const addField = () => setFields((prev) => [...prev, emptyField()]);

  const updateField = (index: number, updated: TemplateField) => {
    setFields((prev) => prev.map((f, i) => (i === index ? updated : f)));
  };

  const removeField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!name.trim()) { vAPI.toast('Template name is required.', 'error'); return; }
    const validFields = fields.filter((f) => f.label.trim() !== '');
    if (validFields.length === 0) { vAPI.toast('Add at least one field.', 'error'); return; }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        description: description.trim() || null,
        category: category.trim() || null,
        fields: JSON.stringify(validFields),
        updated_at: new Date().toISOString(),
      };

      if (mode === 'create') {
        await vAPI.table('report_templates').insert(payload);
        vAPI.toast('Template created!', 'success');
      } else if (templateId) {
        await vAPI.table('report_templates').update(templateId, payload);
        vAPI.toast('Template updated!', 'success');
      }
      onSaved();
    } catch (e) {
      console.error(e);
      vAPI.toast('Failed to save template. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loadingTemplate) {
    return (
      <div style={{ padding: 32, textAlign: 'center', color: '#9e998f', fontSize: 14 }}>
        Loading template…
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ padding: 32, textAlign: 'center', color: '#991b1b', fontSize: 14 }}>
        {loadError}
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'DM Sans', -apple-system, sans-serif", maxWidth: 720, margin: '0 auto', padding: '0 0 32px' }}>
      {/* Page header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <button
          onClick={onCancel}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#6b665c', padding: '0 4px', lineHeight: 1 }}
          title="Back"
        >
          ←
        </button>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: '#1a1814' }}>
          {mode === 'create' ? 'New Template' : 'Edit Template'}
        </h2>
      </div>

      {/* Meta section */}
      <div style={{ background: '#fff', border: '1px solid #e4e0d8', borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ fontWeight: 600, fontSize: 13, color: '#6b665c', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 16 }}>
          Template Details
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#1a1814', marginBottom: 5 }}>
              Template Name <span style={{ color: '#991b1b' }}>*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Requirement Analysis Report"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#1a1814', marginBottom: 5 }}>
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Requirements, Deal Review, HR, Finance…"
              style={inputStyle}
            />
            <div style={{ fontSize: 12, color: '#9e998f', marginTop: 4 }}>
              Free-text — most-generated templates are shown first.
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#1a1814', marginBottom: 5 }}>
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this template used for?"
              rows={2}
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>
        </div>
      </div>

      {/* Fields section */}
      <div style={{ background: '#fff', border: '1px solid #e4e0d8', borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: '#6b665c', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Fields ({fields.length})
          </div>
          <button
            onClick={addField}
            style={{
              background: '#f7f6f2',
              border: '1px solid #e4e0d8',
              borderRadius: 8,
              padding: '6px 14px',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'inherit',
              color: '#1a1814',
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = '#e4e0d8')}
            onMouseOut={(e) => (e.currentTarget.style.background = '#f7f6f2')}
          >
            + Add Field
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {fields.map((field, i) => (
            <FieldRow
              key={field.id}
              field={field}
              index={i}
              onChange={(updated) => updateField(i, updated)}
              onRemove={() => removeField(i)}
            />
          ))}
        </div>

        {fields.length === 0 && (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#9e998f', fontSize: 13 }}>
            No fields yet. Click <strong>+ Add Field</strong> to get started.
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <button
          onClick={onCancel}
          style={{
            background: '#f7f6f2',
            border: '1px solid #e4e0d8',
            borderRadius: 8,
            padding: '9px 20px',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'inherit',
            color: '#1a1814',
          }}
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            background: saving ? '#6b665c' : '#1a1814',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '9px 24px',
            fontSize: 14,
            fontWeight: 500,
            cursor: saving ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            transition: 'opacity 0.15s',
          }}
        >
          {saving ? 'Saving…' : mode === 'create' ? 'Create Template' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
