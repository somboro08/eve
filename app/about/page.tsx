'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin, Twitter, Linkedin, Facebook } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 font-roboto py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-oxanium font-bold text-gray-900 mb-6">
            À Propos d'EventFlow Pro
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Notre mission est de simplifier la gestion d'événements et de permettre à chacun de créer des expériences inoubliables.
          </p>
        </header>

        {/* Section Mission et Valeurs */}
        <section className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 md:p-12 mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
            <div>
              <h2 className="text-3xl font-oxanium font-bold text-gray-900 mb-4">
                Notre Mission
              </h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                Chez EventFlow Pro, nous croyons que l'organisation d'événements ne devrait pas être une tâche ardue. Nous nous engageons à fournir une plateforme intuitive et complète qui outille les organisateurs pour transformer leurs visions en réalités mémorables.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed mt-4">
                Nous sommes passionnés par l'innovation et l'excellence, et nous travaillons sans relâche pour offrir les meilleurs outils et le meilleur support à notre communauté mondiale d'organisateurs d'événements.
              </p>
            </div>
            <div className="md:order-first flex justify-center">
              <Image
                src="/undraw_events-calendar_sudy.svg"
                alt="Mission illustration"
                width={400}
                height={400}
                className="rounded-lg"
              />
            </div>
          </div>

          <div className="mt-12 pt-12 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <h3 className="text-xl font-oxanium font-bold text-blue-600 mb-3">Innovation</h3>
              <p className="text-gray-700">
                Nous cherchons constamment à innover pour vous offrir les outils les plus performants.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-oxanium font-bold text-purple-600 mb-3">Simplicité</h3>
              <p className="text-gray-700">
                Une expérience utilisateur fluide et facile à prendre en main, pour tous.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-oxanium font-bold text-green-600 mb-3">Soutien</h3>
              <p className="text-gray-700">
                Nous sommes à vos côtés à chaque étape, avec un support réactif et efficace.
              </p>
            </div>
          </div>
        </section>

        {/* Section L'équipe */}
        <section className="text-center mb-16">
          <h2 className="text-3xl font-oxanium font-bold text-gray-900 mb-12">
            Rencontrez Notre Équipe
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            <TeamMember
              name="Alice Dupont"
              title="PDG & Fondatrice"
              image="/eventflowLogo.svg" // Replace with actual image
              bio="Visionnaire passionnée par la technologie et les événements, Alice a fondé EventFlow Pro pour révolutionner l'industrie."
              social={{ twitter: '#', linkedin: '#', github: '#' }}
            />
            <TeamMember
              name="Marc Theron"
              title="Directeur Technique"
              image="/eventflowLogo.svg" // Replace with actual image
              bio="Expert en développement logiciel, Marc dirige notre équipe d'ingénieurs pour bâtir une plateforme robuste et scalable."
              social={{ twitter: '#', linkedin: '#', github: '#' }}
            />
            <TeamMember
              name="Sophie Martin"
              title="Responsable Produit"
              image="/eventflowLogo.svg" // Replace with actual image
              bio="Sophie est à l'écoute des utilisateurs et transforme leurs besoins en fonctionnalités innovantes pour EventFlow Pro."
              social={{ twitter: '#', linkedin: '#', github: '#' }}
            />
          </div>
        </section>

        {/* Section Nous Rejoindre */}
        <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-oxanium font-bold mb-4">
            Rejoignez l'Aventure EventFlow Pro
          </h2>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">
            Nous sommes toujours à la recherche de talents passionnés pour agrandir notre équipe. Découvrez nos opportunités de carrière et construisons l'avenir des événements ensemble.
          </p>
          <Link
            href="mailto:contact@eventflow.pro?subject=Candidature%20spontan%C3%A9e"
            className="inline-flex items-center justify-center px-8 py-4 text-lg font-medium rounded-2xl bg-white text-blue-600 hover:bg-gray-100 transition-all duration-300 hover:scale-105 shadow-xl"
          >
            Nous contacter
            <svg className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </section>
      </div>
    </div>
  );
}

interface TeamMemberProps {
  name: string;
  title: string;
  image: string;
  bio: string;
  social: {
    twitter?: string;
    linkedin?: string;
    github?: string;
    facebook?: string;
  };
}

function TeamMember({ name, title, image, bio, social }: TeamMemberProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 text-center">
      <Image
        src={image}
        alt={name}
        width={120}
        height={120}
        className="rounded-full mx-auto mb-4 object-cover border-4 border-blue-100"
      />
      <h3 className="text-xl font-oxanium font-bold text-gray-900 mb-2">{name}</h3>
      <p className="text-blue-600 font-medium mb-3">{title}</p>
      <p className="text-gray-700 text-sm leading-relaxed mb-4">{bio}</p>
      <div className="flex justify-center space-x-4">
        {social.twitter && (
          <a href={social.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-500">
            <Twitter className="w-6 h-6" />
          </a>
        )}
        {social.linkedin && (
          <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-700">
            <Linkedin className="w-6 h-6" />
          </a>
        )}
        {social.facebook && (
          <a href={social.facebook} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-900">
            <Facebook className="w-6 h-6" />
          </a>
        )}
        {social.github && (
          <a href={social.github} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-gray-800">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.83 9.504.475.083.677-.217.677-.487 0-.243-.01-1.05-.015-1.996-2.775.605-3.364-1.34-3.364-1.34-.455-1.157-1.11-1.465-1.11-1.465-.91-.62.07-.608.07-.608 1.005.07 1.53 1.033 1.53 1.033.895 1.528 2.342 1.085 2.91.828.09-.64.35-1.085.635-1.334-2.22-.253-4.555-1.113-4.555-4.953 0-1.095.39-1.988 1.03-2.69-.103-.253-.445-1.272.098-2.65 0 0 .84-.27 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.7.109 2.495.305 1.908-1.295 2.748-1.025 2.748-1.025.545 1.378.203 2.398.1 2.65.64.702 1.03 1.595 1.03 2.69 0 3.848-2.338 4.69-4.563 4.948.358.308.674.917.674 1.848 0 1.334-.012 2.41-.012 2.73 0 .27.202.57.682.472C20.135 20.198 23 16.443 23 12.017 23 6.484 18.522 2 13 2h-1z" clipRule="evenodd" /></svg>
          </a>
        )}
      </div>
    </div>
  );
}
