// ===================================================================
// Report Plugin — Shared Types
// ===================================================================
import type React from 'react';

export type FieldType =
  | 'text'
  | 'number'
  | 'currency'
  | 'date'
  | 'textarea'
  | 'select'
  | 'deal_total'
  | 'contact_count';

export interface TemplateField {
  /** Client-generated unique id for keying React lists */
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
  /** Only for 'select' type */
  options?: string[];
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  fields: TemplateField[];
  gen_count: number;
  created_at: string;
  updated_at: string;
}

export interface HistoryRecord {
  id: string;
  title: string;
  template_id: string | null;
  target_id: string;
  field_values: Record<string, string> | null;
  created_at: string;
}

/** Shape of the vAPI object injected by PluginRuntimeContext */
export interface VencoreAPI {
  registerPage(path: string, component: React.ComponentType): void;
  registerWidget(id: string, component: React.ComponentType): void;
  registerPanel(recordType: string, id: string, component: React.ComponentType): void;
  toast(message: string, type?: 'success' | 'error' | 'info' | 'warning'): void;
  navigate(path: string): void;
  list(resource: string, filter?: unknown): Promise<unknown[]>;
  table(name: string): {
    list(opts?: {
      where?: Record<string, unknown>;
      orderBy?: string;
      order?: 'asc' | 'desc';
      limit?: number;
      offset?: number;
    }): Promise<Record<string, unknown>[]>;
    get(id: string): Promise<Record<string, unknown> | null>;
    insert(data: Record<string, unknown>): Promise<Record<string, unknown> | null>;
    update(id: string, data: Record<string, unknown>): Promise<Record<string, unknown> | null>;
    delete(id: string): Promise<boolean>;
  };
}
