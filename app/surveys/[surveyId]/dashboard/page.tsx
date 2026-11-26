'use client';

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { FormConfig } from "@/app/formbuilder/types/form-types";
import { Loader2, FolderOpen, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface SurveyResponse {
  id: string;
  createdAt: string;
  answers: Record<string, any>;
}

export default function SurveyDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const surveyId = params.surveyId as string;

  const [formConfig, setFormConfig] = useState<FormConfig | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (sessionStatus === 'loading') return;
    if (sessionStatus === 'unauthenticated') {
      router.push('/api/auth/signin');
      return;
    }
    if (!surveyId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch survey config
        const surveyRes = await fetch(`/api/surveys/${surveyId}`);
        if (!surveyRes.ok) {
          throw new Error('Failed to fetch survey details');
        }
        const surveyData = await surveyRes.json();
        setFormConfig(surveyData.content);

        // Fetch survey responses
        const responsesRes = await fetch(`/api/surveys/${surveyId}/responses`);
        if (!responsesRes.ok) {
          throw new Error('Failed to fetch survey responses');
        }
        const responsesData = await responsesRes.json();
        setResponses(responsesData);
      } catch (error: any) {
        setErrorMessage(error.message || 'Error loading dashboard data.');
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [surveyId, sessionStatus, router]);

  if (loading || sessionStatus === 'loading') {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
        <p className="ml-4 text-xl text-gray-700">Chargement du tableau de bord...</p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-red-50">
        <div className="p-8 bg-white rounded-lg shadow-md text-center">
          <p className="text-xl text-red-700 mt-4">{errorMessage}</p>
          <p className="text-gray-600 mt-2">Veuillez vérifier vos permissions ou réessayer plus tard.</p>
          <Link href="/surveys" className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            <ArrowLeft className="h-4 w-4 mr-2" /> Retour aux sondages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <Link href="/surveys" className="text-blue-600 hover:underline flex items-center mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Retour aux sondages
        </Link>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Tableau de Bord: {formConfig?.title}</h1>
        <p className="text-lg text-gray-600 mb-6">{formConfig?.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800">Total des Réponses</h2>
            <p className="text-5xl font-bold text-blue-600 mt-2">{responses.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800">Statut du Sondage</h2>
            <p className={`text-3xl font-bold mt-2 ${formConfig?.status === 'published' ? 'text-green-600' : 'text-gray-600'}`}>
              {formConfig?.status
                ? formConfig.status.charAt(0).toUpperCase() + formConfig.status.slice(1)
                : 'Brouillon'}
            </p>
          </div>
          {/* Add more general stats here */}
        </div>

        <h2 className="text-3xl font-bold text-gray-900 mb-6">Réponses Détaillées</h2>
        {responses.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center text-gray-500">
            <FolderOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-lg font-medium text-gray-900">Aucune réponse pour ce sondage</h3>
            <p className="mt-1 text-sm text-gray-500">
              Partagez le lien de votre sondage pour commencer à collecter des réponses.
            </p>
            <p className="mt-4">
              Lien du sondage :{' '}
              <Link 
                href={`${window.location.origin}/s/${surveyId}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-blue-600 hover:underline break-all"
              >
                {`${window.location.origin}/s/${surveyId}`}
              </Link>
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {responses.map((response) => (
              <div key={response.id} className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                <p className="text-sm text-gray-500 mb-4">Soumis le: {new Date(response.createdAt).toLocaleString()}</p>
                <div className="space-y-3">
                  {Object.entries(response.answers).map(([fieldId, answer]) => {
                    const field = formConfig?.sections.flatMap(s => s.fields).find(f => f.id === fieldId);
                    return (
                      <div key={fieldId}>
                        <p className="text-sm font-medium text-gray-700">{field?.label || fieldId}:</p>
                        <p className="text-gray-900 break-words">
                            {typeof answer === 'boolean' ? (answer ? 'Oui' : 'Non') : String(answer)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
