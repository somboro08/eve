'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Link as LinkIcon,
  Loader2,
  Mail,
  MapPin,
  Star,
} from 'lucide-react';
import RecruitTalentButton from '@/components/marketplace/RecruitTalentButton';

interface Experience {
  id: string;
  title: string;
  company: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
}

interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string | null;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
}

interface MarketplaceProfileDetail {
  id: string;
  userId: string;
  bio?: string | null;
  headline?: string | null;
  profilePictureUrl?: string | null;
  skills?: string[] | null;
  servicesOffered?: string[] | null;
  hourlyRate?: number | null;
  dailyRate?: number | null;
  projectRate?: number | null;
  currency?: string | null;
  availabilityStatus?: string | null;
  experienceYears?: number | null;
  companyName?: string | null;
  industry?: string | null;
  user: {
    id: string;
    name?: string | null;
    image?: string | null;
    email?: string | null;
    professionalTitle?: string | null;
    bio?: string | null;
    linkedinUrl?: string | null;
    githubUrl?: string | null;
    websiteUrl?: string | null;
    experiences?: Experience[];
    education?: Education[];
    staffListing?: {
      id: string;
      rating?: number | null;
      reviewsCount?: number | null;
      experience?: string | null;
    } | null;
  };
}

const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : '';

const formatPeriod = (start?: string | null, end?: string | null) =>
  `${formatDate(start)} — ${end ? formatDate(end) : "Aujourd'hui"}`;

