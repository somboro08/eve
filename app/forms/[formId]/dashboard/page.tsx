'use client';

import { Fragment, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { FormConfig } from "@/app/formbuilder/types/form-types";
import {
  Loader2,
  ArrowLeft,
  FileText,
  Users,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Download,
  Share2,
  Eye,
  BarChart3,
  PieChart,
  TrendingUp,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink
} from "lucide-react";
import Link from "next/link";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface FormResponse {
  id: string;
  createdAt: string;
  answers: Record<string, any>;
}

function getStatusStyle(status: string): React.CSSProperties {
  if (status === 'published') {
    return { background: 'var(--color-background-success)', color: 'var(--color-text-success)' };
  }
  if (status === 'archived') {
    return { background: 'var(--color-background-tertiary)', color: 'var(--color-text-tertiary)' };
  }
  return { background: 'var(--color-background-warning)', color: 'var(--color-text-warning)' };
}

function getStatusLabel(status: string) {
  return status === 'published' ? 'Publié' : status === 'archived' ? 'Archivé' : 'Brouillon';
}

export default function FormDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const formId = params.formId as string;

  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedResponse, setExpandedResponse] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState('week');

  useEffect(() => {
    if (sessionStatus === 'loading') return;
    if (sessionStatus === 'unauthenticated') {
      router.push('/api/auth/signin');
      return;
    }
    if (!formId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const formRes = await fetch(`/api/forms/${formId}`);
        if (!formRes.ok) {
          throw new Error('Formulaire non trouvé');
        }
        const formData = await formRes.json();
        setFormConfig(formData.content);

        const responsesRes = await fetch(`/api/forms/${formId}/responses`);
        if (!responsesRes.ok) {
          throw new Error('Erreur lors du chargement des réponses');
        }
        const responsesData = await responsesRes.json();
        setResponses(responsesData);
      } catch (error: any) {
        setErrorMessage(error.message || 'Erreur lors du chargement des données');
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [formId, sessionStatus, router]);

  const handleCopyLink = () => {
    const publicUrl = `${window.location.origin}/f/${formId}`;
    navigator.clipboard.writeText(publicUrl).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    });
  };

  // Statistiques
  const totalResponses = responses.length;
  const uniqueRespondents = new Set(responses.map(r => r.answers?.respondentEmail || r.answers?.email || r.id)).size;
  const answerableFields = formConfig?.sections.flatMap(section => section.fields).filter(field => !['section', 'divider', 'html'].includes(field.type)) ?? [];
  const completionRate = responses.length && answerableFields.length
    ? Math.round(responses.reduce((sum, response) => {
        const completed = answerableFields.filter(field => {
          const answer = response.answers?.[field.id];
          return answer !== undefined && answer !== null && answer !== '' && (!Array.isArray(answer) || answer.length > 0);
        }).length;
        return sum + completed / answerableFields.length;
      }, 0) / responses.length * 100)
    : 0;
  const lastWeekResponses = responses.filter(r => {
    const date = new Date(r.createdAt);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return date >= weekAgo;
  }).length;

  // Données pour les graphiques
  const responsesByDate = responses.reduce((acc: any, response) => {
    const date = new Date(response.createdAt).toLocaleDateString();
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const chartData = Object.entries(responsesByDate).map(([date, count]) => ({
    date,
    réponses: count
  }));

  const rangeStart = new Date();
  if (selectedTimeRange === 'week') rangeStart.setDate(rangeStart.getDate() - 6);
  if (selectedTimeRange === 'month') rangeStart.setDate(rangeStart.getDate() - 29);
  const filteredResponses = selectedTimeRange === 'all' ? responses : responses.filter((response) => new Date(response.createdAt) >= rangeStart);
  const filteredByDate = filteredResponses.reduce((acc: Record<string, number>, response) => {
    const date = new Date(response.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});
  const filteredChartData = Object.entries(filteredByDate).map(([date, count]) => ({ date, count }));

  // Analyse des questions
  const questionStats = formConfig?.sections.flatMap(section => section.fields.map(field => ({ ...field, sectionTitle: section.title }))).map(field => {
    const answers = filteredResponses.map(r => r.answers?.[field.id]).filter(a => a !== undefined && a !== null && a !== '');
    const answerCount = answers.length;

    let stats = {
      fieldId: field.id,
      label: field.label,
      type: field.type,
      sectionTitle: field.sectionTitle,
      total: answerCount,
      responseRate: filteredResponses.length ? Math.round(answerCount / filteredResponses.length * 100) : 0,
      answers: {} as Record<string, number>,
      choiceTotal: 0,
      average: null as number | null,
      averageLength: null as number | null,
    };

    if (field.type === 'select' || field.type === 'radio' || field.type === 'checkbox') {
      answers.forEach(answer => {
        if (Array.isArray(answer)) {
          answer.forEach(val => {
            const answerLabel = field.options?.find((option) => option.value === String(val))?.label || String(val);
            stats.answers[answerLabel] = (stats.answers[answerLabel] || 0) + 1;
          });
        } else if (answer) {
          const answerLabel = field.options?.find((option) => option.value === String(answer))?.label || String(answer);
          stats.answers[answerLabel] = (stats.answers[answerLabel] || 0) + 1;
        }
      });
    }

    stats.choiceTotal = Object.values(stats.answers).reduce((sum, count) => sum + count, 0);
    if (['rating', 'scale', 'number'].includes(field.type)) {
      const numericAnswers = answers.map(Number).filter(Number.isFinite);
      stats.average = numericAnswers.length ? Number((numericAnswers.reduce((sum, value) => sum + value, 0) / numericAnswers.length).toFixed(1)) : null;
    }
    if (['text', 'textarea', 'email', 'phone', 'url', 'address'].includes(field.type)) {
      const lengths = answers.map((answer) => String(answer).trim().length).filter(Boolean);
      stats.averageLength = lengths.length ? Math.round(lengths.reduce((sum, length) => sum + length, 0) / lengths.length) : null;
    }
    return stats;
  }).filter(stat => stat.total > 0); // Only show questions with responses

  const COLORS = ['#6c63ff', '#12a594', '#f97373', '#d946ef', '#f59e0b', '#0ea5e9', '#84cc16'];

  if (loading || sessionStatus === 'loading') {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--c-purple-600)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <p style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-secondary)' }}>Chargement du tableau de bord...</p>
          <style jsx>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '2rem', maxWidth: '600px', width: '100%', textAlign: 'center' }}>
          <div style={{ padding: '0.75rem', background: 'var(--color-background-danger)', borderRadius: 'var(--border-radius-md)', width: 'fit-content', margin: '0 auto 1rem auto' }}>
            <XCircle size={32} color="var(--color-text-danger)" />
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '8px' }}>Une erreur est survenue</h2>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>{errorMessage}</p>
          <Link
            href="/forms"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '10px 20px', background: 'var(--color-background-info)', color: 'var(--color-text-info)', borderRadius: 'var(--border-radius-md)', textDecoration: 'none', fontSize: '16px', fontWeight: 500 }}
          >
            <ArrowLeft size={16} style={{ marginRight: '8px' }} />
            Retour aux formulaires
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background-tertiary)', color: 'var(--color-text-primary)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 1.5rem' }}>
        {/* Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2.5rem' }}>
          <Link
            href="/forms"
            style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--color-text-secondary)', textDecoration: 'none', fontSize: '16px', fontWeight: 500 }}
          >
            <ArrowLeft size={16} style={{ marginRight: '8px' }} />
            Retour aux formulaires
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={handleCopyLink}
              style={{ display: 'inline-flex', alignItems: 'center', padding: '8px 14px', fontSize: '15px', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-primary)', color: 'var(--color-text-secondary)', cursor: 'pointer' }}
            >
              {copiedLink ? (
                <>
                  <CheckCircle size={14} style={{ marginRight: '8px', color: 'var(--color-text-success)' }} />
                  <span style={{ color: 'var(--color-text-success)' }}>Copié !</span>
                </>
              ) : (
                <>
                  <Copy size={14} style={{ marginRight: '8px' }} />
                  Copier le lien
                </>
              )}
            </button>
            <Link
              href={`/f/${formId}`}
              target="_blank"
              style={{ display: 'inline-flex', alignItems: 'center', padding: '8px 14px', fontSize: '15px', background: 'var(--c-purple-600)', color: '#ffffff', borderRadius: 'var(--border-radius-md)', textDecoration: 'none' }}
            >
              <ExternalLink size={14} style={{ marginRight: '8px' }} />
              Voir le formulaire
            </Link>
          </div>
        </div>

        {/* En-tête */}
        <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '2rem', marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '8px' }}>
                <div style={{ padding: '0.75rem', background: 'var(--c-purple-50)', borderRadius: 'var(--border-radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={24} color="var(--c-purple-600)" />
                </div>
                <h1 style={{ fontSize: '24px', fontWeight: 500, color: 'var(--color-text-primary)', margin: 0 }}>{formConfig?.title}</h1>
              </div>
              {formConfig?.description && (
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '16px', lineHeight: '1.6', marginLeft: '60px' }}>{formConfig.description}</p>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ padding: '6px 12px', borderRadius: 'var(--border-radius-md)', fontSize: '14px', fontWeight: 500, ...getStatusStyle(formConfig?.status || 'draft') }}>
                {getStatusLabel(formConfig?.status || 'draft')}
              </span>
            </div>
          </div>
        </div>

        {/* Statistiques principales */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
          <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <p style={{ fontSize: '16px', color: 'var(--color-text-secondary)' }}>Total réponses</p>
              <Users size={18} color="var(--c-purple-600)" />
            </div>
            <p style={{ fontSize: '24px', fontWeight: 500, color: 'var(--color-text-primary)' }}>{totalResponses}</p>
            <p style={{ fontSize: '14px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
              +{lastWeekResponses} cette semaine
            </p>
          </div>

          <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <p style={{ fontSize: '16px', color: 'var(--color-text-secondary)' }}>Répondants uniques</p>
              <Users size={18} color="var(--c-teal-600)" />
            </div>
            <p style={{ fontSize: '24px', fontWeight: 500, color: 'var(--color-text-primary)' }}>{uniqueRespondents}</p>
          </div>

          <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <p style={{ fontSize: '16px', color: 'var(--color-text-secondary)' }}>Taux de complétion</p>
              <TrendingUp size={18} color="var(--c-coral-600)" />
            </div>
            <p style={{ fontSize: '24px', fontWeight: 500, color: 'var(--color-text-primary)' }}>
              {completionRate}%
            </p>
          </div>

          <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <p style={{ fontSize: '16px', color: 'var(--color-text-secondary)' }}>Dernière réponse</p>
              <Clock size={18} color="var(--c-pink-600)" />
            </div>
            <p style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)' }}>
              {responses.length > 0
                ? new Date(responses[0].createdAt).toLocaleDateString('fr-FR')
                : 'Aucune réponse'
              }
            </p>
          </div>
        </div>

        {/* Graphiques */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.75rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-secondary)', fontSize: '14px' }}>
            Période des graphiques
            <select value={selectedTimeRange} onChange={(event) => setSelectedTimeRange(event.target.value)} style={{ padding: '8px 10px', border: '1px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)', background: 'var(--color-background-primary)', color: 'var(--color-text-primary)' }}>
              <option value="week">7 derniers jours</option>
              <option value="month">30 derniers jours</option>
              <option value="all">Depuis le début</option>
            </select>
          </label>
        </div>
        {responses.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(400px, 100%), 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
            {/* Évolution des réponses */}
            <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem' }}>Évolution des réponses</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={filteredChartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-tertiary)" />
                  <XAxis dataKey="date" stroke="var(--color-text-tertiary)" fontSize={12} />
                  <YAxis stroke="var(--color-text-tertiary)" fontSize={12} />
                  <Tooltip
                    contentStyle={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)' }}
                    labelStyle={{ color: 'var(--color-text-primary)' }}
                    itemStyle={{ color: 'var(--color-text-secondary)' }}
                  />
                  <Line type="monotone" dataKey="count" name="Réponses" stroke="#6c63ff" strokeWidth={3} dot={{ r: 4, fill: '#6c63ff' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Distribution des réponses */}
            <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem' }}>Distribution des réponses</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={filteredChartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-tertiary)" />
                  <XAxis dataKey="date" stroke="var(--color-text-tertiary)" fontSize={12} />
                  <YAxis stroke="var(--color-text-tertiary)" fontSize={12} />
                  <Tooltip
                    contentStyle={{ background: 'var(--color-background-primary)', border: '0.5px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-md)' }}
                    labelStyle={{ color: 'var(--color-text-primary)' }}
                    itemStyle={{ color: 'var(--color-text-secondary)' }}
                  />
                  <Bar dataKey="count" name="Réponses" radius={[5, 5, 0, 0]}>
                    {filteredChartData.map((entry, index) => <Cell key={`${entry.date}-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Analyse des questions */}
        {responses.length > 0 && questionStats && questionStats.length > 0 && (
          <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', padding: '1.5rem', marginBottom: '2.5rem' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '1rem' }}>Analyse des questions</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: '1rem' }}>
              {questionStats.map((stat, index) => (
                <Fragment key={stat.fieldId}>
                {(index === 0 || questionStats[index - 1].sectionTitle !== stat.sectionTitle) && <h4 key={`section-${stat.sectionTitle}`} style={{ gridColumn: '1 / -1', margin: '0.5rem 0 0', color: 'var(--color-text-secondary)', fontSize: '14px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{stat.sectionTitle}</h4>}
                <div key={stat.fieldId} style={{ padding: '1rem', border: '1px solid var(--color-border-tertiary)', borderRadius: 'var(--border-radius-lg)', background: 'var(--color-background-primary)' }}>
                  <p style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '8px' }}>{stat.label}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                    <span style={{ padding: '4px 8px', borderRadius: '999px', background: '#ede9fe', color: '#5b4acb', fontSize: '12px', fontWeight: 600 }}>{stat.total} réponse{stat.total === 1 ? '' : 's'}</span>
                    <span style={{ padding: '4px 8px', borderRadius: '999px', background: '#ccfbf1', color: '#0f766e', fontSize: '12px', fontWeight: 600 }}>{stat.responseRate}% de réponse</span>
                    {stat.average !== null && <span style={{ padding: '4px 8px', borderRadius: '999px', background: '#ffedd5', color: '#c2410c', fontSize: '12px', fontWeight: 600 }}>Moyenne : {stat.average}</span>}
                    {stat.averageLength !== null && <span style={{ padding: '4px 8px', borderRadius: '999px', background: '#dbeafe', color: '#1d4ed8', fontSize: '12px', fontWeight: 600 }}>{stat.averageLength} caractères en moyenne</span>}
                  </div>
                  {(stat.type === 'select' || stat.type === 'radio' || stat.type === 'checkbox') ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {Object.keys(stat.answers).length > 0 && (
                        <div style={{ width: '100%', height: 210, marginBottom: '4px' }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <RePieChart>
                              <Pie data={Object.entries(stat.answers).map(([name, value]) => ({ name, value }))} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                                {Object.entries(stat.answers).map(([answer], colorIndex) => <Cell key={answer} fill={COLORS[colorIndex % COLORS.length]} />)}
                              </Pie>
                              <Tooltip />
                              <Legend verticalAlign="bottom" height={32} />
                            </RePieChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                      {Object.entries(stat.answers).map(([answer, count]: [string, number], i) => (
                        <div key={answer} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '4px' }}>
                              <span style={{ color: 'var(--color-text-secondary)' }}>{answer}</span>
                              <span style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>
                                {stat.choiceTotal ? Math.round((count / stat.choiceTotal) * 100) : 0}%
                              </span>
                            </div>
                            <div style={{ width: '100%', background: 'var(--color-background-secondary)', borderRadius: 'var(--border-radius-md)', height: '8px' }}>
                              <div
                                style={{ background: COLORS[i % COLORS.length], height: '100%', borderRadius: 'inherit', width: `${stat.choiceTotal ? (count / stat.choiceTotal) * 100 : 0}%` }}
                              />
                            </div>
                          </div>
                          <span style={{ fontSize: '14px', color: 'var(--color-text-tertiary)', width: '32px', textAlign: 'right' }}>{count}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
                      {stat.total} réponse{stat.total > 1 ? 's' : ''}
                    </p>
                  )}
                </div>
                </Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Liste des réponses détaillées */}
        <div style={{ background: 'var(--color-background-primary)', borderRadius: 'var(--border-radius-lg)', border: '0.5px solid var(--color-border-tertiary)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '0.5px solid var(--color-border-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--color-text-primary)' }}>
              Réponses détaillées ({responses.length})
            </h3>
            <button style={{ padding: '8px', background: 'transparent', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
              <Download size={16} />
            </button>
          </div>

          {responses.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <div style={{ padding: '1rem', background: 'var(--color-background-secondary)', borderRadius: '50%', width: 'fit-content', margin: '0 auto 1rem auto' }}>
                <MessageSquare size={32} color="var(--color-text-tertiary)" />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: '8px' }}>Aucune réponse pour le moment</h3>
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
                Partagez votre formulaire pour commencer à collecter des réponses.
              </p>
              <button
                onClick={handleCopyLink}
                style={{ display: 'inline-flex', alignItems: 'center', padding: '10px 20px', background: 'var(--c-purple-600)', color: '#ffffff', borderRadius: 'var(--border-radius-md)', border: 'none', cursor: 'pointer', fontSize: '16px', fontWeight: 500 }}
              >
                <Copy size={16} style={{ marginRight: '8px' }} />
                Copier le lien du formulaire
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', border: 'none' }}>
              {responses.map((response) => (
                <div key={response.id} style={{ padding: '1rem 1.5rem', borderBottom: '0.5px solid var(--color-border-tertiary)', transition: 'background 0.2s', cursor: 'pointer' }} onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-background-secondary)'} onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                  <div
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                    onClick={() => setExpandedResponse(
                      expandedResponse === response.id ? null : response.id
                    )}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <Calendar size={16} color="var(--color-text-tertiary)" />
                      <span style={{ fontSize: '15px', color: 'var(--color-text-secondary)' }}>
                        {new Date(response.createdAt).toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '14px', color: 'var(--color-text-tertiary)' }}>
                        {Object.keys(response.answers).length} champ(s)
                      </span>
                      {expandedResponse === response.id ? (
                        <ChevronUp size={16} color="var(--color-text-tertiary)" />
                      ) : (
                        <ChevronDown size={16} color="var(--color-text-tertiary)" />
                      )}
                    </div>
                  </div>

                  {expandedResponse === response.id && (
                    <div style={{ marginTop: '1rem', paddingLeft: '1rem', borderLeft: '0.5px solid var(--color-border-tertiary)' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', paddingTop: '1rem' }}>
                        {Object.entries(response.answers).map(([fieldId, answer]) => {
                          const field = formConfig?.sections
                            .flatMap(s => s.fields)
                            .find(f => f.id === fieldId);

                          return (
                            <div key={fieldId} style={{ background: 'var(--color-background-secondary)', padding: '0.75rem', borderRadius: 'var(--border-radius-md)' }}>
                              <p style={{ fontSize: '14px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '4px' }}>
                                {field?.label || (fieldId === 'respondentEmail' ? 'E-mail du répondant' : fieldId)}
                              </p>
                              <p style={{ fontSize: '15px', color: 'var(--color-text-primary)', wordBreak: 'break-word' }}>
                                {answer && typeof answer === 'object' && !Array.isArray(answer) && answer.url ? (
                                  <a href={answer.url} target="_blank" rel="noreferrer" style={{ color: 'var(--color-text-info)', textDecoration: 'underline' }}>{answer.name || 'Ouvrir le fichier'}</a>
                                ) : typeof answer === 'boolean'
                                  ? (answer ? 'Oui' : 'Non')
                                  : Array.isArray(answer)
                                  ? answer.join(', ')
                                  : String(answer) || '—'
                                }
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
