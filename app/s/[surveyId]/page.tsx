'use client';

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { FormConfig, FormField, FormStyle } from "@/app/formbuilder/types/form-types";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import Image from "next/image"; // Added Image import

// Helper component to render individual form fields
const RenderFormField = ({ field, value, onChange, formStyle }: { field: FormField, value: any, onChange: (fieldId: string, value: any) => void, formStyle: FormConfig['style'] }) => {
  const commonProps = {
    id: field.id,
    name: field.name,
    placeholder: field.placeholder,
    required: field.required,
    className: "mt-1 block w-full px-3 py-2 border shadow-sm focus:outline-none focus:ring-2 sm:text-sm",
    style: {
      borderColor: formStyle.borderColor || '#E5E7EB', // Changed to gray-200
      borderRadius: formStyle.borderRadius || '0.5rem', // Default rounded-lg
      color: formStyle.textColor || '#374151', // Default gray-700
      backgroundColor: formStyle.secondaryColor || '#F9FAFB', // Use F9FAFB for subtle input background
      '--tw-ring-color': formStyle.primaryColor || '#2563EB', // For focus ring
      '--tw-focus-ring-color': formStyle.primaryColor || '#2563EB', // For focus ring
      '--tw-focus-border-color': formStyle.primaryColor || '#2563EB', // For focus border
    } as React.CSSProperties,
    onChange: (e: any) => onChange(field.id, e.target.value),
    value: value || '',
  };

  const checkboxRadioStyle = {
    borderColor: formStyle.borderColor || '#E5E7EB', // Changed to gray-200
    '--tw-ring-color': formStyle.primaryColor || '#2563EB',
    '--tw-focus-ring-color': formStyle.primaryColor || '#2563EB',
    '--tw-checked-background-color': formStyle.primaryColor || '#2563EB', // For checked state background
    color: formStyle.primaryColor || '#2563EB', // For checkbox/radio check color
  } as React.CSSProperties;


  switch (field.type) {
    case 'text':
    case 'email':
    case 'number':
    case 'phone':
    case 'url':
    case 'date':
    case 'time':
    case 'datetime':
      return (
        <input type={field.type === 'phone' || field.type === 'number' ? 'text' : field.type} {...commonProps} />
      );
    case 'textarea':
      return <textarea rows={field.advanced?.rows || 3} {...commonProps} />;
    case 'checkbox':
      return (
        <div className="flex items-center">
          <input
            type="checkbox"
            {...commonProps}
            checked={!!value}
            onChange={(e) => onChange(field.id, e.target.checked)}
            className="h-4 w-4 rounded"
            style={checkboxRadioStyle}
          />
          <label htmlFor={field.id} className="ml-2 block text-sm font-medium" style={{ color: formStyle.textColor || '#374151' }}>
            {field.label}
          </label>
        </div>
      );
    case 'select':
      return (
        <select {...commonProps}>
          {field.options?.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      );
    case 'radio':
        return (
            <div className="mt-2 space-y-2">
                {field.options?.map(option => (
                    <div key={option.value} className="flex items-center">
                        <input
                            type="radio"
                            id={`${field.id}-${option.value}`}
                            name={field.name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={(e) => onChange(field.id, e.target.value)}
                            className="h-4 w-4"
                            style={checkboxRadioStyle}
                        />
                        <label htmlFor={`${field.id}-${option.value}`} className="ml-3 block text-sm font-medium" style={{ color: formStyle.textColor || '#374151' }}>
                            {option.label}
                        </label>
                    </div>
                ))}
            </div>
        );
    // Add more cases for other FieldTypes as needed
    default:
      return <p className="text-red-500">Unsupported field type: {field.type}</p>;
  }
};


export default function PublicSurveyPage() {
  const params = useParams();
  const surveyId = params.surveyId as string;

  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!surveyId) return;

    const fetchSurvey = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/surveys/${surveyId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch survey');
        }
        const data = await response.json();
        
        // Only load if the survey is published
        if (data.status === 'published') {
          setFormConfig(data.content);
        } else {
          throw new Error('Survey is not published or not found.');
        }
      } catch (error: any) {
        setErrorMessage(error.message || 'Error loading survey.');
        console.error("Error fetching survey:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSurvey();
  }, [surveyId]);

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmissionStatus('submitting');
    setErrorMessage(null);

    // Basic validation (can be expanded)
    if (!formConfig) {
      setErrorMessage("Form configuration not loaded.");
      setSubmissionStatus('error');
      return;
    }

    const errors: Record<string, string> = {};
    formConfig.sections.forEach(section => {
        section.fields.forEach(field => {
            if (field.required && !formData[field.id]) {
                errors[field.id] = `${field.label} est requis.`;
            }
        });
    });

    if (Object.keys(errors).length > 0) {
        setErrorMessage("Veuillez remplir tous les champs obligatoires.");
        setSubmissionStatus('error');
        // Optionally, highlight fields with errors
        return;
    }

    try {
      const response = await fetch(`/api/surveys/${surveyId}/responses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answers: formData }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit response');
      }

      setSubmissionStatus('success');
      setFormData({}); // Clear form after successful submission
    } catch (error: any) {
      setErrorMessage(error.message || 'Erreur lors de la soumission.');
      setSubmissionStatus('error');
      console.error("Error submitting response:", error);
    }
  };

  // Dynamically apply styles
  const formStyle: FormStyle = formConfig?.style ?? ({} as FormStyle);
  const primaryColor = formStyle.primaryColor || '#2563EB'; // Default blue-600
  const textColor = formStyle.textColor || '#374151'; // Default gray-700
  const backgroundColor = formStyle.backgroundColor || '#F3F4F6'; // Changed to lighter gray-100 for body background
  const cardBackgroundColor = formStyle.backgroundColor || '#FFFFFF'; // Default white for card background
  const borderRadius = formStyle.borderRadius || '0.5rem'; // Default rounded-lg
  const fontFamily = formStyle.fontFamily || 'var(--font-inter)'; // Changed to CSS variable
  const fontSize = formStyle.fontSize || '1rem'; // Default 16px
  const borderColor = formStyle.borderColor || '#E5E7EB'; // Changed to gray-200

  const formContainerStyle = {
    backgroundColor: cardBackgroundColor,
    color: textColor,
    borderRadius: borderRadius,
    fontFamily: fontFamily,
    fontSize: fontSize,
    padding: formStyle.padding || '2rem', // Added default padding to form container explicitly
  };

  const buttonStyle = {
    backgroundColor: primaryColor,
    borderRadius: borderRadius,
  };

  // The commonProps in RenderFormField will handle input styles


  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50" style={{ backgroundColor: backgroundColor }}>
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
        <p className="ml-4 text-xl text-gray-700" style={{ color: textColor }}>Chargement du sondage...</p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-red-50" style={{ backgroundColor: backgroundColor }}>
        <XCircle className="h-12 w-12 text-red-500" />
        <p className="ml-4 text-xl text-red-700 mt-4" style={{ color: textColor }}>{errorMessage}</p>
        <p className="text-gray-600 mt-2" style={{ color: textColor }}>Veuillez vérifier le lien ou contacter l'administrateur.</p>
      </div>
    );
  }

  if (submissionStatus === 'success') {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-green-50" style={{ backgroundColor: backgroundColor }}>
        <CheckCircle className="h-12 w-12 text-green-500" />
        <p className="ml-4 text-xl text-green-700 mt-4" style={{ color: textColor }}>Merci pour votre réponse !</p>
        <p className="text-gray-600 mt-2" style={{ color: textColor }}>
            {formConfig?.thankYouMessage || "Votre soumission a été enregistrée avec succès."}
        </p>
        {formConfig?.redirectUrl && (
            <a href={formConfig.redirectUrl} className="mt-4 text-blue-600 hover:underline" style={{ color: primaryColor }}>
                Redirection...
            </a>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: backgroundColor, fontFamily: fontFamily, fontSize: fontSize }}>
      <div className="p-8 rounded-lg shadow-lg w-full max-w-2xl" style={formContainerStyle}>
        {formConfig?.logo && (
          <div className="flex justify-center mb-6">
            <Image src={formConfig.logo} alt="Form Logo" width={120} height={120} className="object-contain" />
          </div>
        )}
        <h1 className="text-3xl font-extrabold mb-2" style={{ color: textColor }}>{formConfig?.title}</h1>
        <p className="mb-8" style={{ color: textColor }}>{formConfig?.description}</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {formConfig?.sections.map(section => (
            <div key={section.id} className="border-b pb-6 last:border-b-0" style={{ borderColor: borderColor }}>
              <h2 className="text-2xl font-bold mb-4" style={{ color: textColor }}>{section.title}</h2>
              {section.description && <p className="mb-4" style={{ color: textColor }}>{section.description}</p>}
              <div className="grid grid-cols-1 gap-y-6">
                {section.fields.map(field => (
                  <div key={field.id} className="col-span-full">
                    {field.type !== 'checkbox' && ( // Checkbox label is rendered inside RenderFormField
                        <label htmlFor={field.id} className="block text-sm font-medium" style={{ color: textColor }}>
                        {field.label} {field.required && <span className="text-red-500">*</span>}
                        </label>
                    )}
                    <RenderFormField
                      field={field}
                      value={formData[field.id]}
                      onChange={handleFieldChange}
                      formStyle={formStyle} // Pass formStyle to RenderFormField
                    />
                    {/* Add field.description if available */}
                    {field.description && <p className="mt-2 text-sm" style={{ color: textColor }}>{field.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <button
            type="submit"
            disabled={submissionStatus === 'submitting'}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50"
            style={{ backgroundColor: buttonStyle.backgroundColor, borderRadius: buttonStyle.borderRadius, '--tw-ring-color': primaryColor } as React.CSSProperties}
          >
            {submissionStatus === 'submitting' ? 'Soumission...' : 'Soumettre'}
          </button>
        </form>
        
        {/* Application Icon */}
        <div className="mt-8 flex justify-center items-center opacity-75">
          <Image src="/eventflow6.svg" alt="App Icon" width={30} height={30} />
          <p className="ml-2 text-xs text-gray-500" style={{ color: textColor }}>Propulsé par EventFlow</p>
        </div>
      </div>
    </div>
  );
}
