'use client';

import { useState } from 'react';
import { 
  Settings, 
  Palette, 
  Mail, 
  Calendar, 
  MapPin, 
  Upload,
  Eye,
  Copy,
  Trash2,
  Save,
  Share2,
  Download,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import ColorPicker from './ColorPicker';
import { FormConfig } from '../types/form-types';

interface FormSidebarProps {
  form: FormConfig;
  onUpdateForm: (updates: Partial<FormConfig>) => void;
  onStyleChange: (styleUpdates: Partial<FormConfig['style']>) => void;
}

export default function FormSidebar({ form, onUpdateForm, onStyleChange }: FormSidebarProps) {
  const [activeSection, setActiveSection] = useState<string>('general');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const sections = [
    { id: 'general', label: 'Configuration Générale', icon: Settings },
    { id: 'appearance', label: 'Apparence', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Mail },
    { id: 'advanced', label: 'Avancé', icon: ChevronDown },
  ];

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateForm({ logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleColorChange = (color: string, property: keyof FormConfig['style']) => {
    onStyleChange({ [property]: color });
  };

  const handleDuplicate = () => {
    // Logique de duplication du formulaire
    console.log('Dupliquer le formulaire');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(form, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `${form.title.replace(/\s+/g, '_')}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Settings className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Configuration</h2>
            <p className="text-sm text-gray-600 mt-1">Paramètres du formulaire</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="p-4 border-b border-gray-200">
        <nav className="space-y-1">
          {sections.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                <span className="flex-1 text-left">{section.label}</span>
                {isActive && (
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Contenu de la section */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeSection === 'general' && (
          <div className="space-y-6">
            {/* Logo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Logo du formulaire
              </label>
              <div className="flex items-center space-x-4">
                {form.logo ? (
                  <div className="relative">
                    <img
                      src={form.logo}
                      alt="Logo"
                      className="w-20 h-20 object-contain border border-gray-300 rounded-lg"
                    />
                    <button
                      onClick={() => onUpdateForm({ logo: undefined })}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                    <Upload className="w-6 h-6 text-gray-400" />
                  </div>
                )}
                <div>
                  <label className="btn-secondary cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    {form.logo ? 'Changer' : 'Télécharger'} le logo
                  </label>
                  <p className="text-xs text-gray-500 mt-2">
                    PNG, JPG, SVG (max 2MB)
                  </p>
                </div>
              </div>
            </div>

            {/* Titre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Titre du formulaire *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => onUpdateForm({ title: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: Formulaire d'inscription à la conférence"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => onUpdateForm({ description: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Décrivez le but de ce formulaire..."
              />
            </div>

            {/* Contact */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email de contact *
                </label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => onUpdateForm({ contactEmail: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="contact@exemple.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={form.contactPhone}
                  onChange={(e) => onUpdateForm({ contactPhone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="+225 XX XX XX XX"
                />
              </div>
            </div>

            {/* Date limite */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Date limite
              </label>
              <input
                type="datetime-local"
                value={form.deadline}
                onChange={(e) => onUpdateForm({ deadline: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Lieu */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                Lieu
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => onUpdateForm({ location: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Adresse ou lien en ligne"
              />
            </div>
          </div>
        )}

        {activeSection === 'appearance' && (
          <div className="space-y-6">
            {/* Palette de couleurs */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-4">Palette de couleurs</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-600 mb-2">Couleur principale</label>
                  <ColorPicker
                    color={form.style.primaryColor}
                    onChange={(color) => handleColorChange(color, 'primaryColor')}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-2">Couleur secondaire</label>
                  <ColorPicker
                    color={form.style.secondaryColor}
                    onChange={(color) => handleColorChange(color, 'secondaryColor')}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-2">Arrière-plan</label>
                  <ColorPicker
                    color={form.style.backgroundColor}
                    onChange={(color) => handleColorChange(color, 'backgroundColor')}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-2">Couleur du texte</label>
                  <ColorPicker
                    color={form.style.textColor}
                    onChange={(color) => handleColorChange(color, 'textColor')}
                  />
                </div>
              </div>
            </div>

            {/* Bordures */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rayon des bordures
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0"
                  max="24"
                  value={parseInt(form.style.borderRadius)}
                  onChange={(e) => onStyleChange({ borderRadius: `${e.target.value}px` })}
                  className="flex-1"
                />
                <span className="text-sm text-gray-600 w-12">{form.style.borderRadius}</span>
              </div>
              <div className="mt-4 flex space-x-4">
                {['0px', '4px', '8px', '12px', '24px'].map((radius) => (
                  <button
                    key={radius}
                    onClick={() => onStyleChange({ borderRadius: radius })}
                    className={`px-3 py-2 border rounded-lg ${
                      form.style.borderRadius === radius
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <div 
                      className="w-8 h-8 bg-gray-200"
                      style={{ borderRadius: radius }}
                    ></div>
                  </button>
                ))}
              </div>
            </div>

            {/* Police */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Police de caractères
              </label>
              <select
                value={form.style.fontFamily}
                onChange={(e) => onStyleChange({ fontFamily: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="system-ui">System UI</option>
                <option value="Inter, sans-serif">Inter</option>
                <option value="Roboto, sans-serif">Roboto</option>
                <option value="Open Sans, sans-serif">Open Sans</option>
                <option value="Montserrat, sans-serif">Montserrat</option>
                <option value="Poppins, sans-serif">Poppins</option>
              </select>
            </div>

            {/* Prévisualisation */}
            <div className="pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Aperçu</h4>
              <div 
                className="p-4 border rounded-lg"
                style={{
                  backgroundColor: form.style.backgroundColor,
                  color: form.style.textColor,
                  borderRadius: form.style.borderRadius,
                  fontFamily: form.style.fontFamily,
                }}
              >
                <div 
                  className="h-8 mb-3"
                  style={{ backgroundColor: form.style.primaryColor, borderRadius: '4px' }}
                ></div>
                <div className="space-y-2">
                  <div 
                    className="h-4"
                    style={{ backgroundColor: form.style.secondaryColor, borderRadius: '2px' }}
                  ></div>
                  <div 
                    className="h-4 w-3/4"
                    style={{ backgroundColor: form.style.secondaryColor, borderRadius: '2px' }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'notifications' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-4">Notifications par email</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">Confirmation à l'utilisateur</div>
                    <div className="text-sm text-gray-600">Envoyer un email de confirmation</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">Notification administrateur</div>
                    <div className="text-sm text-gray-600">Notifier pour chaque nouvelle réponse</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message de remerciement
              </label>
              <textarea
                value={form.thankYouMessage}
                onChange={(e) => onUpdateForm({ thankYouMessage: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                placeholder="Message affiché après soumission..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                URL de redirection
              </label>
              <input
                type="url"
                value={form.redirectUrl}
                onChange={(e) => onUpdateForm({ redirectUrl: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="https://exemple.com/merci"
              />
            </div>
          </div>
        )}

        {activeSection === 'advanced' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-4">Options avancées</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">Réponses multiples</div>
                    <div className="text-sm text-gray-600">Autoriser plusieurs soumissions par personne</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={form.allowMultiple}
                      onChange={(e) => onUpdateForm({ allowMultiple: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">Barre de progression</div>
                    <div className="text-sm text-gray-600">Afficher la progression dans les formulaires multipages</div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={form.showProgress}
                      onChange={(e) => onUpdateForm({ showProgress: e.target.checked })}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre maximum de réponses
              </label>
              <input
                type="number"
                value={form.maxResponses}
                onChange={(e) => onUpdateForm({ maxResponses: parseInt(e.target.value) || undefined })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="Illimité"
                min="1"
              />
            </div>

            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700"
            >
              <div className="flex items-center justify-center">
                {showAdvanced ? (
                  <>
                    <ChevronUp className="w-5 h-5 mr-2" />
                    Masquer les options avancées
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-5 h-5 mr-2" />
                    Afficher plus d'options
                  </>
                )}
              </div>
            </button>

            {showAdvanced && (
              <div className="space-y-4 pt-4 border-t border-gray-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ID du formulaire
                  </label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      value={form.id}
                      readOnly
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg bg-gray-50"
                    />
                    <button
                      onClick={() => navigator.clipboard.writeText(form.id)}
                      className="px-4 py-2 border border-l-0 border-gray-300 rounded-r-lg bg-white hover:bg-gray-50"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="border-t border-gray-200 p-6">
        <div className="space-y-3">
          <button
            onClick={handleDuplicate}
            className="w-full flex items-center justify-center px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            <Copy className="w-5 h-5 mr-2" />
            Dupliquer le formulaire
          </button>
          <button
            onClick={handleExport}
            className="w-full flex items-center justify-center px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            <Download className="w-5 h-5 mr-2" />
            Exporter la configuration
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center px-4 py-2.5 bg-white border border-red-300 text-red-600 rounded-lg hover:bg-red-50">
              <Trash2 className="w-5 h-5 mr-2" />
              Supprimer
            </button>
            <button className="flex items-center justify-center px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:opacity-90">
              <Eye className="w-5 h-5 mr-2" />
              Prévisualiser
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