export default function MarketplaceTalentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [profile, setProfile] = useState<MarketplaceProfileDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/recruitment/marketplace-profiles?id=${encodeURIComponent(id!)}`, {
          cache: 'no-store',
        });
        if (res.status === 404) {
          if (!cancelled) setError('Ce profil n’existe pas ou n’est plus disponible.');
          return;
        }
        if (!res.ok) {
          throw new Error('Impossible de charger ce profil.');
        }
        const data = (await res.json()) as MarketplaceProfileDetail;
        if (!cancelled) setProfile(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Impossible de charger ce profil.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="mb-3 text-2xl font-bold text-gray-900">Profil indisponible</h1>
        <p className="mb-8 text-gray-500">{error || 'Ce profil n’est plus disponible.'}</p>
        <Link
          href="/recruitment/marketplace?tab=talent"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft size={16} /> Retour au marketplace
        </Link>
      </div>
    );
  }

  const { user } = profile;
  const name = user.name || 'Talent EventFlow';
  const headline = profile.headline || user.professionalTitle || 'Talent EventFlow';
  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const services = Array.isArray(profile.servicesOffered) ? profile.servicesOffered : [];
  const experiences = user.experiences ?? [];
  const education = user.education ?? [];
  const currency = profile.currency || '€';
  const isAvailable = !profile.availabilityStatus || /^avail/i.test(profile.availabilityStatus);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="mx-auto max-w-5xl px-6 pt-10">
        <Link
          href="/recruitment/marketplace?tab=talent"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} /> Retour au marketplace
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main column */}
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-gray-100 bg-gray-100">
                  {profile.profilePictureUrl || user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.profilePictureUrl || user.image || ''}
                      alt={name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-gray-400">
                      {name.charAt(0)}
                    </div>
                  )}
                  {isAvailable && (
                    <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white bg-green-500" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl font-bold text-gray-900">{name}</h1>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-gray-400">
                    {headline}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                    {isAvailable ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 font-medium text-green-700">
                        <CheckCircle2 size={14} /> Disponible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 font-medium text-gray-600">
                        {profile.availabilityStatus || 'Indisponible'}
                      </span>
                    )}
                    {typeof user.staffListing?.rating === 'number' && user.staffListing.rating > 0 && (
                      <span className="inline-flex items-center gap-1 text-gray-600">
                        <Star size={14} className="text-amber-400" />
                        {user.staffListing.rating.toFixed(1)}
                        {user.staffListing.reviewsCount ? (
                          <span className="text-gray-400">
                            ({user.staffListing.reviewsCount} avis)
                          </span>
                        ) : null}
                      </span>
                    )}
                    {profile.experienceYears ? (
                      <span className="inline-flex items-center gap-1 text-gray-600">
                        <Briefcase size={14} />
                        {profile.experienceYears} an{profile.experienceYears > 1 ? 's' : ''}{' '}
                        d&apos;expérience
                      </span>
                    ) : null}
                  </div>

                  {skills.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg bg-gray-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-600"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {(profile.bio || user.bio) && (
                <div className="mt-8 border-t border-gray-100 pt-6">
                  <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-gray-400">
                    À propos
                  </h2>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">
                    {profile.bio || user.bio}
                  </p>
                </div>
              )}

              {services.length > 0 && (
                <div className="mt-8 border-t border-gray-100 pt-6">
                  <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-gray-400">
                    Services proposés
                  </h2>
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {services.map((service) => (
                      <li
                        key={service}
                        className="flex items-center gap-2 text-sm text-gray-600"
                      >
                        <CheckCircle2 size={15} className="text-blue-500" /> {service}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {experiences.length > 0 && (
              <section className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
                <h2 className="mb-6 flex items-center gap-2 text-lg font-bold text-gray-900">
                  <Briefcase size={18} className="text-blue-600" /> Expérience professionnelle
                </h2>
                <div className="space-y-6">
                  {experiences.map((exp) => (
                    <div key={exp.id} className="border-l-2 border-gray-100 pl-5">
                      <h3 className="font-semibold text-gray-900">{exp.title}</h3>
                      <p className="text-sm text-gray-600">
                        {exp.company}
                        {exp.location ? ` · ${exp.location}` : ''}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                        <CalendarDays size={13} /> {formatPeriod(exp.startDate, exp.endDate)}
                      </p>
                      {exp.description && (
                        <p className="mt-2 text-sm leading-relaxed text-gray-600">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {education.length > 0 && (
              <section className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm">
                <h2 className="mb-6 flex items-center gap-2 text-lg font-bold text-gray-900">
                  <GraduationCap size={18} className="text-blue-600" /> Formation
                </h2>
                <div className="space-y-6">
                  {education.map((entry) => (
                    <div key={entry.id} className="border-l-2 border-gray-100 pl-5">
                      <h3 className="font-semibold text-gray-900">
                        {entry.degree}
                        {entry.fieldOfStudy ? ` en ${entry.fieldOfStudy}` : ''}
                      </h3>
                      <p className="text-sm text-gray-600">{entry.institution}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                        <CalendarDays size={13} /> {formatPeriod(entry.startDate, entry.endDate)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-gray-400">
                Tarifs indicatifs
              </h2>
              <div className="space-y-3 text-sm">
                {profile.hourlyRate ? (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Taux horaire</span>
                    <span className="font-bold text-gray-900">
                      {profile.hourlyRate} {currency}/h
                    </span>
                  </div>
                ) : null}
                {profile.dailyRate ? (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Taux journalier</span>
                    <span className="font-bold text-gray-900">
                      {profile.dailyRate} {currency}/j
                    </span>
                  </div>
                ) : null}
                {profile.projectRate ? (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Par projet</span>
                    <span className="font-bold text-gray-900">
                      {profile.projectRate} {currency}
                    </span>
                  </div>
                ) : null}
                {!profile.hourlyRate && !profile.dailyRate && !profile.projectRate && (
                  <p className="text-gray-500">Tarifs à discuter avec le talent.</p>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-gray-400">
                Contacter ce talent
              </h2>
              <div className="space-y-3">
                {user.staffListing?.id ? (
                  <RecruitTalentButton
                    staffId={user.staffListing.id}
                    talentName={name}
                    label="Envoyer une demande de recrutement"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition-all hover:bg-blue-700"
                  />
                ) : null}

                {user.email ? (
                  <a
                    href={`mailto:${user.email}?subject=${encodeURIComponent(
                      `Opportunité de collaboration — ${name}`
                    )}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-700 transition-all hover:bg-gray-50"
                  >
                    <Mail size={15} /> Écrire un e-mail
                  </a>
                ) : (
                  <p className="text-xs text-gray-400">
                    Aucune adresse de contact n’est renseignée.
                  </p>
                )}
              </div>
            </section>

            {(user.linkedinUrl || user.githubUrl || user.websiteUrl || profile.companyName) && (
              <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-gray-400">
                  Informations
                </h2>
                <div className="space-y-3 text-sm">
                  {profile.companyName && (
                    <p className="flex items-center gap-2 text-gray-600">
                      <Briefcase size={15} className="text-gray-400" /> {profile.companyName}
                    </p>
                  )}
                  {profile.industry && (
                    <p className="flex items-center gap-2 text-gray-600">
                      <MapPin size={15} className="text-gray-400" /> {profile.industry}
                    </p>
                  )}
                  {user.linkedinUrl && (
                    <a
                      href={user.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 hover:underline"
                    >
                      <LinkIcon size={15} /> LinkedIn
                    </a>
                  )}
                  {user.githubUrl && (
                    <a
                      href={user.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-gray-700 hover:underline"
                    >
                      <LinkIcon size={15} /> GitHub
                    </a>
                  )}
                  {user.websiteUrl && (
                    <a
                      href={user.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-teal-600 hover:underline"
                    >
                      <LinkIcon size={15} /> Site web
                    </a>
                  )}
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
