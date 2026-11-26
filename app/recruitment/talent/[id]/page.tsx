'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { TalentProfile, User, Experience, Education } from '@prisma/client';
import { 
  CalendarIcon, 
  BriefcaseIcon, 
  AcademicCapIcon, 
  LinkIcon, 
  ArrowTopRightOnSquareIcon, 
  EnvelopeIcon, 
  PhoneIcon 
} from '@heroicons/react/24/outline';
type TalentProfileWithRelations = Omit<TalentProfile, 'skills'> & {
  skills: string[]; // Frontend will work with array
  user: User & {
    experiences: Experience[];
    education: Education[];
    individualProfile?: { phoneNumber?: string | null } | null;
  };
};

export default function TalentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, status } = useSession();

  const [talentProfile, setTalentProfile] = useState<TalentProfileWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin'); // Redirect to login if not authenticated
    } else if (status === 'authenticated' && id) {
      fetchTalentProfile(id);
    }
  }, [status, id, router]);

  const fetchTalentProfile = async (profileId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/recruitment/talent-profiles?id=${profileId}`);
      if (response.ok) {
        const data: TalentProfileWithRelations = await response.json();
        setTalentProfile(data);
      } else if (response.status === 404) {
        setError('Talent profile non trouvé.');
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Échec du chargement du profil talent.');
      }
    } catch (err) {
      console.error('Error fetching talent profile:', err);
      setError('Une erreur inattendue est survenue lors du chargement du profil.');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-xl text-gray-600">Chargement du profil de talent...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl text-center">
        <p className="text-xl text-red-600">{error}</p>
      </div>
    );
  }

  if (!talentProfile) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl text-center">
        <p className="text-xl text-gray-600">Aucun profil de talent à afficher.</p>
      </div>
    );
  }

  const { user, bio, skills } = talentProfile;
  const { name, image, professionalTitle, linkedinUrl, githubUrl, websiteUrl, email, experiences, education } = user;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header Section */}
        <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 h-48 flex items-end p-6">
          <div className="flex items-center space-x-6">
            <div className="relative w-32 h-32 -mb-16 border-4 border-white rounded-full bg-gray-200 overflow-hidden shadow-md">
              {image ? (
                <img src={image} alt={name || 'User'} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl font-bold text-gray-500">
                  {name?.charAt(0) || '?'}
                </div>
              )}
            </div>
            <div className="pt-8">
              <h1 className="text-white text-3xl font-bold">{name || 'Nom Inconnu'}</h1>
              <p className="text-blue-100 text-lg">{professionalTitle || 'Titre professionnel non spécifié'}</p>
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="p-6 pt-20">
          {/* Contact Info & Socials */}
          <div className="mb-8 border-b pb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Informations de contact</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
              {email && (
                <p className="flex items-center"><EnvelopeIcon className="w-5 h-5 mr-2 text-gray-500" /> {email}</p>
              )}
              {user.individualProfile?.phoneNumber && (
                <p className="flex items-center"><PhoneIcon className="w-5 h-5 mr-2 text-gray-500" /> {user.individualProfile.phoneNumber}</p>
              )}
              {linkedinUrl && (
                <p className="flex items-center">
                  <LinkIcon className="w-5 h-5 mr-2 text-blue-600" />
                  <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">LinkedIn <ArrowTopRightOnSquareIcon className="w-4 h-4 inline ml-1" /></a>
                </p>
              )}
              {githubUrl && (
                <p className="flex items-center">
                  <LinkIcon className="w-5 h-5 mr-2 text-gray-800" />
                  <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="text-gray-800 hover:underline">GitHub <ArrowTopRightOnSquareIcon className="w-4 h-4 inline ml-1" /></a>
                </p>
              )}
              {websiteUrl && (
                <p className="flex items-center">
                  <LinkIcon className="w-5 h-5 mr-2 text-teal-600" />
                  <a href={websiteUrl} target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">Site Web <ArrowTopRightOnSquareIcon className="w-4 h-4 inline ml-1" /></a>
                </p>
              )}
            </div>
          </div>

          {/* Bio */}
          {bio && (
            <div className="mb-8 border-b pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">À propos de moi</h2>
              <p className="text-gray-700 leading-relaxed">{bio}</p>
            </div>
          )}

          {/* Skills */}
          {skills && skills.length > 0 && (
            <div className="mb-8 border-b pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Compétences</h2>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Experiences */}
          {experiences && experiences.length > 0 && (
            <div className="mb-8 border-b pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Expérience Professionnelle</h2>
              <div className="space-y-6">
                {experiences.map((exp) => (
                  <div key={exp.id} className="relative pl-8 border-l-2 border-gray-200">
                    <span className="absolute -left-2 top-0 w-4 h-4 bg-blue-500 rounded-full"></span>
                    <h3 className="text-lg font-medium text-gray-900">{exp.title}</h3>
                    <p className="text-gray-600">{exp.company} - {exp.location}</p>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <CalendarIcon className="w-4 h-4 mr-1" />
                      {exp.startDate.toLocaleDateString()} - {exp.endDate ? exp.endDate.toLocaleDateString() : 'Présent'}
                    </p>
                    {exp.description && <p className="text-gray-700 mt-2">{exp.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education && education.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Éducation</h2>
              <div className="space-y-6">
                {education.map((edu) => (
                  <div key={edu.id} className="relative pl-8 border-l-2 border-gray-200">
                    <span className="absolute -left-2 top-0 w-4 h-4 bg-purple-500 rounded-full"></span>
                    <h3 className="text-lg font-medium text-gray-900">{edu.degree} en {edu.fieldOfStudy}</h3>
                    <p className="text-gray-600">{edu.institution}</p>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <CalendarIcon className="w-4 h-4 mr-1" />
                      {edu.startDate.toLocaleDateString()} - {edu.endDate ? edu.endDate.toLocaleDateString() : 'En cours'}
                    </p>
                    {edu.description && <p className="text-gray-700 mt-2">{edu.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
