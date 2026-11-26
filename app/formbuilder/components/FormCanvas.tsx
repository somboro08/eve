'use client';

import React from 'react';
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  GripVertical, 
  Trash2, 
  ChevronLeft,
  ChevronRight,
  Plus,
  FileText,
  Zap
} from 'lucide-react';
import { FormConfig, FormField, FormSection } from '../types/form-types';

interface FormCanvasProps {
  form: FormConfig;
  selectedField: FormField | null;
  onSelectField: (field: FormField) => void;
  onUpdateField: (fieldId: string, updates: Partial<FormField>) => void;
  onDeleteField: (fieldId: string) => void;
  onReorderFields: (fields: FormField[]) => void;
  onUpdateForm: (updates: Partial<FormConfig>) => void;
  viewport: 'desktop' | 'tablet' | 'mobile';
  activeStepIdx: number;
  setActiveStepIdx: (idx: number) => void;
}

function SortableField({ field, isSelected, onSelect, onUpdate, onDelete }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    gridColumn: `span ${field.position.width || 12} / span ${field.position.width || 12}`,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 50 : 1,
    cursor: 'pointer'
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={(e) => { e.stopPropagation(); onSelect(field); }}
    >
      <div style={{
        padding: '1.5rem',
        background: 'var(--color-background-primary)',
        border: isSelected ? '0.5px solid var(--c-purple-600)' : '0.5px solid var(--color-border-tertiary)',
        borderRadius: 'var(--border-radius-lg)',
        position: 'relative',
        transition: 'border-color 0.2s'
      }}>
        {/* Actions Overlay */}
        <div style={{
          position: 'absolute',
          top: '-12px',
          right: '12px',
          display: 'flex',
          background: 'var(--color-background-primary)',
          border: '0.5px solid var(--color-border-tertiary)',
          borderRadius: 'var(--border-radius-md)',
          overflow: 'hidden',
          zIndex: 10
        }}>
          <button {...attributes} {...listeners} style={{ padding: '6px', background: 'transparent', border: 'none', cursor: 'grab', color: 'var(--color-text-tertiary)' }}>
            <GripVertical size={14} />
          </button>
          <div style={{ width: '0.5px', background: 'var(--color-border-tertiary)' }} />
          <button onClick={(e) => { e.stopPropagation(); onDelete(field.id); }} style={{ padding: '6px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-danger)' }}>
            <Trash2 size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {field.type !== 'divider' && field.type !== 'section' && (
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>
              {field.label} {field.required && <span style={{ color: 'var(--color-text-danger)' }}>*</span>}
            </label>
          )}
          
          {field.type === 'section' ? (
             <h3 style={{ fontSize: '18px', fontWeight: 500, borderBottom: '0.5px solid var(--color-border-tertiary)', paddingBottom: '8px', margin: 0 }}>{field.label}</h3>
          ) : field.type === 'divider' ? (
            <div style={{ height: '0.5px', background: 'var(--color-border-tertiary)', width: '100%', margin: '1rem 0' }} />
          ) : (
            <div style={{ 
              width: '100%', 
              padding: '10px 14px', 
              background: 'var(--color-background-secondary)', 
              borderRadius: 'var(--border-radius-md)', 
              fontSize: '14px', 
              color: 'var(--color-text-tertiary)',
              border: 'none'
            }}>
              {field.placeholder || "Entrez une valeur..."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function FormCanvas({
  form,
  selectedField,
  onSelectField,
  onUpdateField,
  onDeleteField,
  onReorderFields,
  onUpdateForm,
  viewport,
  activeStepIdx,
  setActiveStepIdx
}: FormCanvasProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const currentSection = form.sections[activeStepIdx] || form.sections[0];

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = currentSection.fields.findIndex(f => f.id === active.id);
      const newIndex = currentSection.fields.findIndex(f => f.id === over.id);
      const reorderedFieldsInStep = arrayMove(currentSection.fields, oldIndex, newIndex);
      onReorderFields(reorderedFieldsInStep);
    }
  };

  const handleAddStep = () => {
    const newSection: FormSection = {
      id: `step_${Date.now()}`,
      title: `Nouvelle Étape`,
      fields: [],
      collapsed: false
    };
    onUpdateForm({ sections: [...form.sections, newSection] });
    setActiveStepIdx(form.sections.length);
  };

  const getViewportWidth = () => {
    switch (viewport) {
      case 'desktop': return '800px';
      case 'tablet': return '600px';
      case 'mobile': return '375px';
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
      
      <div style={{ 
        width: '100%', 
        maxWidth: getViewportWidth(), 
        background: 'var(--color-background-primary)', 
        border: '0.5px solid var(--color-border-tertiary)', 
        borderRadius: 'var(--border-radius-xl)',
        minHeight: '800px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '3rem', borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
            <div style={{ padding: '6px', background: 'var(--color-background-info)', borderRadius: '6px', display: 'flex' }}>
              <FileText size={16} color="var(--color-text-info)" />
            </div>
            <div style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-info)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Étape {activeStepIdx + 1} sur {form.sections.length}
            </div>
          </div>
          
          <input 
            style={{ 
              fontSize: '32px', 
              fontWeight: 500, 
              color: 'var(--color-text-primary)', 
              width: '100%', 
              background: 'transparent', 
              border: 'none', 
              padding: 0, 
              outline: 'none',
              marginBottom: '1rem'
            }}
            value={currentSection.title}
            onChange={(e) => {
              const newSections = [...form.sections];
              newSections[activeStepIdx].title = e.target.value;
              onUpdateForm({ sections: newSections });
            }}
            placeholder="Titre de l'étape..."
          />
          <textarea 
            style={{ 
              fontSize: '15px', 
              color: 'var(--color-text-secondary)', 
              width: '100%', 
              background: 'transparent', 
              border: 'none', 
              padding: 0, 
              outline: 'none',
              resize: 'none',
              height: '60px',
              lineHeight: '1.6'
            }}
            value={currentSection.description || ''}
            onChange={(e) => {
              const newSections = [...form.sections];
              newSections[activeStepIdx].description = e.target.value;
              onUpdateForm({ sections: newSections });
            }}
            placeholder="Ajoutez une description courte pour guider les utilisateurs..."
          />
        </div>

        <div style={{ flex: 1, padding: '3rem' }}>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={currentSection.fields.map(f => f.id)}
              strategy={rectSortingStrategy}
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>
                {currentSection.fields.map((field) => (
                  <SortableField
                    key={field.id}
                    field={field}
                    isSelected={selectedField?.id === field.id}
                    onSelect={onSelectField}
                    onUpdate={onUpdateField}
                    onDelete={onDeleteField}
                  />
                ))}
                
                {currentSection.fields.length === 0 && (
                  <div style={{ 
                    gridColumn: 'span 12', 
                    padding: '6rem 0', 
                    border: '0.5px dashed var(--color-border-primary)', 
                    borderRadius: 'var(--border-radius-lg)', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '1.5rem',
                    background: 'var(--color-background-secondary)'
                  }}>
                    <Zap size={32} color="var(--color-text-tertiary)" strokeWidth={1} />
                    <p style={{ fontSize: '14px', color: 'var(--color-text-tertiary)' }}>Déposez des composants ici pour commencer</p>
                  </div>
                )}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        <div style={{ padding: '2rem 3rem', background: 'var(--color-background-secondary)', borderTop: '0.5px solid var(--color-border-tertiary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button 
            disabled={activeStepIdx === 0}
            onClick={() => setActiveStepIdx(activeStepIdx - 1)}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '10px 20px', 
              fontSize: '13px', 
              fontWeight: 500, 
              color: 'var(--color-text-secondary)', 
              background: 'transparent', 
              border: 'none',
              cursor: 'pointer',
              opacity: activeStepIdx === 0 ? 0 : 1
            }}
          >
            <ChevronLeft size={16} /> Précédent
          </button>
          
          <button 
            onClick={() => activeStepIdx < form.sections.length - 1 && setActiveStepIdx(activeStepIdx + 1)}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '10px 24px', 
              borderRadius: 'var(--border-radius-md)', 
              fontSize: '13px', 
              fontWeight: 500, 
              background: activeStepIdx === form.sections.length - 1 ? 'var(--c-teal-600)' : 'var(--color-text-info)', 
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            {activeStepIdx === form.sections.length - 1 ? 'Dernière étape' : 'Suivant'} <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
