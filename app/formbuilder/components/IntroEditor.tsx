'use client';

import React, { useState } from 'react';
import {
  Image as ImageIcon,
  ChevronRight,
  Trash2,
  Upload,
  Layers,
  Monitor,
  Settings,
  Sparkles,
  Zap,
  Globe,
  CheckCircle
} from 'lucide-react';
import { FormConfig, FormIntro } from '../types/form-types';
import toast from 'react-hot-toast';

interface IntroEditorProps {
  form: FormConfig;
  onUpdateIntro: (updates: Partial<FormIntro>) => void;
  onUpdateTheme: (theme: FormConfig["theme"]) => void;
  onUpdateStyle: (style: Partial<FormConfig["style"]>) => void;
}

const FONTS = [
  { id: "system-ui, sans-serif", label: "Système" },
  { id: "Arial, sans-serif", label: "Arial" },
  { id: "Georgia, serif", label: "Georgia" },
  { id: "Trebuchet MS, sans-serif", label: "Trebuchet" },
  { id: "Courier New, monospace", label: "Courier" }
];

export default function IntroEditor({ form, onUpdateIntro, onUpdateTheme, onUpdateStyle }: IntroEditorProps) {
  const { intro, theme, style } = form;
  const [selectedField, setSelectedField] = useState<"title" | "description" | "content">("title");
  const [uploadingImages, setUploadingImages] = useState(false);

  const themes: { id: FormConfig["theme"]; name: string; icon: any; color: string }[] = [
    { id: "modern", name: "Moderne", icon: Sparkles, color: "purple" },
    { id: "glass", name: "Transparent", icon: Layers, color: "teal" },
    { id: "minimal", name: "Minimaliste", icon: Monitor, color: "pink" },
    { id: "neo", name: "Néobrutalisme", icon: Zap, color: "amber" },
    { id: "cyber", name: "Cyberpunk", icon: Globe, color: "coral" }
  ];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploadingImages(true);
    try {
      const uploadedImages = await Promise.all(files.map(async (file) => {
        const data = new FormData();
        data.append("file", file);
        const response = await fetch("/api/upload", { method: "POST", body: data });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Impossible d’envoyer cette image.");
        return result.url as string;
      }));
      onUpdateIntro({ images: [...intro.images, ...uploadedImages] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible d’envoyer les images.");
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...intro.images];
    newImages.splice(index, 1);
    onUpdateIntro({ images: newImages });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '3rem' }}>

        {/* Left: Content Editor */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>

          {/* Gallery Module */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ padding: '6px', background: 'var(--color-background-info)', borderRadius: '6px', display: 'flex' }}>
                  <ImageIcon size={16} color="var(--color-text-info)" />
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Galerie</h3>
              </div>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                background: 'var(--c-purple-600)',
                color: '#ffffff',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer'
              }}>
                <Upload size={14} /> {uploadingImages ? 'Envoi…' : 'Ajouter'}
                <input type="file" multiple style={{ display: 'none' }} accept="image/jpeg,image/png,image/gif,image/webp" disabled={uploadingImages} onChange={handleImageUpload} />
              </label>
            </div>

            {intro.images.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
                {intro.images.map((img, idx) => (
                  <div key={idx} style={{
                    position: 'relative',
                    aspectRatio: '16/9',
                    borderRadius: 'var(--border-radius-lg)',
                    overflow: 'hidden',
                    border: '0.5px solid var(--color-border-tertiary)'
                  }}>
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button
                      onClick={() => removeImage(idx)}
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        padding: '6px',
                        background: 'var(--color-text-danger)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                padding: '3rem 0',
                border: '0.5px dashed var(--color-border-primary)',
                borderRadius: 'var(--border-radius-lg)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
                background: 'var(--color-background-secondary)'
              }}>
                <ImageIcon size={24} color="var(--color-text-tertiary)" strokeWidth={1} />
                <p style={{ fontSize: '15px', color: 'var(--color-text-tertiary)' }}>Aucune image sélectionnée</p>
              </div>
            )}
          </div>

          {/* Editor Canvas */}
          <div style={{
            background: 'var(--color-background-primary)',
            border: '0.5px solid var(--color-border-tertiary)',
            padding: '3rem',
            borderRadius: 'var(--border-radius-xl)',
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem'
          }}>
            <div
              style={{
                fontSize: '32px',
                fontWeight: 600,
                color: 'var(--color-text-primary)',
                minHeight: '1.2em',
                outline: 'none',
                padding: '8px',
                borderRadius: '8px',
                background: selectedField === 'title' ? 'var(--color-background-secondary)' : 'transparent'
              }}
              contentEditable
              onFocus={() => setSelectedField('title')}
              onBlur={(e) => onUpdateIntro({ title: e.currentTarget.innerHTML })}
              dangerouslySetInnerHTML={{ __html: intro.title }}
            />
            <div
              style={{
                fontSize: '18px',
                color: 'var(--color-text-secondary)',
                fontWeight: 600,
                lineHeight: '1.6',
                minHeight: '2em',
                outline: 'none',
                padding: '8px',
                borderRadius: '8px',
                background: selectedField === 'description' ? 'var(--color-background-secondary)' : 'transparent'
              }}
              contentEditable
              onFocus={() => setSelectedField('description')}
              onBlur={(e) => onUpdateIntro({ description: e.currentTarget.innerHTML })}
              dangerouslySetInnerHTML={{ __html: intro.description }}
            />

            <div style={{ height: '0.5px', background: 'var(--color-border-tertiary)', margin: '1rem 0' }} />

            <div
               style={{
                 minHeight: '150px',
                 fontSize: '15px',
                 color: 'var(--color-text-secondary)',
                 lineHeight: '1.7',
                 outline: 'none',
                 padding: '8px',
                 borderRadius: '8px',
                 background: selectedField === 'content' ? 'var(--color-background-secondary)' : 'transparent'
               }}
               contentEditable
               onFocus={() => setSelectedField('content')}
               onBlur={(e) => onUpdateIntro({ content: e.currentTarget.innerHTML })}
               dangerouslySetInnerHTML={{ __html: intro.content || '' }}
             />

            <button style={{
              alignSelf: 'flex-start',
              padding: '12px 32px',
              background: 'var(--c-purple-600)',
              color: '#ffffff',
              borderRadius: 'var(--border-radius-md)',
              fontSize: '15px',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              {intro.buttonText} <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Right: Sidebar Tools */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

          {/* Themes Module */}
          <div style={{
            background: 'var(--color-background-primary)',
            border: '0.5px solid var(--color-border-tertiary)',
            padding: '1.5rem',
            borderRadius: 'var(--border-radius-lg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Zap size={16} color="var(--color-text-info)" />
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Thèmes graphiques</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onUpdateTheme(t.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: 'var(--border-radius-md)',
                    border: '0.5px solid var(--color-border-tertiary)',
                    background: theme === t.id ? `var(--c-${t.color}-50)` : 'var(--color-background-primary)',
                    color: theme === t.id ? `var(--c-${t.color}-800)` : 'var(--color-text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      padding: '6px',
                      borderRadius: '6px',
                      background: theme === t.id ? '#ffffff' : 'var(--color-background-secondary)',
                      display: 'flex'
                    }}>
                      <t.icon size={14} />
                    </div>
                    <span style={{ fontSize: '15px', fontWeight: 600 }}>{t.name}</span>
                  </div>
                  {theme === t.id && <CheckCircle size={14} color={`var(--c-${t.color}-600)`} />}
                </button>
              ))}
            </div>
          </div>

          {/* Design & Style Module */}
          <div style={{
            background: 'var(--color-background-primary)',
            border: '0.5px solid var(--color-border-tertiary)',
            padding: '1.5rem',
            borderRadius: 'var(--border-radius-lg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Monitor size={16} color="var(--color-text-info)" />
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)' }}>Design & Style</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Police de caractères</label>
                <select
                  value={style.fontFamily}
                  onChange={(e) => onUpdateStyle({ fontFamily: e.target.value })}
                  style={{ width: '100%', padding: '10px', fontSize: '15px', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '8px', outline: 'none' }}
                >
                  {FONTS.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Taille du texte</label>
                <input
                  type="range"
                  min="14"
                  max="20"
                  value={parseInt(style.fontSize || '16px', 10)}
                  onChange={(e) => onUpdateStyle({ fontSize: `${e.target.value}px` })}
                  style={{ width: '100%', accentColor: style.primaryColor }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-secondary)', fontSize: '13px' }}>
                  <span>14 px</span><span>{style.fontSize || '16px'}</span><span>20 px</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Couleur primaire</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="color"
                    value={style.primaryColor}
                    onChange={(e) => onUpdateStyle({ primaryColor: e.target.value })}
                    style={{ width: '40px', height: '40px', padding: 0, border: 'none', borderRadius: '8px', background: 'none', cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    value={style.primaryColor}
                    onChange={(e) => onUpdateStyle({ primaryColor: e.target.value })}
                    style={{ flex: 1, padding: '10px', fontSize: '15px', fontFamily: 'monospace', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: '8px', outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                  Fond de page
                  <input type="color" value={style.backgroundColor || '#ffffff'} onChange={(e) => onUpdateStyle({ backgroundColor: e.target.value })} aria-label="Couleur du fond de page" />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                  Couleur du texte
                  <input type="color" value={style.textColor || '#172033'} onChange={(e) => onUpdateStyle({ textColor: e.target.value })} aria-label="Couleur du texte" />
                </label>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Arrondi des bords</label>
                <input
                  type="range"
                  min="0"
                  max="24"
                  value={parseInt(style.borderRadius)}
                  onChange={(e) => onUpdateStyle({ borderRadius: `${e.target.value}px` })}
                  style={{ width: '100%', accentColor: style.primaryColor }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--color-text-tertiary)' }}>
                  <span>Carré</span>
                  <span>{style.borderRadius}</span>
                  <span>Arrondi</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
