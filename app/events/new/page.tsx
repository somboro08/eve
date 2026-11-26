"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Calendar, 
  MapPin, 
  Users, 
  Globe, 
  Clock, 
  Tag,
  Image as ImageIcon,
  DollarSign,
  FileText,
  Settings,
  X,
  Plus,
  ArrowLeft,
  Check,
  Upload,
  Zap,
  Activity,
  Rocket,
  Shield,
  Layout,
  ChevronRight,
  ClipboardList,
  AlertCircle
} from "lucide-react";

const InputModule = ({ label, value, onChange, placeholder = "", type = "text", icon: Icon }: any) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>{label}</label>
    <div style={{ position: 'relative' }}>
      {Icon && <Icon size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ 
          width: '100%', 
          background: 'var(--color-background-secondary)', 
          border: '0.5px solid var(--color-border-tertiary)', 
          borderRadius: 'var(--border-radius-md)', 
          padding: `10px ${Icon ? '12px 10px 40px' : '12px'}`, 
          fontSize: '14px', 
          color: 'var(--color-text-primary)', 
          outline: 'none', 
          transition: 'border-color 0.2s' 
        }}
      />
    </div>
  </div>
);

export default function CreateEventPage() {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [location, setLocation] = useState("");
  const [virtualLink, setVirtualLink] = useState("");
  const [modality, setModality] = useState<"in-person" | "virtual" | "hybrid">("in-person");
  const [category, setCategory] = useState("");
  const [maxAttendees, setMaxAttendees] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [selectedFormId, setSelectedFormId] = useState("");
  const [availableForms, setAvailableForms] = useState<any[]>([]);
  
  const router = useRouter();

  const categories = [
    "Conference", "Workshop", "Seminar", "Networking", "Training",
    "Webinar", "Meetup", "Hackathon", "Exhibition", "Festival"
  ];

  useEffect(() => {
    async function fetchUserForms() {
      try {
        const response = await fetch('/api/forms');
        if (response.ok) {
          const data = await response.json();
          setAvailableForms(data);
        }
      } catch (err) {
        console.error("Failed to load forms", err);
      }
    }
    fetchUserForms();
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setImageUrl(URL.createObjectURL(file));
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date) {
      setError("Nom de mission et date sont obligatoires.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("date", date);
      if (endDate) formData.append("endDate", endDate);
      formData.append("location", location);
      formData.append("virtualLink", virtualLink);
      formData.append("modality", modality);
      formData.append("category", category);
      if (maxAttendees) formData.append("maxAttendees", maxAttendees);
      if (price) formData.append("price", price);
      formData.append("tags", JSON.stringify(tags));
      if (image) formData.append("image", image);
      if (selectedFormId) formData.append("formId", selectedFormId);

      const response = await fetch("/api/events", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Ã‰chec de l'envoi du formulaire.");

      const data = await response.json();
      setSuccess("Mission initialisÃ©e avec succÃ¨s !");
      setTimeout(() => router.push(`/events/${data.event.id}`), 2000);
    } catch (err: any) {
      setError(err.message || "Erreur systÃ¨me inattendue.");
    } finally {
      setIsLoading(false);
    }
  };

  const stepColor = step === 1 ? 'var(--c-purple-600)' : step === 2 ? 'var(--c-teal-600)' : step === 3 ? 'var(--c-pink-600)' : 'var(--c-amber-600)';

  const nextStep = () => {
    setStep((s) => Math.min(s + 1, 4));
  };

  const prevStep = () => {
    setStep((s) => Math.max(s - 1, 1));
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', color: 'var(--color-text-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Progress HUD */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '2px', background: 'var(--color-background-secondary)', zIndex: 50 }}>
        <div 
          style={{ height: '100%', background: stepColor, width: `${(step / 4) * 100}%`, transition: 'width 0.5s ease-in-out' }}
        />
      </div>

      <header style={{ position: 'sticky', top: 0, zIndex: 40, background: 'var(--color-background-primary)', borderBottom: '0.5px solid var(--color-border-tertiary)', padding: '1rem 1.5rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <button onClick={() => router.back()} style={{ padding: '8px', background: 'transparent', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', cursor: 'pointer', color: 'var(--color-text-secondary)' }}>
              <ArrowLeft size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '8px', background: 'var(--c-amber-50)', borderRadius: '8px', display: 'flex' }}>
                <Rocket size={18} color="var(--c-amber-600)" />
              </div>
              <div>
                <h1 style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '4px' }}>CrÃ©ation de mission</h1>
                <p style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>Ã‰tape {step} sur 4</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--color-background-secondary)', padding: '4px', borderRadius: 'var(--border-radius-md)' }} className="hidden md:flex">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} style={{ 
                width: '32px', 
                height: '24px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '12px', 
                fontWeight: 500, 
                borderRadius: '6px',
                border: step === s ? '0.5px solid var(--color-border-secondary)' : 'none',
                background: step === s ? 'var(--color-background-primary)' : 'transparent',
                color: step === s ? 'var(--color-text-info)' : 'var(--color-text-tertiary)'
              }}>
                {s}
              </div>
            ))}
          </div>
        </div>
      </header>

      <main style={{ flex: 1, maxWidth: '800px', margin: '0 auto', width: '100%', padding: '3rem 1.5rem' }}>
        {error && (
          <div style={{ marginBottom: '2rem', padding: '1rem', background: 'var(--color-background-danger)', border: '0.5px solid var(--color-border-danger)', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <AlertCircle size={20} color="var(--color-text-danger)" />
            <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-danger)' }}>ERREUR : {error}</span>
          </div>
        )}

        {success && (
          <div style={{ marginBottom: '2rem', padding: '1rem', background: 'var(--color-background-success)', border: '0.5px solid var(--color-border-success)', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Check size={20} color="var(--color-text-success)" />
            <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-success)' }}>SUCCÃˆS : {success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          <div style={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', padding: '2.5rem', borderRadius: 'var(--border-radius-lg)', position: 'relative' }}>

            {step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <ClipboardList size={20} color="var(--color-text-info)" />
                  <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)' }}>Informations principales</h3>
                </div>
                
                <InputModule label="Nom de la mission" value={name} onChange={setName} placeholder="Nom de l'Ã©vÃ©nement..." />
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>CatÃ©gorie</label>
                    <select 
                      value={category} 
                      onChange={(e) => setCategory(e.target.value)}
                      style={{ 
                        width: '100%', 
                        background: 'var(--color-background-secondary)', 
                        border: '0.5px solid var(--color-border-tertiary)', 
                        borderRadius: 'var(--border-radius-md)', 
                        padding: '10px 12px', 
                        fontSize: '14px', 
                        color: 'var(--color-text-primary)', 
                        outline: 'none', 
                        transition: 'border-color 0.2s' 
                      }}
                    >
                      <option value="">SÃ©lectionner une catÃ©gorie...</option>
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Formulaire d'inscription</label>
                    <div style={{ position: 'relative' }}>
                      <FileText size={16} color="var(--color-text-tertiary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                      <select 
                        value={selectedFormId} 
                        onChange={(e) => setSelectedFormId(e.target.value)}
                        style={{ 
                          width: '100%', 
                          background: 'var(--color-background-secondary)', 
                          border: '0.5px solid var(--color-border-tertiary)', 
                          borderRadius: 'var(--border-radius-md)', 
                          padding: '10px 12px 10px 40px', 
                          fontSize: '14px', 
                          color: 'var(--color-text-primary)', 
                          outline: 'none', 
                          transition: 'border-color 0.2s' 
                        }}
                      >
                        <option value="">SÃ©lectionner un formulaire...</option>
                        {availableForms.map(form => (
                          <option key={form.id} value={form.id}>{form.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Description technique</label>
                  <textarea 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                    style={{ 
                      width: '100%', 
                      background: 'var(--color-background-secondary)', 
                      border: '0.5px solid var(--color-border-tertiary)', 
                      borderRadius: 'var(--border-radius-md)', 
                      padding: '10px 12px', 
                      fontSize: '14px', 
                      color: 'var(--color-text-primary)', 
                      outline: 'none', 
                      transition: 'border-color 0.2s', 
                      resize: 'vertical' 
                    }}
                    placeholder="DÃ©crivez les objectifs de la mission..."
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Mots-clÃ©s</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input 
                      type="text" 
                      value={newTag} 
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                      style={{ flex: 1, background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', padding: '10px 12px', fontSize: '14px', color: 'var(--color-text-primary)', outline: 'none' }}
                      placeholder="Ajouter un mot-clÃ©..."
                    />
                    <button type="button" onClick={handleAddTag} style={{ padding: '8px 12px', background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
                      <Plus size={18} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {tags.map(tag => (
                      <span key={tag} style={{ padding: '6px 12px', background: 'var(--color-background-info)', border: '0.5px solid var(--color-border-info)', borderRadius: 'var(--border-radius-md)', color: 'var(--color-text-info)', fontSize: '12px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {tag} <X size={14} style={{ cursor: 'pointer' }} onClick={() => handleRemoveTag(tag)} />
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Clock size={20} color="var(--color-text-info)" />
                  <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)' }}>Planification temporelle</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <InputModule label="DÃ©but de la mission" type="datetime-local" value={date} onChange={setDate} icon={Calendar} />
                  <InputModule label="Fin de la mission" type="datetime-local" value={endDate} onChange={setEndDate} icon={Clock} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>ModalitÃ©</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                    {['in-person', 'virtual', 'hybrid'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setModality(m as any)}
                        style={{
                          padding: '1.5rem 1rem',
                          border: `0.5px solid ${modality === m ? 'var(--color-border-primary)' : 'var(--color-border-tertiary)'}`, 
                          borderRadius: 'var(--border-radius-md)',
                          background: modality === m ? 'var(--color-background-secondary)' : 'var(--color-background-primary)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                          color: modality === m ? 'var(--color-text-info)' : 'var(--color-text-secondary)',
                          fontSize: '12px',
                          fontWeight: 500
                        }}
                      >
                        {m === 'virtual' ? <Globe size={20} /> : m === 'in-person' ? <Users size={20} /> : <Shield size={20} />}
                        <span>{m.replace('-', ' ')}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {modality !== 'virtual' && <InputModule label="CoordonnÃ©es physiques" value={location} onChange={setLocation} icon={MapPin} placeholder="Adresse physique..." />}
                {modality !== 'in-person' && <InputModule label="Lien d'accÃ¨s virtuel" value={virtualLink} onChange={setVirtualLink} icon={Globe} placeholder="https://mission.lien..." />}
              </div>
            )}

            {step === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Settings size={20} color="var(--color-text-info)" />
                  <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)' }}>DÃ©tails avancÃ©s</h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Visuel de la mission</label>
                  <div style={{ border: '0.5px dashed var(--color-border-primary)', borderRadius: 'var(--border-radius-lg)', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', background: 'var(--color-background-secondary)', cursor: 'pointer', position: 'relative' }}>
                    {imageUrl ? (
                      <img src={imageUrl} style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: 'var(--border-radius-md)' }} alt="AperÃ§u du visuel" />
                    ) : (
                      <>
                        <Upload size={24} color="var(--color-text-tertiary)" />
                        <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-tertiary)' }}>Uploader un visuel ou glisser-dÃ©poser</span>
                      </>
                    )}
                    <input type="file" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={handleImageChange} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <InputModule label="CapacitÃ© maximale" type="number" value={maxAttendees} onChange={setMaxAttendees} icon={Users} placeholder="IllimitÃ©" />
                  <InputModule label="CoÃ»t d'accÃ¨s" type="number" value={price} onChange={setPrice} icon={DollarSign} placeholder="0.00" />
                </div>
              </div>
            )}

            {step === 4 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Activity size={20} color="var(--color-text-info)" />
                  <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)' }}>VÃ©rification prÃ©-lancement</h3>
                </div>

                <div style={{ background: 'var(--color-background-secondary)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.5rem', borderRadius: 'var(--border-radius-md)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>Nom de la mission</div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name || "Non dÃ©fini"}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>Date</div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)' }}>{date ? new Date(date).toLocaleString('fr-FR') : "Manquante"}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>ModalitÃ©</div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)' }}>{modality}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginBottom: '4px' }}>Limite d'unitÃ©s</div>
                      <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-primary)' }}>{maxAttendees || "IllimitÃ©"}</div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" defaultChecked style={{ width: '18px', height: '18px', border: '0.5px solid var(--color-border-primary)', borderRadius: '4px', background: 'var(--color-background-primary)', appearance: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} />
                    <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Autorisation de dÃ©ploiement immÃ©diat</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-secondary)', cursor: 'pointer' }}>
                    <input type="checkbox" style={{ width: '18px', height: '18px', border: '0.5px solid var(--color-border-primary)', borderRadius: '4px', background: 'var(--color-background-primary)', appearance: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} />
                    <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Activer la tÃ©lÃ©mÃ©trie publique</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '2rem' }}>
            <button
              type="button"
              onClick={prevStep}
              disabled={step === 1}
              style={{ 
                padding: '12px 24px', 
                border: '0.5px solid var(--color-border-tertiary)', 
                fontSize: '14px', 
                fontWeight: 500, 
                borderRadius: 'var(--border-radius-md)', 
                background: 'transparent',
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
                opacity: step === 1 ? 0 : 1,
                transition: 'all 0.2s'
              }}
            >
              Ã‰tape prÃ©cÃ©dente
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={nextStep}
                style={{
                  padding: '12px 28px', 
                  background: 'var(--c-purple-600)', 
                  color: '#ffffff', 
                  fontSize: '14px', 
                  fontWeight: 500, 
                  borderRadius: 'var(--border-radius-md)', 
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  transition: 'background 0.2s'
                }}
              >
                Continuer <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  padding: '12px 32px', 
                  background: 'var(--c-teal-600)', 
                  color: '#ffffff', 
                  fontSize: '14px', 
                  fontWeight: 500, 
                  borderRadius: 'var(--border-radius-md)', 
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  transition: 'background 0.2s'
                }}
              >
                {isLoading ? <Zap size={16} /> : <Rocket size={16} />}
                Lancer la mission
              </button>
            )}
          </div>
        </form>
      </main>

      <div style={{ position: 'fixed', bottom: '2.5rem', right: '2.5rem', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', opacity: 0.8, pointerEvents: 'none', display: 'none' }} className="md:flex">
        <div style={{ display: 'flex', gap: '4px' }}>
          <div style={{ width: '4px', height: '16px', background: 'var(--c-purple-600)' }}></div>
          <div style={{ width: '4px', height: '16px', background: 'var(--c-teal-600)' }}></div>
          <div style={{ width: '4px', height: '16px', background: 'var(--c-pink-600)' }}></div>
        </div>
        <div style={{ fontSize: '11px', fontWeight: 500, textTransform: 'uppercase', color: 'var(--color-text-tertiary)' }}>Initialisation</div>
      </div>
    </div>
  );
}

