'use client';

import { useState } from 'react';
import { 
  Type, 
  Mail, 
  Phone, 
  Calendar, 
  FileText,
  CheckSquare,
  Radio, 
  ChevronDown,
  Upload,
  Layout,
  Divide,
  Search,
  Hash,
  MousePointer2,
  LayoutTemplate,
  Plus,
  Layers,
  LayoutGrid,
  Zap
} from 'lucide-react';
import { ToolboxItem, FieldType } from '../types/form-types';

interface ToolboxProps {
  onAddField: (fieldType: FieldType) => void;
}

const toolboxItems: ToolboxItem[] = [
  { id: 'text', type: 'text', label: 'Texte court', icon: 'Type', category: 'basic', description: 'Entrée sur une seule ligne', defaultConfig: {}, color: 'purple' },
  { id: 'textarea', type: 'textarea', label: 'Texte long', icon: 'FileText', category: 'basic', description: 'Bloc de texte multiligne', defaultConfig: {}, color: 'purple' },
  { id: 'email', type: 'email', label: 'Adresse Email', icon: 'Mail', category: 'basic', description: 'Validation de format email', defaultConfig: {}, color: 'purple' },
  { id: 'number', type: 'number', label: 'Nombre', icon: 'Hash', category: 'basic', description: 'Valeurs numériques', defaultConfig: {}, color: 'purple' },
  { id: 'select', type: 'select', label: 'Menu déroulant', icon: 'ChevronDown', category: 'advanced', description: 'Sélection compacte', defaultConfig: {}, color: 'teal' },
  { id: 'radio', type: 'radio', label: 'Boutons radio', icon: 'Radio', category: 'advanced', description: 'Choix unique', defaultConfig: {}, color: 'teal' },
  { id: 'checkbox', type: 'checkbox', label: 'Cases à cocher', icon: 'CheckSquare', category: 'advanced', description: 'Choix multiples', defaultConfig: {}, color: 'teal' },
  { id: 'date', type: 'date', label: 'Sélecteur de date', icon: 'Calendar', category: 'special', description: 'Sélection temporelle', defaultConfig: {}, color: 'pink' },
  { id: 'file', type: 'file', label: 'Téléchargement', icon: 'Upload', category: 'special', description: 'Envoi de fichiers', defaultConfig: {}, color: 'pink' },
  { id: 'section', type: 'section', label: 'Section', icon: 'Layout', category: 'layout', description: 'Groupement logique', defaultConfig: {}, color: 'coral' },
  { id: 'divider', type: 'divider', label: 'Séparateur', icon: 'Divide', category: 'layout', description: 'Rupture visuelle', defaultConfig: {}, color: 'coral' },
];

const categories = [
  { id: 'all', label: 'Tous', icon: Layers },
  { id: 'basic', label: 'Base', icon: FileText },
  { id: 'advanced', label: 'Logique', icon: Zap },
  { id: 'layout', label: 'Grille', icon: LayoutGrid },
];

export default function Toolbox({ onAddField }: ToolboxProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = toolboxItems.filter(item => {
    const matchesSearch = item.label.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const getIcon = (iconName: string, color: string) => {
    const icons: any = { Type, FileText, Mail, Hash, ChevronDown, Radio, CheckSquare, Calendar, Upload, Layout, Divide };
    const IconComp = icons[iconName] || MousePointer2;
    return <IconComp size={16} strokeWidth={1.5} color={`var(--c-${color || 'purple'}-600)`} />;
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--color-background-primary)' }}>
      {/* Header Module */}
      <div style={{ padding: '1.5rem', borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '4px' }}>Composants</h3>
        <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>Glissez ou cliquez pour ajouter</p>
      </div>

      {/* Search Module */}
      <div style={{ padding: '1rem', borderBottom: '0.5px solid var(--color-border-tertiary)' }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={14} style={{ position: 'absolute', left: '12px', color: 'var(--color-text-tertiary)' }} />
          <input 
            type="text" 
            placeholder="Rechercher..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '8px 12px 8px 36px', 
              fontSize: '13px', 
              background: 'var(--color-background-secondary)', 
              border: '0.5px solid var(--color-border-tertiary)', 
              borderRadius: 'var(--border-radius-md)',
              outline: 'none',
              color: 'var(--color-text-primary)'
            }}
          />
        </div>
      </div>

      {/* Categories Switcher */}
      <div style={{ display: 'flex', gap: '4px', padding: '4px', borderBottom: '0.5px solid var(--color-border-tertiary)', background: 'var(--color-background-secondary)' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '6px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
              border: 'none',
              background: activeCategory === cat.id ? 'var(--color-background-primary)' : 'transparent',
              color: activeCategory === cat.id ? 'var(--color-text-info)' : 'var(--color-text-tertiary)',
              transition: 'background 0.2s'
            }}
          >
            <cat.icon size={12} strokeWidth={1.5} />
            <span className="hidden sm:inline">{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Component List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filteredItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onAddField(item.type as FieldType)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px',
              borderRadius: 'var(--border-radius-md)',
              border: '0.5px solid var(--color-border-tertiary)',
              background: 'var(--color-background-primary)',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'border-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-border-secondary)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border-tertiary)'}
          >
            <div style={{ 
              padding: '8px', 
              borderRadius: '6px', 
              background: `var(--c-${item.color || 'purple'}-50)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {getIcon(item.icon, item.color || 'purple')}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-primary)' }}>{item.label}</div>
              <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
