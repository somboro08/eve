'use client';

import React, { useState, useEffect } from 'react';
import { FormField, LogicOperator } from '../types/form-types';
import { FIELD_EXAMPLES, type FieldExample } from '../data/fieldExamples';
import { 
  Plus, 
  Trash, 
  Save, 
  X, 
  CheckCircle,
  RefreshCw, 
  ChevronDown,
  ChevronUp,
  Zap,
  Settings2,
  LayoutGrid,
  List,
  Settings,
  Sparkles
} from 'lucide-react';

interface FieldConfigPanelProps {
  field: FormField;
  allFields: FormField[];
  onUpdateField: (fieldId: string, updates: Partial<FormField>) => void;
  onClose?: () => void;
}

const FieldConfigPanel: React.FC<FieldConfigPanelProps> = ({ field, allFields, onUpdateField, onClose }) => {
  const [editedField, setEditedField] = useState<FormField>(field);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState<string>('basic');
  const [selectedExample, setSelectedExample] = useState('');

  useEffect(() => {
    setEditedField(field);
    setHasChanges(false);
    setSelectedExample('');
  }, [field]);

  const handleChange = (key: string, value: any) => {
    setEditedField(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const toOptionValue = (label: string, index: number) => {
    const slug = label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    return slug || `option_${index + 1}`;
  };

  const applyExample = (example: FieldExample) => {
    setEditedField(prev => ({
      ...prev,
      label: example.label,
      name: example.name,
      placeholder: example.placeholder ?? '',
      description: example.description ?? prev.description,
      type: example.type ?? prev.type,
      validation: example.validation ? [...example.validation] : prev.validation,
      options: example.options
        ? example.options.map((label, index) => ({
            label,
            value: toOptionValue(label, index),
          }))
        : example.type && example.type !== prev.type
          ? []
          : prev.options,
      advanced: example.advanced ? { ...(prev.advanced || {}), ...example.advanced } : prev.advanced,
    }));
    setHasChanges(true);
    setSelectedExample('');
  };

  const handlePositionChange = (key: string, value: any) => {
    setEditedField(prev => ({
      ...prev,
      position: { ...(prev.position || { x: 0, y: 0, width: 12, order: 0 }), [key]: value }
    }));
    setHasChanges(true);
  };

  const handleLogicChange = (updates: any) => {
    setEditedField(prev => ({
      ...prev,
      logic: { ...(prev.logic || { enabled: false, rules: [], action: 'show', strategy: 'all' }), ...updates }
    }));
    setHasChanges(true);
  };

  const addLogicRule = () => {
    const newRule = { fieldId: '', operator: 'equals' as LogicOperator, value: '' };
    handleLogicChange({ rules: [...(editedField.logic?.rules || []), newRule] });
  };

  const updateLogicRule = (index: number, updates: any) => {
    const newRules = [...(editedField.logic?.rules || [])];
    newRules[index] = { ...newRules[index], ...updates };
    handleLogicChange({ rules: newRules });
  };

  const removeLogicRule = (index: number) => {
    const newRules = (editedField.logic?.rules || []).filter((_, i) => i !== index);
    handleLogicChange({ rules: newRules });
  };

  const handleSave = () => {
    onUpdateField(field.id, editedField);
    setHasChanges(false);
  };

  const toggleAccordion = (id: string) => setActiveAccordion(activeAccordion === id ? '' : id);

  const AccordionItem = ({ id, title, icon: Icon, children }: any) => (
    <div style={{ borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
      <button 
        onClick={() => toggleAccordion(id)}
        style={{ 
          width: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          padding: '1.25rem', 
          background: activeAccordion === id ? 'var(--color-background-secondary)' : 'transparent',
          border: 'none',
          cursor: 'pointer',
          transition: 'background 0.2s'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            padding: '6px', 
            borderRadius: '6px', 
            background: activeAccordion === id ? 'var(--color-background-primary)' : 'var(--color-background-secondary)',
            display: 'flex',
            color: activeAccordion === id ? 'var(--color-text-info)' : 'var(--color-text-tertiary)',
            border: activeAccordion === id ? '0.5px solid var(--color-border-tertiary)' : 'none'
          }}>
            <Icon size={14} strokeWidth={1.5} />
          </div>
          <span style={{ fontSize: '13px', fontWeight: 500, color: activeAccordion === id ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}>
            {title}
          </span>
        </div>
        {activeAccordion === id ? <ChevronUp size={14} color="var(--color-text-info)" /> : <ChevronDown size={14} color="var(--color-text-tertiary)" />}
      </button>
      {activeAccordion === id && (
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {children}
        </div>
      )}
    </div>
  );

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--color-background-primary)' }}>
      {/* Header Module */}
      <div style={{ padding: '1.5rem', borderBottom: '0.5px solid var(--color-border-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div style={{ padding: '6px', background: 'var(--color-background-info)', borderRadius: '6px', display: 'flex' }}>
              <Settings size={16} color="var(--color-text-info)" />
            </div>
            <h3 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)' }}>Propriétés</h3>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>ID: {field.id.slice(0, 8)} • {field.type}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {hasChanges && (
            <button 
              onClick={handleSave} 
              style={{ padding: '8px', background: 'var(--color-text-info)', color: '#ffffff', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
              title="Enregistrer"
            >
              <Save size={16} />
            </button>
          )}
          {onClose && (
            <button 
              onClick={onClose} 
              style={{ padding: '8px', background: 'transparent', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '8px', color: 'var(--color-text-tertiary)', cursor: 'pointer' }}
              title="Fermer"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <AccordionItem id="basic" title="Définition de base" icon={Settings2}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(FIELD_EXAMPLES[editedField.type]?.length ?? 0) > 0 && (
              <div
                style={{
                  padding: '14px',
                  borderRadius: 'var(--border-radius-md)',
                  border: '0.5px solid var(--color-border-tertiary)',
                  background: 'var(--color-background-info)',
                }}
              >
                <label
                  htmlFor="field-example-select"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: 'var(--color-text-info)',
                    marginBottom: '8px',
                  }}
                >
                  <Sparkles size={14} />
                  Exemples fréquents
                </label>
                <select
                  id="field-example-select"
                  value={selectedExample}
                  onChange={(e) => {
                    const index = Number(e.target.value);
                    if (e.target.value === '' || Number.isNaN(index)) return;
                    const example = FIELD_EXAMPLES[editedField.type]?.[index];
                    if (example) applyExample(example);
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '13px',
                    background: 'var(--color-background-primary)',
                    border: '0.5px solid var(--color-border-tertiary)',
                    borderRadius: 'var(--border-radius-md)',
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">Choisir un champ prêt à l’emploi…</option>
                  {(FIELD_EXAMPLES[editedField.type] || []).map((example, index) => (
                    <option key={`${example.name}-${index}`} value={index}>
                      {example.label}
                    </option>
                  ))}
                </select>
                <p
                  style={{
                    margin: '8px 0 0',
                    fontSize: '11px',
                    color: 'var(--color-text-tertiary)',
                    lineHeight: 1.5,
                  }}
                >
                  Remplit automatiquement le libellé, le nom technique, les options et les validations.
                </p>
              </div>
            )}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: '6px' }}>Libellé du champ</label>
              <input 
                type="text" 
                value={editedField.label} 
                onChange={(e) => handleChange('label', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', fontSize: '13px', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', outline: 'none' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: '6px' }}>Texte d'aide (Placeholder)</label>
              <input 
                type="text" 
                value={editedField.placeholder || ''} 
                onChange={(e) => handleChange('placeholder', e.target.value)}
                style={{ width: '100%', padding: '10px 12px', fontSize: '13px', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', outline: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-tertiary)' }}>
              <span style={{ fontSize: '12px', fontWeight: 500 }}>Obligatoire</span>
              <button 
                onClick={() => handleChange('required', !editedField.required)}
                style={{ width: '36px', height: '20px', borderRadius: '10px', background: editedField.required ? 'var(--c-purple-600)' : 'var(--color-border-tertiary)', border: 'none', position: 'relative', cursor: 'pointer' }}
              >
                <div style={{ position: 'absolute', top: '2px', left: editedField.required ? '18px' : '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#ffffff', transition: 'left 0.2s' }} />
              </button>
            </div>
          </div>
        </AccordionItem>

        <AccordionItem id="layout" title="Mise en page" icon={LayoutGrid}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <label style={{ fontSize: "12px", fontWeight: 500, color: "var(--color-text-secondary)", textAlign: "center" }}>Largeur : {editedField.position.width}/12</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px", background: "var(--color-background-secondary)", padding: "6px", borderRadius: "var(--border-radius-md)" }}>
              {[2, 3, 4, 6, 8, 12].map((w) => (
                <button
                  key={w}
                  onClick={() => handlePositionChange("width", w)}
                  style={{
                    padding: "8px",
                    fontSize: "11px",
                    fontWeight: 500,
                    borderRadius: "6px",
                    cursor: "pointer",
                    background: editedField.position.width === w ? "var(--color-background-primary)" : "transparent",
                    color: editedField.position.width === w ? "var(--color-text-info)" : "var(--color-text-tertiary)",
                    border: editedField.position.width === w ? "0.5px solid var(--color-border-tertiary)" : "none"
                  }}
                >
                  {w === 12 ? "100%" : `${Math.round((w / 12) * 100)}%`}
                </button>
              ))}
            </div>
          </div>
        </AccordionItem>

        {["select", "radio", "checkbox"].includes(editedField.type) && (
          <AccordionItem id="options" title="Choix & Options" icon={List}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {(editedField.options || []).map((opt, idx) => (
                  <div key={idx} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
                      <input 
                        type="text" 
                        value={opt.label} 
                        onChange={(e) => {
                          const newOpts = [...(editedField.options || [])];
                          newOpts[idx] = { ...newOpts[idx], label: e.target.value, value: e.target.value.toLowerCase().replace(/\s+/g, '_') };
                          handleChange('options', newOpts);
                        }}
                        placeholder="Libellé..."
                        style={{ width: "100%", padding: "8px 10px", fontSize: "12px", background: "var(--color-background-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "6px", outline: "none" }}
                      />
                    </div>
                    <button 
                      onClick={() => {
                        const newOpts = (editedField.options || []).filter((_, i) => i !== idx);
                        handleChange('options', newOpts);
                      }}
                      style={{ padding: "8px", background: "transparent", border: "none", color: "var(--color-text-danger)", cursor: "pointer" }}
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => {
                  const newOpts = [...(editedField.options || []), { label: `Option ${(editedField.options?.length || 0) + 1}`, value: `opt_${(editedField.options?.length || 0) + 1}` }];
                  handleChange('options', newOpts);
                }}
                style={{ width: "100%", padding: "10px", background: "transparent", border: "0.5px dashed var(--color-border-primary)", borderRadius: "var(--border-radius-md)", fontSize: "12px", fontWeight: 500, color: "var(--color-text-info)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
              >
                <Plus size={14} /> Ajouter un choix
              </button>
            </div>
          </AccordionItem>
        )}

        <AccordionItem id="logic" title="Logique & Conditions" icon={Zap}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: editedField.logic?.enabled ? 'var(--color-background-info)' : 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', border: '0.5px solid var(--color-border-tertiary)' }}>
              <span style={{ fontSize: '12px', fontWeight: 500 }}>Activer la logique</span>
              <button 
                onClick={() => handleLogicChange({ enabled: !editedField.logic?.enabled })}
                style={{ width: '36px', height: '20px', borderRadius: '10px', background: editedField.logic?.enabled ? 'var(--c-purple-600)' : 'var(--color-border-tertiary)', border: 'none', position: 'relative', cursor: 'pointer' }}
              >
                <div style={{ position: 'absolute', top: '2px', left: editedField.logic?.enabled ? '18px' : '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#ffffff', transition: 'left 0.2s' }} />
              </button>
            </div>

            {editedField.logic?.enabled && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <select 
                    value={editedField.logic?.action || 'show'} 
                    onChange={(e) => handleLogicChange({ action: e.target.value })}
                    style={{ flex: 1, padding: '8px', fontSize: '12px', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '8px', outline: 'none' }}
                  >
                    <option value="show">Afficher</option>
                    <option value="hide">Masquer</option>
                  </select>
                  <select 
                    value={editedField.logic?.strategy || 'all'} 
                    onChange={(e) => handleLogicChange({ strategy: e.target.value })}
                    style={{ flex: 1, padding: '8px', fontSize: '12px', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '8px', outline: 'none' }}
                  >
                    <option value="all">TOUTES</option>
                    <option value="any">UNE DES</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {editedField.logic?.rules.map((rule, idx) => (
                    <div key={idx} style={{ padding: '1rem', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', position: 'relative' }}>
                      <button 
                        onClick={() => removeLogicRule(idx)}
                        style={{ position: 'absolute', top: '8px', right: '8px', background: 'transparent', border: 'none', color: 'var(--color-text-tertiary)', cursor: 'pointer' }}
                      >
                        <Trash size={12} />
                      </button>
                      <select 
                        value={rule.fieldId}
                        onChange={(e) => updateLogicRule(idx, { fieldId: e.target.value })}
                        style={{ width: '100%', padding: '8px', fontSize: '12px', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '6px', outline: 'none', marginBottom: '8px' }}
                      >
                        <option value="">Champ cible...</option>
                        {allFields.filter(f => f.id !== editedField.id).map(f => (
                          <option key={f.id} value={f.id}>{f.label || f.id}</option>
                        ))}
                      </select>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <select 
                          value={rule.operator}
                          onChange={(e) => updateLogicRule(idx, { operator: e.target.value })}
                          style={{ flex: 1, padding: '8px', fontSize: '11px', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '6px', outline: 'none' }}
                        >
                          <option value="equals">Égal à</option>
                          <option value="notEquals">Différent</option>
                          <option value="contains">Contient</option>
                        </select>
                        <input 
                          type="text"
                          value={rule.value}
                          onChange={(e) => updateLogicRule(idx, { value: e.target.value })}
                          placeholder="Valeur..."
                          style={{ flex: 1, padding: '8px', fontSize: '11px', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '6px', outline: 'none' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                
                <button 
                  onClick={addLogicRule}
                  style={{ width: '100%', padding: '12px', background: 'transparent', border: '0.5px dashed var(--color-border-primary)', borderRadius: 'var(--border-radius-md)', fontSize: '12px', fontWeight: 500, color: 'var(--color-text-tertiary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Plus size={14} /> Ajouter une règle
                </button>
              </div>
            )}
          </div>
        </AccordionItem>
      </div>

      <div style={{ padding: '1.5rem', borderTop: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-secondary)' }}>
        <button
          onClick={() => {
            const defaults = { ...field, position: { ...field.position, width: 12 } };
            setEditedField(defaults);
            setHasChanges(true);
          }}
          style={{ width: '100%', padding: '12px', background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', fontSize: '13px', fontWeight: 500, color: 'var(--color-text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          <RefreshCw size={14} /> Réinitialiser
        </button>
      </div>
    </div>
  );
};

export default FieldConfigPanel;
