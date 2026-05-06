'use client';

import { useState, useRef, useEffect } from 'react';
import { Palette, Check, X } from 'lucide-react';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
}

const presetColors = [
  'var(--c-purple-600)', // Purple
  'var(--c-teal-600)',   // Teal
  'var(--c-coral-600)',  // Coral
  'var(--c-pink-600)',   // Pink
  'var(--c-amber-600)',  // Amber
  'var(--color-text-info)', // Default info color
  'var(--color-text-danger)', // Default danger color
  'var(--color-text-success)', // Default success color
  'var(--color-text-warning)', // Default warning color
];

export default function ColorPicker({ color, onChange }: ColorPickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [customColor, setCustomColor] = useState(color);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleColorSelect = (selectedColor: string) => {
    onChange(selectedColor);
    setCustomColor(selectedColor);
    setShowPicker(false);
  };

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value;
    setCustomColor(newColor);
    onChange(newColor);
  };

  return (
    <div style={{ position: 'relative' }} ref={pickerRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setShowPicker(!showPicker)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          padding: '8px 12px',
          border: '0.5px solid var(--color-border-tertiary)',
          borderRadius: 'var(--border-radius-md)',
          background: 'var(--color-background-secondary)',
          cursor: 'pointer',
          color: 'var(--color-text-primary)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div 
            style={{ 
              width: '20px', 
              height: '20px', 
              borderRadius: '4px', 
              border: '0.5px solid var(--color-border-tertiary)', 
              marginRight: '8px',
              background: customColor 
            }}
          ></div>
          <span style={{ fontSize: '13px' }}>
            {customColor.startsWith('var(') ? 'Thème' : customColor.toUpperCase()}
          </span>
        </div>
        <Palette size={14} color="var(--color-text-tertiary)" />
      </button>

      {/* Picker */}
      {showPicker && (
        <div style={{ 
          position: 'absolute', 
          top: 'calc(100% + 8px)', 
          left: 0, 
          width: '280px', 
          background: 'var(--color-background-primary)', 
          border: '0.5px solid var(--color-border-tertiary)', 
          borderRadius: 'var(--border-radius-lg)', 
          zIndex: 50, 
          padding: '1rem' 
        }}>
          {/* Preset Colors */}
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Palette</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(28px, 1fr))', gap: '8px' }}>
              {presetColors.map((presetColor) => (
                <button
                  key={presetColor}
                  onClick={() => handleColorSelect(presetColor)}
                  style={{
                    position: 'relative',
                    width: '28px',
                    height: '28px',
                    borderRadius: '4px',
                    border: '0.5px solid var(--color-border-tertiary)',
                    background: presetColor,
                    cursor: 'pointer'
                  }}
                  title={presetColor}
                >
                  {color === presetColor && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.2)' }}>
                      <Check size={16} color="#ffffff" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Color Selector */}
          <div>
            <div style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Couleur personnalisée</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="color"
                value={customColor.startsWith('#') ? customColor : '#000000'}
                onChange={handleCustomColorChange}
                style={{ width: '40px', height: '40px', border: 'none', padding: 0, cursor: 'pointer' }}
              />
              <input
                type="text"
                value={customColor}
                onChange={(e) => {
                  const newColor = e.target.value;
                  setCustomColor(newColor);
                  if (newColor.match(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)) {
                    onChange(newColor);
                  }
                }}
                style={{ flex: 1, padding: '8px 12px', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', fontSize: '13px', background: 'var(--color-background-secondary)', outline: 'none' }}
                placeholder="#000000"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
