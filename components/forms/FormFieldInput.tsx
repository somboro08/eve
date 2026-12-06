'use client';

import { useState } from 'react';
import { Check, ChevronDown, Loader2, Star, UploadCloud } from 'lucide-react';
import type { FormField } from '@/app/formbuilder/types/form-types';
import { displayText } from './form-utils';

export type UploadFn = (file: File, field: FormField) => Promise<{ name: string; url: string }>;

interface Props {
  field: FormField;
  value: any;
  onChange: (fieldId: string, value: any) => void;
  inputId: string;
  labelId: string;
  invalid?: boolean;
  describedBy?: string;
  onUpload?: UploadFn;
}

const range = (min: number, max: number) =>
  Array.from({ length: Math.max(1, max - min + 1) }, (_, i) => min + i);

/** Saisie d'une question — un seul rendu pour l'éditeur (aperçu) et la page publique. */
export default function FormFieldInput({ field, value, onChange, inputId, labelId, invalid, describedBy, onUpload }: Props) {
  const common = {
    id: inputId,
    'aria-invalid': invalid || undefined,
    'aria-describedby': describedBy,
  } as const;

  switch (field.type) {
    case 'text':
    case 'email':
    case 'phone':
    case 'url':
    case 'number':
    case 'address':
      return (
        <input
          {...common}
          className="gf-input"
          type={field.type === 'phone' ? 'tel' : field.type === 'address' ? 'text' : field.type}
          inputMode={field.type === 'phone' ? 'tel' : field.type === 'number' ? 'decimal' : undefined}
          placeholder={field.placeholder || 'Votre réponse'}
          value={value ?? ''}
          onChange={(e) => onChange(field.id, e.target.value)}
        />
      );

    case 'date':
    case 'time':
    case 'datetime':
      return (
        <input
          {...common}
          className="gf-input gf-input--box"
          type={field.type === 'datetime' ? 'datetime-local' : field.type}
          value={value ?? ''}
          onChange={(e) => onChange(field.id, e.target.value)}
        />
      );

    case 'textarea':
      return (
        <textarea
          {...common}
          className="gf-input gf-textarea"
          rows={field.advanced?.rows ?? 4}
          placeholder={field.placeholder || 'Votre réponse'}
          value={value ?? ''}
          onChange={(e) => onChange(field.id, e.target.value)}
        />
      );

    case 'select':
      return (
        <div className="gf-select">
          <select {...common} className="gf-input gf-input--box" value={value ?? ''} onChange={(e) => onChange(field.id, e.target.value)}>
            <option value="">{field.placeholder || 'Choisir'}</option>
            {field.options?.map((o, i) => (
              <option key={`${o.value}-${i}`} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown aria-hidden size={20} />
        </div>
      );

    case 'radio':
      return (
        <div role="radiogroup" aria-labelledby={labelId} aria-describedby={describedBy} className="gf-choices">
          {field.options?.map((o, i) => (
            <label key={`${o.value}-${i}`} className="gf-choice">
              <input type="radio" name={field.id} checked={value === o.value} onChange={() => onChange(field.id, o.value)} />
              <span className="gf-mark" aria-hidden />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      );

    case 'checkbox': {
      const current: string[] = Array.isArray(value) ? value : [];
      return (
        <div role="group" aria-labelledby={labelId} aria-describedby={describedBy} className="gf-choices">
          {field.options?.map((o, i) => {
            const checked = current.includes(o.value);
            return (
              <label key={`${o.value}-${i}`} className="gf-choice">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onChange(field.id, checked ? current.filter((v) => v !== o.value) : [...current, o.value])}
                />
                <span className="gf-mark gf-mark--box" aria-hidden><Check strokeWidth={3} /></span>
                <span>{o.label}</span>
              </label>
            );
          })}
        </div>
      );
    }

    case 'rating': {
      const max = Math.min(field.advanced?.max ?? 5, 10);
      const score = Number(value) || 0;
      return (
        <div role="group" aria-labelledby={labelId} className="gf-stars">
          {range(1, max).map((n) => (
            <button key={n} type="button" aria-label={`${n} sur ${max}`} aria-pressed={score === n} data-on={n <= score} onClick={() => onChange(field.id, n)}>
              <Star size={32} fill={n <= score ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
      );
    }

    case 'scale': {
      const min = field.advanced?.min ?? 1;
      const max = Math.min(field.advanced?.max ?? 5, 10);
      return (
        <div role="group" aria-labelledby={labelId} className="gf-scale">
          {range(min, max).map((n) => (
            <button key={n} type="button" aria-pressed={Number(value) === n} onClick={() => onChange(field.id, n)}>{n}</button>
          ))}
        </div>
      );
    }

    case 'file':
    case 'image':
      return <FileInput field={field} value={value} onChange={onChange} inputId={inputId} onUpload={onUpload} describedBy={describedBy} />;

    case 'signature':
      return (
        <input {...common} className="gf-input gf-input--signature" type="text" placeholder="Saisissez votre nom pour signer"
          value={value ?? ''} onChange={(e) => onChange(field.id, e.target.value)} />
      );

    case 'calculation':
      return <output className="gf-input gf-input--box gf-output">{value ?? field.defaultValue ?? '—'}</output>;

    default:
      return <p className="gf-help">Ce type de question n’est pas encore disponible.</p>;
  }
}

function FileInput({ field, value, onChange, inputId, onUpload, describedBy }: Pick<Props, 'field' | 'value' | 'onChange' | 'inputId' | 'onUpload' | 'describedBy'>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const accept = field.type === 'image'
    ? 'image/jpeg,image/png,image/gif,image/webp'
    : field.advanced?.accept || '.pdf,image/jpeg,image/png,image/gif,image/webp';

  const handle = async (file?: File) => {
    if (!file) return;
    setError('');
    if (!onUpload) { onChange(field.id, { name: file.name, url: '' }); return; }
    setBusy(true);
    try {
      onChange(field.id, await onUpload(file, field));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Le fichier n’a pas pu être envoyé.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label className="gf-drop" htmlFor={inputId}>
        {busy ? <Loader2 className="animate-spin" size={28} /> : <UploadCloud size={28} aria-hidden />}
        <strong>{busy ? 'Envoi en cours…' : value?.name ? displayText(value.name) : 'Ajouter un fichier'}</strong>
        <span>{value?.name ? 'Appuyez pour le remplacer' : field.type === 'image' ? 'Image JPG, PNG, GIF ou WebP' : 'PDF ou image'}</span>
      </label>
      <input id={inputId} className="gf-sr" type="file" accept={accept} aria-describedby={describedBy} onChange={(e) => handle(e.target.files?.[0])} />
      {error && <p role="alert" className="gf-error">{error}</p>}
    </div>
  );
}
