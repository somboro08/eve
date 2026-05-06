'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Clock, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Trophy,
  ArrowRight,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { FormConfig } from '@/app/formbuilder/types/form-types';

export default function PublicApplicationPage() {
  const { id: campaignId } = useParams();
  const router = useRouter();
  
  const [campaign, setCampaign] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<number | null>(null);

  useEffect(() => {
    fetchCampaign();
  }, [campaignId]);

  const fetchCampaign = async () => {
    try {
      // In a real app, this would be a public endpoint
      const res = await fetch(`/api/recruitment/campaigns`);
      const all = await res.json();
      const current = all.find((c: any) => c.id === campaignId);
      
      if (!current) {
        toast.error('Campagne introuvable');
        return;
      }
      
      setCampaign(current);
      const config = current.form.content as FormConfig;
      
      if (config.isTest && config.timeLimit) {
        setTimeLeft(config.timeLimit * 60);
        setStartTime(Date.now());
      }
    } catch (error) {
      toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  };

  // Timer Logic
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || submitted) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev && prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev ? prev - 1 : 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  const handleInputChange = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting || submitted) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/recruitment/campaigns/${campaignId}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: formData,
          metadata: {
            duration: startTime ? Math.round((Date.now() - startTime) / 1000) : 0,
            userAgent: navigator.userAgent
          }
        })
      });

      const data = await response.json();
      if (response.ok) {
        setResult(data);
        setSubmitted(true);
        toast.success('Candidature soumise !');
      } else {
        toast.error(data.error || 'Erreur lors de la soumission');
      }
    } catch (error) {
      toast.error('Erreur technique');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAutoSubmit = () => {
    toast.error('Temps écoulé ! Soumission automatique...', { duration: 5000 });
    handleSubmit();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full bg-white rounded-[40px] p-12 text-center shadow-2xl shadow-blue-100 border border-slate-100"
        >
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4">Merci pour votre candidature !</h2>
          <p className="text-slate-500 text-lg mb-8">Vos réponses ont été enregistrées avec succès. Notre équipe va les analyser très prochainement.</p>
          
          {result?.score !== undefined && (
            <div className="bg-blue-50 rounded-3xl p-8 mb-8 border border-blue-100">
              <Trophy className="w-10 h-10 text-yellow-500 mx-auto mb-3" />
              <div className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-1">Votre Score</div>
              <div className="text-5xl font-black text-blue-900">
                {result.score} <span className="text-2xl text-blue-400">/ {result.maxScore}</span>
              </div>
              {result.passed !== undefined && (
                <div className={`mt-4 font-bold ${result.passed ? 'text-green-600' : 'text-amber-600'}`}>
                  {result.passed ? '✅ Vous avez réussi le test !' : '⌛ Score minimum non atteint'}
                </div>
              )}
            </div>
          )}

          <button 
            onClick={() => router.push('/')}
            className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all"
          >
            Retour à l'accueil
          </button>
        </motion.div>
      </div>
    );
  }

  const formConfig = campaign.form.content as FormConfig;

  return (
    <div className="min-h-screen bg-white">
      {/* Sticky Timer Bar */}
      {timeLeft !== null && (
        <div className={`sticky top-0 z-50 py-3 px-6 text-center font-bold text-white shadow-lg transition-colors duration-500 ${
          timeLeft < 60 ? 'bg-red-600 animate-pulse' : 'bg-blue-600'
        }`}>
          <div className="flex items-center justify-center gap-3">
            <Clock className="w-5 h-5" />
            <span className="tracking-wider">TEMPS RESTANT : {formatTime(timeLeft)}</span>
          </div>
        </div>
      )}

      {/* Hero Header */}
      <div className="bg-slate-50 py-20 px-6 border-b border-slate-200">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-xs font-black uppercase tracking-widest mb-6">
            <ShieldCheck className="w-4 h-4" />
            Candidature Officielle
          </div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-6">{campaign.title}</h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">{campaign.description}</p>
        </div>
      </div>

      {/* Form Content */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        <form onSubmit={handleSubmit} className="space-y-12">
          {formConfig.sections.map((section, sIdx) => (
            <div key={section.id} className="space-y-8">
              {section.title && (
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="text-2xl font-black text-slate-900">{section.title}</h2>
                  {section.description && <p className="text-slate-500 mt-1">{section.description}</p>}
                </div>
              )}

              <div className="space-y-8">
                {section.fields.map((field) => (
                  <div key={field.id} className="group">
                    <label className="block text-sm font-black text-slate-700 uppercase tracking-widest mb-3 group-focus-within:text-blue-600 transition-colors">
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    
                    {field.type === 'text' || field.type === 'email' || field.type === 'number' ? (
                      <input 
                        type={field.type}
                        required={field.required}
                        placeholder={field.placeholder}
                        value={formData[field.id] || ''}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all text-lg"
                      />
                    ) : field.type === 'textarea' ? (
                      <textarea 
                        required={field.required}
                        placeholder={field.placeholder}
                        rows={4}
                        value={formData[field.id] || ''}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all text-lg"
                      />
                    ) : field.type === 'select' ? (
                      <select
                        required={field.required}
                        value={formData[field.id] || ''}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:bg-white outline-none transition-all text-lg appearance-none"
                      >
                        <option value="">Sélectionnez une option...</option>
                        {field.options?.map((opt, oIdx) => (
                          <option key={oIdx} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    ) : field.type === 'radio' ? (
                      <div className="space-y-3">
                        {field.options?.map((opt, oIdx) => (
                          <label key={oIdx} className={`flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                            formData[field.id] === opt.value ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-slate-200'
                          }`}>
                            <input 
                              type="radio"
                              name={field.id}
                              value={opt.value}
                              checked={formData[field.id] === opt.value}
                              onChange={(e) => handleInputChange(field.id, e.target.value)}
                              className="hidden"
                            />
                            <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${
                              formData[field.id] === opt.value ? 'border-blue-500' : 'border-slate-300'
                            }`}>
                              {formData[field.id] === opt.value && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />}
                            </div>
                            <span className="font-bold text-slate-700">{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    ) : null}
                    
                    {field.description && <p className="mt-3 text-sm text-slate-400 font-medium">{field.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-12 border-t border-slate-100">
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center px-10 py-6 bg-slate-900 text-white rounded-[30px] font-black text-2xl hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 group"
            >
              {isSubmitting ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : (
                <>
                  Soumettre ma Candidature
                  <ArrowRight className="w-8 h-8 ml-4 group-hover:translate-x-2 transition-transform" />
                </>
              )}
            </button>
            <p className="text-center text-slate-400 mt-6 font-medium">
              Vos données sont protégées et ne seront utilisées que dans le cadre de ce recrutement.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
