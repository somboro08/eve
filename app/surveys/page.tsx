'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { PlusCircle, Search, Copy } from "lucide-react";
import Link from "next/link";

interface Survey {
  id: string;
  name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function SurveysPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [copiedSurveyId, setCopiedSurveyId] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin');
    }
    if (status === 'authenticated') {
      fetchSurveys();
    }
  }, [status, router]);

  const fetchSurveys = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/surveys');
      if (!response.ok) {
        throw new Error('Failed to fetch surveys');
      }
      const data = await response.json();
      setSurveys(data);
    } catch (error) {
      console.error("Error fetching surveys:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewSurvey = async () => {
    setCreating(true);
    try {
      const response = await fetch('/api/surveys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: 'Nouveau Sondage' }), // Default name
      });

      if (!response.ok) {
        throw new Error('Failed to create survey');
      }

      const newSurvey = await response.json();
      router.push(`/surveys/${newSurvey.id}/builder`);
    } catch (error) {
      console.error("Error creating new survey:", error);
    } finally {
      setCreating(false);
    }
  };

  const handleCopyLink = (surveyId: string) => {
    const publicUrl = `${window.location.origin}/s/${surveyId}`;
    navigator.clipboard.writeText(publicUrl).then(() => {
      setCopiedSurveyId(surveyId);
      setTimeout(() => setCopiedSurveyId(null), 2000); // Reset after 2 seconds
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-xl">Loading surveys...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-6">Mes Sondages</h1>
        <p className="text-lg text-gray-600 mb-8">
          Créez, gérez et analysez vos sondages pour collecter des informations précieuses.
        </p>

        <div className="flex justify-between items-center mb-8">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Rechercher des sondages..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          </div>
          <button
            onClick={handleCreateNewSurvey}
            disabled={creating}
            className="flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <PlusCircle className="mr-2" size={20} />
            {creating ? 'Création...' : 'Nouveau Sondage'}
          </button>
        </div>

        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          {surveys.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <PlusCircle className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun sondage</h3>
              <p className="mt-1 text-sm text-gray-500">
                Commencez par créer votre premier sondage.
              </p>
              <div className="mt-6">
                <button
                  onClick={handleCreateNewSurvey}
                  disabled={creating}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <PlusCircle className="-ml-1 mr-2 h-5 w-5" />
                  {creating ? 'Création...' : 'Créer un nouveau sondage'}
                </button>
              </div>
            </div>
          ) : (
            <ul role="list" className="divide-y divide-gray-200">
              {surveys.map((survey) => (
                <li key={survey.id}>
                  <div className="block hover:bg-gray-50">
                    <div className="px-4 py-4 sm:px-6">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-blue-600 truncate">{survey.name}</p>
                        <div className="ml-2 flex-shrink-0 flex">
                          <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            survey.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {survey.status}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 sm:flex sm:justify-between">
                        <div className="sm:flex">
                          <p className="flex items-center text-sm text-gray-500">
                            Créé le: {new Date(survey.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                          <Link href={`/surveys/${survey.id}/builder`} className="text-blue-600 hover:text-blue-900 mr-4">
                            Modifier
                          </Link>
                          <Link href={`/surveys/${survey.id}/dashboard`} className="text-green-600 hover:text-green-900 mr-4"> {/* Added mr-4 */}
                            Tableau de bord
                          </Link>
                          {survey.status === 'published' && ( // Conditionally render copy button
                            <button
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent Link navigation
                                handleCopyLink(survey.id);
                              }}
                              className="text-gray-500 hover:text-blue-600 flex items-center"
                              title="Copier le lien du sondage"
                            >
                              <Copy className="w-4 h-4 mr-1" />
                              {copiedSurveyId === survey.id ? 'Copié!' : 'Copier le lien'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
