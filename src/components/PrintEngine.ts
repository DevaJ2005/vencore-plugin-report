// ===================================================================
// Report Plugin — Print Engine
// Pure functions for building and opening the PDF print window.
// ===================================================================

import type { ReportTemplate, TemplateField } from '../types';

function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatFieldValue(field: TemplateField, rawValue: string): string {
  if (!rawValue) return '—';
  if (field.type === 'currency') {
    const num = parseFloat(rawValue);
    if (!isNaN(num)) {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
    }
  }
  return escapeHtml(rawValue);
}

export function buildReportHTML(
  template: ReportTemplate,
  values: Record<string, string>,
): string {
  const regularFields = template.fields.filter(
    (f) => f.type !== 'deal_total' && f.type !== 'contact_count',
  );
  const computedFields = template.fields.filter(
    (f) => f.type === 'deal_total' || f.type === 'contact_count',
  );

  const fieldRows = regularFields
    .map(
      (f) => `
      <tr>
        <th>${escapeHtml(f.label)}</th>
        <td>${formatFieldValue(f, values[f.id] ?? '')}</td>
      </tr>`,
    )
    .join('');

  const computedRows = computedFields
    .map(
      (f) => `
      <tr>
        <th>${escapeHtml(f.label)} <span class="auto-badge">auto</span></th>
        <td><strong>${formatFieldValue(f, values[f.id] ?? '')}</strong></td>
      </tr>`,
    )
    .join('');

  return `
    <h2>${escapeHtml(template.name)}</h2>
    ${template.description ? `<p class="description">${escapeHtml(template.description)}</p>` : ''}
    ${template.category ? `<p class="category">Category: <strong>${escapeHtml(template.category)}</strong></p>` : ''}

    <table>
      ${fieldRows}
      ${computedRows}
    </table>
  `;
}

export function openPrintWindow(htmlContent: string, title: string): void {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    console.error('[Report Plugin] Failed to open print window. Popups may be blocked.');
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <title>${escapeHtml(title)}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Instrument+Serif&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; }
          body {
            font-family: 'DM Sans', Helvetica, Arial, sans-serif;
            margin: 0;
            padding: 48px;
            color: #1a1814;
            line-height: 1.6;
            background: #fff;
          }
          h1 {
            font-family: 'Instrument Serif', Georgia, serif;
            font-size: 32px;
            color: #1a1814;
            margin: 0 0 6px;
            font-weight: 400;
          }
          h2 {
            font-family: 'Instrument Serif', Georgia, serif;
            font-size: 22px;
            color: #1a1814;
            margin: 32px 0 12px;
            font-weight: 400;
          }
          .header {
            border-bottom: 2px solid #e4e0d8;
            padding-bottom: 24px;
            margin-bottom: 32px;
          }
          .header-meta {
            font-size: 13px;
            color: #6b665c;
            margin: 0;
          }
          .description { color: #6b665c; font-size: 14px; margin: 0 0 8px; }
          .category { color: #9e998f; font-size: 13px; margin: 0 0 20px; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 16px 0;
            font-size: 14px;
          }
          th, td {
            text-align: left;
            padding: 10px 14px;
            border-bottom: 1px solid #e4e0d8;
            vertical-align: top;
          }
          th {
            color: #6b665c;
            font-weight: 500;
            background: #f7f6f2;
            width: 35%;
            font-size: 13px;
          }
          td { color: #1a1814; }
          .auto-badge {
            display: inline-block;
            font-size: 10px;
            background: #dbeafe;
            color: #1e3a8a;
            border-radius: 4px;
            padding: 1px 5px;
            font-family: 'DM Sans', sans-serif;
            font-weight: 500;
            vertical-align: middle;
            margin-left: 4px;
          }
          .footer {
            margin-top: 60px;
            padding-top: 20px;
            border-top: 1px solid #e4e0d8;
            font-size: 12px;
            color: #9e998f;
            text-align: center;
          }
          @media print {
            body { padding: 0; }
            @page { margin: 1.5cm; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${escapeHtml(title)}</h1>
          <p class="header-meta">Generated on ${new Date().toLocaleString()}</p>
        </div>

        ${htmlContent}

        <div class="footer">
          Generated securely by Vencore Report Maker &middot; ${new Date().getFullYear()}
        </div>

        <script>
          window.onload = () => { setTimeout(() => { window.print(); }, 300); };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
