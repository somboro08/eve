import type { CSSProperties } from 'react';
import type { FormConfig, FormField } from '@/app/formbuilder/types/form-types';

export const NON_QUESTION_TYPES = ['section', 'divider', 'html', 'calculation'] as const;

export function safeHex(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const color = value.trim();
  if (/^#[\da-f]{6}$/i.test(color)) return color;
  if (/^#[\da-f]{3}$/i.test(color)) return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`;
  return fallback;
}

function luminance(hex: string): number {
  const c = safeHex(hex, '#000000').slice(1);
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Texte blanc ou quasi noir selon la couleur de fond (contraste lisible). */
export function inkOn(background: string): string {
  return luminance(background) > 0.45 ? '#1f1d2e' : '#ffffff';
}

/** Nettoie le HTML éventuel des champs texte. */
export function displayText(value: unknown): string {
  return String(value ?? '')
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<\/(?:p|div|li|h[1-6])\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

/** Variables CSS appliquées au conteneur du formulaire (couleur de marque + rayon). */
export function formVars(style?: Partial<FormConfig['style']>): CSSProperties {
  const accent = safeHex(style?.primaryColor, '#5B3FD9');
  const radius = Number.parseInt(String(style?.borderRadius ?? '12'), 10);
  return {
    ['--gf-accent' as string]: accent,
    ['--gf-accent-ink' as string]: inkOn(accent),
    ['--gf-radius' as string]: `${Number.isFinite(radius) ? Math.min(Math.max(radius, 6), 16) : 12}px`,
  } as CSSProperties;
}

export function isEmptyValue(field: FormField, value: any): boolean {
  if (['file', 'image'].includes(field.type)) return !value?.url;
  return value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
}

/** Valide les champs visibles d'une étape. Renvoie { idDuChamp: message }. */
export function validateFields(fields: FormField[], data: Record<string, any>): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    if ((NON_QUESTION_TYPES as readonly string[]).includes(field.type)) continue;
    const value = data[field.id];
    if (isEmptyValue(field, value)) {
      if (field.required) errors[field.id] = 'Cette question est obligatoire.';
      continue;
    }
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
      errors[field.id] = 'Saisissez une adresse e-mail valide.';
    }
    if (field.type === 'url') {
      try { new URL(String(value)); } catch { errors[field.id] = 'Saisissez une adresse web valide (https://…).'; }
    }
  }
  return errors;
}
