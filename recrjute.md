 créer cette structure avec les fichier dessous

```
app/events/[id]/recruitment/
├── page.tsx                    # Dashboard principal
├── layout.tsx                  # Layout spécifique
├── staff/                      # Section Staff
│   ├── page.tsx               # Liste des staffs disponibles
│   ├── [staffId]/page.tsx     # Profil détaillé staff
│   └── search/page.tsx        # Recherche avancée staff
├── sponsors/                   # Section Sponsors
│   ├── page.tsx               # Liste sponsors
│   ├── [sponsorId]/page.tsx   # Profil sponsor
│   └── search/page.tsx        # Recherche sponsors
├── providers/                  # Section Prestataires
│   ├── page.tsx               # Liste prestataires
│   ├── [providerId]/page.tsx  # Profil prestataire
│   └── search/page.tsx        # Recherche prestataires
└── requests/                   # Gestion des demandes
    ├── page.tsx               # Demandes envoyées
    ├── sent/page.tsx          # Historique demandes
    └── received/page.tsx      # Demandes reçues
```

## 1. Commençons par le Dashboard principal (`app/events/[id]/recruitment/page.tsx`) :

```tsx
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import RecruitmentDashboard from '@/components/recruitment/RecruitmentDashboard';
import RecruitmentStats from '@/components/recruitment/RecruitmentStats';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: { name: true },
  });

  return {
    title: `Recrutement - ${event?.name || 'Événement'}`,
  };
}

export default async function RecruitmentPage({ params }: PageProps) {
  const { id: eventId } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  // Vérifier si l'utilisateur est l'organisateur
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      organizer: true,
      staff: { take: 5 },
      sponsors: { take: 5 },
      providers: { take: 5 },
    },
  });

  if (!event) {
    notFound();
  }

  if (event.organizerId !== session.user.id) {
    redirect('/dashboard');
  }

  // Récupérer les statistiques
  const [staffCount, sponsorsCount, providersCount, pendingRequests] = await Promise.all([
    prisma.staff.count({ where: { eventId } }),
    prisma.sponsor.count({ where: { eventId } }),
    prisma.provider.count({ where: { eventId } }),
    prisma.recruitmentRequest.count({
      where: {
        eventId,
        status: 'PENDING',
      },
    }),
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Centre de Recrutement
              </h1>
              <p className="mt-2 text-gray-600">
                Recrutez du staff, trouvez des sponsors et des prestataires pour votre événement
              </p>
              <div className="mt-4">
                <Link
                  href={`/events/${eventId}`}
                  className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
                >
                  ← Retour à l&apos;événement
                </Link>
              </div>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
              <h3 className="font-semibold text-blue-800">{event.name}</h3>
              <p className="text-sm text-blue-600 mt-1">
                Recrutement actif jusqu&apos;au {new Date(event.date).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="flex space-x-1" aria-label="Tabs">
          {[
            { name: 'Dashboard', href: '', current: true },
            { name: 'Staff', href: 'staff', count: staffCount },
            { name: 'Sponsors', href: 'sponsors', count: sponsorsCount },
            { name: 'Prestataires', href: 'providers', count: providersCount },
            { name: 'Demandes', href: 'requests', count: pendingRequests },
          ].map((tab) => (
            <Link
              key={tab.name}
              href={`/events/${eventId}/recruitment/${tab.href}`}
              className={`px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                tab.current
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center gap-2">
                {tab.name}
                {tab.count !== undefined && (
                  <span className={`inline-flex items-center justify-center min-w-6 h-6 px-1.5 text-xs rounded-full ${
                    tab.current ? 'bg-blue-500' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </nav>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Section gauche - Statistiques */}
          <div className="lg:col-span-2">
            <RecruitmentStats
              eventId={eventId}
              eventDate={event.date}
            />
          </div>

          {/* Section droite - Actions rapides */}
          <div className="space-y-6">
            {/* Recherche rapide */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Recherche rapide</h3>
              <div className="space-y-3">
                <Link
                  href={`/events/${eventId}/recruitment/staff/search`}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      👥
                    </div>
                    <span className="font-medium">Recruter du Staff</span>
                  </div>
                  <span className="text-gray-400">→</span>
                </Link>
                <Link
                  href={`/events/${eventId}/recruitment/sponsors/search`}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      💰
                    </div>
                    <span className="font-medium">Trouver un Sponsor</span>
                  </div>
                  <span className="text-gray-400">→</span>
                </Link>
                <Link
                  href={`/events/${eventId}/recruitment/providers/search`}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      🛠️
                    </div>
                    <span className="font-medium">Rechercher un Prestataire</span>
                  </div>
                  <span className="text-gray-400">→</span>
                </Link>
              </div>
            </div>

            {/* Suggestions */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Suggestions pour vous</h3>
              <div className="space-y-3">
                {event.staff.length === 0 && (
                  <div className="p-3 bg-yellow-50 border border-yellow-100 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      💡 Ajoutez du staff pour gérer votre événement
                    </p>
                  </div>
                )}
                {event.sponsors.length === 0 && (
                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                    <p className="text-sm text-blue-800">
                      💡 Trouvez des sponsors pour financer votre événement
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard détaillé */}
        <RecruitmentDashboard eventId={eventId} />
      </div>
    </div>
  );
}
```

## 2. Composant `RecruitmentStats` (`/components/recruitment/RecruitmentStats.tsx`) :

```tsx
'use client';

import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface RecruitmentStatsProps {
  eventId: string;
  eventDate: Date;
}

interface StatsData {
  totalStaff: number;
  totalSponsors: number;
  totalProviders: number;
  pendingRequests: number;
  acceptedRequests: number;
  rejectedRequests: number;
  monthlyApplications: Array<{ month: string; applications: number }>;
}

export default function RecruitmentStats({ eventId, eventDate }: RecruitmentStatsProps) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch(`/api/events/${eventId}/recruitment/stats`);
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, [eventId]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">
        Statistiques de recrutement
      </h2>
      
      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
          <div className="text-2xl font-bold text-purple-700">{stats.totalStaff}</div>
          <div className="text-sm text-purple-600">Staff recruté</div>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-700">{stats.totalSponsors}</div>
          <div className="text-sm text-green-600">Sponsors</div>
        </div>
        <div className="bg-orange-50 border border-orange-100 rounded-lg p-4">
          <div className="text-2xl font-bold text-orange-700">{stats.totalProviders}</div>
          <div className="text-sm text-orange-600">Prestataires</div>
        </div>
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-700">{stats.pendingRequests}</div>
          <div className="text-sm text-blue-600">Demandes en attente</div>
        </div>
      </div>

      {/* Graphique */}
      <div className="mt-8">
        <h3 className="font-medium text-gray-900 mb-4">
          Demandes par mois
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.monthlyApplications}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="applications" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status des demandes */}
      <div className="mt-8 grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="text-lg font-semibold text-yellow-600">{stats.pendingRequests}</div>
          <div className="text-sm text-gray-600">En attente</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-green-600">{stats.acceptedRequests}</div>
          <div className="text-sm text-gray-600">Acceptées</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-semibold text-red-600">{stats.rejectedRequests}</div>
          <div className="text-sm text-gray-600">Refusées</div>
        </div>
      </div>
    </div>
  );
}
```

## 3. Route API pour les statistiques (`app/api/events/[id]/recruitment/stats/route.ts`) :

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params;
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // Vérifier si l'utilisateur est l'organisateur
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { organizerId: true },
    });

    if (!event || event.organizerId !== session.user.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    }

    // Récupérer les statistiques
    const [
      totalStaff,
      totalSponsors,
      totalProviders,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
    ] = await Promise.all([
      prisma.staff.count({ where: { eventId } }),
      prisma.sponsor.count({ where: { eventId } }),
      prisma.provider.count({ where: { eventId } }),
      prisma.recruitmentRequest.count({
        where: { eventId, status: 'PENDING' },
      }),
      prisma.recruitmentRequest.count({
        where: { eventId, status: 'ACCEPTED' },
      }),
      prisma.recruitmentRequest.count({
        where: { eventId, status: 'REJECTED' },
      }),
    ]);

    // Données mensuelles (derniers 6 mois)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyData = await prisma.$queryRaw<Array<{ month: string; count: number }>>`
      SELECT 
        TO_CHAR("createdAt", 'YYYY-MM') as month,
        COUNT(*) as count
      FROM "RecruitmentRequest"
      WHERE "eventId" = ${eventId}
        AND "createdAt" >= ${sixMonthsAgo}
      GROUP BY TO_CHAR("createdAt", 'YYYY-MM')
      ORDER BY month
    `;

    const monthlyApplications = monthlyData.map(item => ({
      month: new Date(item.month + '-01').toLocaleDateString('fr-FR', { month: 'short' }),
      applications: Number(item.count),
    }));

    return NextResponse.json({
      totalStaff,
      totalSponsors,
      totalProviders,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
      monthlyApplications,
    });
  } catch (error) {
    console.error('Error fetching recruitment stats:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
```

## 4. Modèle Prisma pour les demandes de recrutement (`prisma/schema.prisma`) :

```prisma
model RecruitmentRequest {
  id           String   @id @default(cuid())
  eventId      String
  targetType   String   // 'STAFF' | 'SPONSOR' | 'PROVIDER'
  targetId     String   // ID du staff/sponsor/provider ciblé
  senderId     String   // ID de l'organisateur qui envoie
  status       String   @default('PENDING') // 'PENDING' | 'ACCEPTED' | 'REJECTED'
  message      String?
  response     String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  // Relations
  event        Event    @relation(fields: [eventId], references: [id], onDelete: Cascade)
  sender       User     @relation("SentRequests", fields: [senderId], references: [id])
  
  // Index
  @@index([eventId])
  @@index([targetId, targetType])
  @@unique([eventId, targetId, targetType])
}

// Modèle Staff (étendu)
model Staff {
  id            String   @id @default(cuid())
  // ... autres champs existants
  
  // Nouveaux champs pour le recrutement
  isAvailable   Boolean  @default(true)
  hourlyRate    Decimal? @db.Decimal(10, 2)
  experience    String?
  skills        String[]
  portfolioUrl  String?
  rating        Float?   @default(0)
  reviewsCount  Int      @default(0)
  
  // Relations
  recruitmentRequests RecruitmentRequest[]
}

// Modèle Sponsor (étendu)
model Sponsor {
  id            String   @id @default(cuid())
  // ... autres champs existants
  
  // Nouveaux champs
  companySize   String?  // 'SMALL' | 'MEDIUM' | 'LARGE' | 'ENTERPRISE'
  budgetRange   String?  // '0-1000' | '1000-5000' | '5000-10000' | '10000+'
  industries    String[]
  website       String?
  logoUrl       String?
  
  recruitmentRequests RecruitmentRequest[]
}

// Modèle Provider (étendu)
model Provider {
  id            String   @id @default(cuid())
  // ... autres champs existants
  
  // Nouveaux champs
  serviceType   String[]
  pricing       String?  // 'HOURLY' | 'DAILY' | 'PROJECT'
  minBudget     Decimal? @db.Decimal(10, 2)
  maxBudget     Decimal? @db.Decimal(10, 2)
  rating        Float?   @default(0)
  certifications String[]
  
  recruitmentRequests RecruitmentRequest[]
}
```

## 5. Page de recherche de staff (`app/events/[id]/recruitment/staff/page.tsx`) :

```tsx
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import StaffSearch from '@/components/recruitment/StaffSearch';
import StaffFilters from '@/components/recruitment/StaffFilters';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: { name: true },
  });

  return {
    title: `Recruter du Staff - ${event?.name || 'Événement'}`,
  };
}

export default async function StaffRecruitmentPage({ params, searchParams }: PageProps) {
  const { id: eventId } = await params;
  const resolvedSearchParams = await searchParams;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  // Vérifier si l'utilisateur est l'organisateur
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true, name: true },
  });

  if (!event) {
    notFound();
  }

  if (event.organizerId !== session.user.id) {
    redirect('/dashboard');
  }

  // Récupérer les paramètres de recherche
  const {
    q = '',
    role = '',
    minExperience = '',
    maxRate = '',
    skills = '',
    available = 'true',
    page = '1',
  } = resolvedSearchParams;

  // Construire les filtres
  const where: any = {
    isAvailable: available === 'true',
    NOT: {
      eventId, // Exclure ceux déjà dans l'événement
    },
  };

  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { role: { contains: q, mode: 'insensitive' } },
      { experience: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (role) {
    where.role = { contains: role, mode: 'insensitive' };
  }

  if (minExperience) {
    where.experience = { gte: minExperience };
  }

  if (maxRate) {
    where.hourlyRate = { lte: parseFloat(maxRate) };
  }

  if (skills) {
    const skillsArray = skills.split(',').map(s => s.trim());
    where.skills = { hasSome: skillsArray };
  }

  // Pagination
  const pageNumber = parseInt(page as string) || 1;
  const pageSize = 12;
  const skip = (pageNumber - 1) * pageSize;

  // Récupérer les staffs
  const [staff, totalCount] = await Promise.all([
    prisma.staff.findMany({
      where,
      include: {
        event: {
          select: {
            name: true,
            organizer: {
              select: {
                name: true,
                company: true,
              },
            },
          },
        },
      },
      orderBy: { rating: 'desc' },
      skip,
      take: pageSize,
    }),
    prisma.staff.count({ where }),
  ]);

  // Compétences populaires pour les suggestions
  const popularSkills = await prisma.$queryRaw<Array<{ skill: string; count: number }>>`
    SELECT UNNEST(skills) as skill, COUNT(*) as count
    FROM "Staff"
    WHERE "isAvailable" = true
    GROUP BY skill
    ORDER BY count DESC
    LIMIT 10
  `;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Recruter du Staff pour {event.name}
          </h1>
          <p className="mt-2 text-gray-600">
            Trouvez des professionnels qualifiés pour votre événement
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filtres */}
          <div className="lg:col-span-1">
            <StaffFilters
              popularSkills={popularSkills}
              eventId={eventId}
              currentFilters={resolvedSearchParams}
            />
          </div>

          {/* Résultats */}
          <div className="lg:col-span-3">
            <StaffSearch
              staff={staff}
              eventId={eventId}
              totalCount={totalCount}
              currentPage={pageNumber}
              pageSize={pageSize}
              searchParams={resolvedSearchParams}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
```




Je vais vous créer tous ces composants ! Commençons par les plus importants :

## 1. **Composant StaffSearch** (`/components/recruitment/StaffSearch.tsx`) :

```tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { StaffWithDetails } from '@/types';
import { StarIcon, MapPinIcon, ClockIcon, CurrencyEuroIcon } from '@heroicons/react/24/outline';
import SendRecruitmentRequest from './SendRecruitmentRequest';

interface StaffSearchProps {
  staff: StaffWithDetails[];
  eventId: string;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function StaffSearch({
  staff,
  eventId,
  totalCount,
  currentPage,
  pageSize,
  searchParams,
}: StaffSearchProps) {
  const [selectedStaff, setSelectedStaff] = useState<StaffWithDetails | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  const totalPages = Math.ceil(totalCount / pageSize);

  const handleSendRequest = (staff: StaffWithDetails) => {
    setSelectedStaff(staff);
    setShowRequestModal(true);
  };

  return (
    <>
      <div className="space-y-6">
        {/* En-tête avec stats */}
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {totalCount} professionnels disponibles
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Tous vérifiés et prêts à travailler
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500">
                Page {currentPage} sur {totalPages}
              </div>
            </div>
          </div>
        </div>

        {/* Liste des staffs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {staff.map((person) => (
            <div
              key={person.id}
              className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* En-tête avec photo et note */}
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-2xl font-semibold text-purple-600">
                          {person.name.charAt(0)}
                        </span>
                      </div>
                      {person.isAvailable && (
                        <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{person.name}</h3>
                      <p className="text-sm text-gray-600">{person.role}</p>
                      {person.rating && (
                        <div className="flex items-center gap-1 mt-1">
                          <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm font-medium">{person.rating.toFixed(1)}</span>
                          <span className="text-xs text-gray-500">
                            ({person.reviewsCount} avis)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expérience et compétences */}
                <div className="mt-4 space-y-3">
                  {person.experience && (
                    <div className="flex items-center gap-2 text-sm">
                      <ClockIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{person.experience} d&apos;expérience</span>
                    </div>
                  )}

                  {person.hourlyRate && (
                    <div className="flex items-center gap-2 text-sm">
                      <CurrencyEuroIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">
                        {parseFloat(person.hourlyRate.toString())}€/heure
                      </span>
                    </div>
                  )}

                  {person.event?.location && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPinIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">{person.event.location}</span>
                    </div>
                  )}
                </div>

                {/* Compétences */}
                {person.skills && person.skills.length > 0 && (
                  <div className="mt-4">
                    <div className="flex flex-wrap gap-2">
                      {person.skills.slice(0, 4).map((skill, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 text-xs bg-purple-50 text-purple-700 rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                      {person.skills.length > 4 && (
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                          +{person.skills.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Événement précédent */}
                {person.event && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs text-gray-500">
                      Dernier événement :{' '}
                      <span className="font-medium text-gray-700">
                        {person.event.name}
                      </span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Organisé par {person.event.organizer.name}
                      {person.event.organizer.company && ` - ${person.event.organizer.company}`}
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="bg-gray-50 px-6 py-4 border-t flex justify-between items-center">
                <Link
                  href={`/events/${eventId}/recruitment/staff/${person.id}`}
                  className="text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  Voir profil complet →
                </Link>
                <button
                  onClick={() => handleSendRequest(person)}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Contacter
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <nav className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                const newSearchParams = new URLSearchParams(
                  searchParams as Record<string, string>
                );
                newSearchParams.set('page', page.toString());

                return (
                  <Link
                    key={page}
                    href={`/events/${eventId}/recruitment/staff?${newSearchParams.toString()}`}
                    className={`px-3 py-2 text-sm font-medium rounded-lg ${
                      currentPage === page
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Message si aucun résultat */}
        {staff.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              👥
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun staff trouvé
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Essayez de modifier vos filtres ou élargissez votre recherche.
            </p>
          </div>
        )}
      </div>

      {/* Modal d'envoi de demande */}
      {showRequestModal && selectedStaff && (
        <SendRecruitmentRequest
          isOpen={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          targetType="STAFF"
          targetId={selectedStaff.id}
          targetName={selectedStaff.name}
          eventId={eventId}
        />
      )}
    </>
  );
}
```

## 2. **Composant StaffFilters** (`/components/recruitment/StaffFilters.tsx`) :

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

interface StaffFiltersProps {
  popularSkills: Array<{ skill: string; count: number }>;
  eventId: string;
  currentFilters: { [key: string]: string | string[] | undefined };
}

export default function StaffFilters({
  popularSkills,
  eventId,
  currentFilters,
}: StaffFiltersProps) {
  const router = useRouter();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // États pour les filtres
  const [searchQuery, setSearchQuery] = useState(currentFilters.q || '');
  const [selectedRole, setSelectedRole] = useState(currentFilters.role || '');
  const [minExperience, setMinExperience] = useState(currentFilters.minExperience || '');
  const [maxRate, setMaxRate] = useState(currentFilters.maxRate || '');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    currentFilters.skills ? (currentFilters.skills as string).split(',') : []
  );
  const [availableOnly, setAvailableOnly] = useState(
    currentFilters.available === 'true' || currentFilters.available === undefined
  );

  const roles = [
    'Coordinateur',
    'Accueil',
    'Sécurité',
    'Technicien',
    'Photographe',
    'Vidéaste',
    'Speaker',
    'Modérateur',
    'Animateur',
    'Logistique',
  ];

  const experienceLevels = ['0-1 ans', '1-3 ans', '3-5 ans', '5+ ans'];
  const rateRanges = ['20', '30', '40', '50', '75', '100'];

  const applyFilters = () => {
    const params = new URLSearchParams();

    if (searchQuery) params.set('q', searchQuery);
    if (selectedRole) params.set('role', selectedRole);
    if (minExperience) params.set('minExperience', minExperience);
    if (maxRate) params.set('maxRate', maxRate);
    if (selectedSkills.length > 0) params.set('skills', selectedSkills.join(','));
    params.set('available', availableOnly.toString());
    params.delete('page'); // Reset to first page

    router.push(`/events/${eventId}/recruitment/staff?${params.toString()}`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedRole('');
    setMinExperience('');
    setMaxRate('');
    setSelectedSkills([]);
    setAvailableOnly(true);
    router.push(`/events/${eventId}/recruitment/staff`);
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill)
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  return (
    <div className="space-y-6">
      {/* Bouton mobile pour ouvrir les filtres */}
      <button
        onClick={() => setIsFiltersOpen(!isFiltersOpen)}
        className="lg:hidden w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border rounded-lg shadow-sm hover:shadow transition-shadow"
      >
        <FunnelIcon className="w-5 h-5" />
        <span className="font-medium">Filtres</span>
        {Object.keys(currentFilters).length > 0 && (
          <span className="ml-auto bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
            {Object.keys(currentFilters).length}
          </span>
        )}
      </button>

      {/* Filtres desktop et mobile conditionnel */}
      <div className={`${isFiltersOpen ? 'block' : 'hidden lg:block'} space-y-6`}>
        {/* Recherche */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recherche
          </label>
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nom, rôle, compétence..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Disponibilité */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Disponible immédiatement
            </span>
          </label>
        </div>

        {/* Rôle */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Rôle recherché
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Tous les rôles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        {/* Expérience */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expérience minimum
          </label>
          <select
            value={minExperience}
            onChange={(e) => setMinExperience(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Tous niveaux</option>
            {experienceLevels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        {/* Tarif maximum */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tarif maximum (€/heure)
          </label>
          <select
            value={maxRate}
            onChange={(e) => setMaxRate(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Aucune limite</option>
            {rateRanges.map((rate) => (
              <option key={rate} value={rate}>
                Jusqu&apos;à {rate}€
              </option>
            ))}
          </select>
        </div>

        {/* Compétences populaires */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Compétences populaires
          </label>
          <div className="space-y-2">
            {popularSkills.map((item) => (
              <button
                key={item.skill}
                onClick={() => toggleSkill(item.skill)}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${
                  selectedSkills.includes(item.skill)
                    ? 'bg-blue-50 border border-blue-200'
                    : 'hover:bg-gray-50'
                }`}
              >
                <span className="text-sm text-gray-700">{item.skill}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{item.count}</span>
                  {selectedSkills.includes(item.skill) && (
                    <XMarkIcon className="w-4 h-4 text-blue-600" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Compétences sélectionnées */}
          {selectedSkills.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Compétences sélectionnées
                </span>
                <button
                  onClick={() => setSelectedSkills([])}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Tout effacer
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    {skill}
                    <button
                      onClick={() => toggleSkill(skill)}
                      className="ml-1 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="bg-white p-4 rounded-lg border shadow-sm space-y-3">
          <button
            onClick={applyFilters}
            className="w-full px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Appliquer les filtres
          </button>
          <button
            onClick={resetFilters}
            className="w-full px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            Réinitialiser
          </button>
        </div>

        {/* Bouton fermer mobile */}
        {isFiltersOpen && (
          <button
            onClick={() => setIsFiltersOpen(false)}
            className="lg:hidden w-full px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            Fermer les filtres
          </button>
        )}
      </div>
    </div>
  );
}
```

## 3. **Page profil staff** (`app/events/[id]/recruitment/staff/[staffId]/page.tsx`) :

```tsx
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import StaffProfile from '@/components/recruitment/StaffProfile';
import StaffPortfolio from '@/components/recruitment/StaffPortfolio';
import StaffReviews from '@/components/recruitment/StaffReviews';

interface PageProps {
  params: Promise<{ id: string; staffId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id: eventId, staffId } = await params;
  const [event, staff] = await Promise.all([
    prisma.event.findUnique({
      where: { id: eventId },
      select: { name: true },
    }),
    prisma.staff.findUnique({
      where: { id: staffId },
      select: { name: true, role: true },
    }),
  ]);

  return {
    title: `${staff?.name} - ${staff?.role} | ${event?.name || 'Événement'}`,
  };
}

export default async function StaffProfilePage({ params }: PageProps) {
  const { id: eventId, staffId } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  // Vérifier si l'utilisateur est l'organisateur
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true, name: true },
  });

  if (!event) {
    notFound();
  }

  if (event.organizerId !== session.user.id) {
    redirect('/dashboard');
  }

  // Récupérer le staff avec tous les détails
  const staff = await prisma.staff.findUnique({
    where: { id: staffId },
    include: {
      event: {
        include: {
          organizer: {
            select: {
              name: true,
              email: true,
              company: true,
              avatar: true,
            },
          },
        },
      },
      recruitmentRequests: {
        where: { eventId },
        take: 1,
      },
    },
  });

  if (!staff) {
    notFound();
  }

  // Récupérer les avis
  const reviews = await prisma.staffReview.findMany({
    where: { staffId },
    include: {
      reviewer: {
        select: {
          name: true,
          avatar: true,
          company: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  // Récupérer les événements similaires
  const similarStaff = await prisma.staff.findMany({
    where: {
      id: { not: staffId },
      role: staff.role,
      isAvailable: true,
      skills: { hasSome: staff.skills || [] },
    },
    include: {
      event: {
        select: {
          name: true,
          organizer: {
            select: { name: true },
          },
        },
      },
    },
    take: 4,
  });

  // Vérifier si une demande existe déjà
  const existingRequest = staff.recruitmentRequests[0];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Link
                  href={`/events/${eventId}/recruitment/staff`}
                  className="hover:text-blue-600"
                >
                  ← Retour à la recherche
                </Link>
                <span>•</span>
                <Link
                  href={`/events/${eventId}/recruitment`}
                  className="hover:text-blue-600"
                >
                  Centre de recrutement
                </Link>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">
                {staff.name}
              </h1>
              <p className="mt-2 text-lg text-gray-600">{staff.role}</p>
            </div>
            
            <div className="flex flex-col sm:items-end gap-3">
              {existingRequest ? (
                <div className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  existingRequest.status === 'PENDING'
                    ? 'bg-yellow-100 text-yellow-800'
                    : existingRequest.status === 'ACCEPTED'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  Demande {existingRequest.status === 'PENDING' ? 'en attente' : 
                          existingRequest.status === 'ACCEPTED' ? 'acceptée' : 'refusée'}
                </div>
              ) : (
                <Link
                  href={`/events/${eventId}/recruitment/staff/${staffId}/request`}
                  className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                  Envoyer une demande de recrutement
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne gauche - Profil */}
          <div className="lg:col-span-2 space-y-8">
            <StaffProfile staff={staff} eventId={eventId} />
            
            {staff.portfolioUrl && (
              <StaffPortfolio portfolioUrl={staff.portfolioUrl} />
            )}
            
            <StaffReviews
              staffId={staffId}
              reviews={reviews}
              averageRating={staff.rating || 0}
              reviewsCount={staff.reviewsCount || 0}
            />
          </div>

          {/* Colonne droite - Infos complémentaires */}
          <div className="space-y-6">
            {/* Tarifs et disponibilité */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Tarifs & Disponibilité
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-500">Tarif horaire</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {staff.hourlyRate ? `${parseFloat(staff.hourlyRate.toString())}€` : 'Sur devis'}
                  </div>
                </div>
                
                <div>
                  <div className="text-sm text-gray-500">Disponibilité</div>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${
                    staff.isAvailable
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    <div className={`w-2 h-2 rounded-full ${
                      staff.isAvailable ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    {staff.isAvailable ? 'Disponible immédiatement' : 'Indisponible'}
                  </div>
                </div>
              </div>
            </div>

            {/* Compétences */}
            {staff.skills && staff.skills.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Compétences
                </h3>
                <div className="flex flex-wrap gap-2">
                  {staff.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm font-medium rounded-lg"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Événement actuel */}
            {staff.event && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Événement actuel
                </h3>
                <div className="space-y-3">
                  <div>
                    <div className="text-sm text-gray-500">Événement</div>
                    <div className="font-medium">{staff.event.name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Organisateur</div>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="font-semibold text-gray-600">
                          {staff.event.organizer.name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium">{staff.event.organizer.name}</div>
                        {staff.event.organizer.company && (
                          <div className="text-sm text-gray-600">
                            {staff.event.organizer.company}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Staff similaires */}
            {similarStaff.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Professionnels similaires
                </h3>
                <div className="space-y-3">
                  {similarStaff.map((similar) => (
                    <Link
                      key={similar.id}
                      href={`/events/${eventId}/recruitment/staff/${similar.id}`}
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center">
                        <span className="font-semibold text-purple-600">
                          {similar.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">
                          {similar.name}
                        </div>
                        <div className="text-sm text-gray-600 truncate">
                          {similar.role}
                        </div>
                      </div>
                      <div className="text-sm font-medium text-blue-600">
                        {similar.hourlyRate ? `${parseFloat(similar.hourlyRate.toString())}€` : ''}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
```

## 4. **Composant SendRecruitmentRequest** (`/components/recruitment/SendRecruitmentRequest.tsx`) :

```tsx
'use client';

import { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface SendRecruitmentRequestProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: 'STAFF' | 'SPONSOR' | 'PROVIDER';
  targetId: string;
  targetName: string;
  eventId: string;
}

export default function SendRecruitmentRequest({
  isOpen,
  onClose,
  targetType,
  targetId,
  targetName,
  eventId,
}: SendRecruitmentRequestProps) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/recruitment/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          targetType,
          targetId,
          message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de l\'envoi de la demande');
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setMessage('');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    switch (targetType) {
      case 'STAFF':
        return `Recruter ${targetName}`;
      case 'SPONSOR':
        return `Demander un partenariat avec ${targetName}`;
      case 'PROVIDER':
        return `Engager ${targetName}`;
      default:
        return 'Envoyer une demande';
    }
  };

  const getPlaceholder = () => {
    switch (targetType) {
      case 'STAFF':
        return `Bonjour, je suis intéressé par votre profil pour notre événement. Pouvez-vous me donner plus d'informations sur votre disponibilité et vos tarifs ?`;
      case 'SPONSOR':
        return `Bonjour, nous aimerions vous proposer un partenariat pour notre événement. Pouvez-vous nous contacter pour discuter des modalités ?`;
      case 'PROVIDER':
        return `Bonjour, nous recherchons un prestataire pour notre événement. Pouvez-vous nous envoyer un devis détaillé ?`;
      default:
        return 'Votre message...';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-900">
              {getTitle()}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Contenu */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {success ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="text-xl font-semibold text-gray-900 mb-2">
                  Demande envoyée !
                </h4>
                <p className="text-gray-600">
                  Votre demande a été envoyée avec succès. Vous serez notifié de la réponse.
                </p>
              </div>
            ) : (
              <>
                {/* Informations */}
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-sm text-blue-800">
                    Vous allez envoyer une demande à{' '}
                    <span className="font-semibold">{targetName}</span>.
                    Ils recevront votre message et pourront y répondre.
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Votre message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={getPlaceholder()}
                    rows={6}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    required
                  />
                  <p className="mt-2 text-sm text-gray-500">
                    Présentez votre événement et expliquez pourquoi vous souhaitez collaborer.
                  </p>
                </div>

                {/* Erreur */}
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                    disabled={loading}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !message.trim()}
                    className="flex-1 px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Envoi en cours...' : 'Envoyer la demande'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
```

## 5. **Route API pour les demandes de recrutement** (`app/api/recruitment/requests/route.ts`) :

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { eventId, targetType, targetId, message } = body;

    // Validation
    if (!eventId || !targetType || !targetId) {
      return NextResponse.json(
        { error: 'Données manquantes' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur est l'organisateur de l'événement
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      select: { organizerId: true },
    });

    if (!event || event.organizerId !== session.user.id) {
      return NextResponse.json(
        { error: 'Non autorisé' },
        { status: 403 }
      );
    }

    // Vérifier si la cible existe
    let targetExists = false;
    switch (targetType) {
      case 'STAFF':
        targetExists = !!(await prisma.staff.findUnique({
          where: { id: targetId },
        }));
        break;
      case 'SPONSOR':
        targetExists = !!(await prisma.sponsor.findUnique({
          where: { id: targetId },
        }));
        break;
      case 'PROVIDER':
        targetExists = !!(await prisma.provider.findUnique({
          where: { id: targetId },
        }));
        break;
      default:
        return NextResponse.json(
          { error: 'Type de cible invalide' },
          { status: 400 }
        );
    }

    if (!targetExists) {
      return NextResponse.json(
        { error: 'Cible non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier si une demande existe déjà
    const existingRequest = await prisma.recruitmentRequest.findFirst({
      where: {
        eventId,
        targetId,
        targetType,
      },
    });

    if (existingRequest) {
      return NextResponse.json(
        { error: 'Une demande existe déjà pour cette cible' },
        { status: 409 }
      );
    }

    // Créer la demande
    const recruitmentRequest = await prisma.recruitmentRequest.create({
      data: {
        eventId,
        targetType,
        targetId,
        senderId: session.user.id,
        message: message || null,
        status: 'PENDING',
      },
    });

    // TODO: Envoyer une notification email/webhook

    return NextResponse.json(
      { 
        success: true, 
        message: 'Demande envoyée avec succès',
        request: recruitmentRequest 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating recruitment request:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');
    const status = searchParams.get('status');

    // Récupérer les demandes
    const where: any = {
      OR: [
        { senderId: session.user.id },
        { event: { organizerId: session.user.id } },
      ],
    };

    if (eventId) {
      where.eventId = eventId;
    }

    if (status) {
      where.status = status;
    }

    const requests = await prisma.recruitmentRequest.findMany({
      where,
      include: {
        event: {
          select: {
            name: true,
            date: true,
          },
        },
        sender: {
          select: {
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    // Récupérer les détails des cibles
    const requestsWithDetails = await Promise.all(
      requests.map(async (request) => {
        let targetDetails = null;

        switch (request.targetType) {
          case 'STAFF':
            targetDetails = await prisma.staff.findUnique({
              where: { id: request.targetId },
              select: {
                name: true,
                role: true,
                email: true,
                phone: true,
              },
            });
            break;
          case 'SPONSOR':
            targetDetails = await prisma.sponsor.findUnique({
              where: { id: request.targetId },
              select: {
                name: true,
                company: true,
                email: true,
              },
            });
            break;
          case 'PROVIDER':
            targetDetails = await prisma.provider.findUnique({
              where: { id: request.targetId },
              select: {
                name: true,
                serviceType: true,
                email: true,
              },
            });
            break;
        }

        return {
          ...request,
          targetDetails,
        };
      })
    );

    return NextResponse.json(requestsWithDetails);
  } catch (error) {
    console.error('Error fetching recruitment requests:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
Continuez ! Je vais créer les sections sponsors et prestataires :

## 6. **Section Sponsors** (`app/events/[id]/recruitment/sponsors/page.tsx`) :

```tsx
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import SponsorsSearch from '@/components/recruitment/SponsorsSearch';
import SponsorsFilters from '@/components/recruitment/SponsorsFilters';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: { name: true },
  });

  return {
    title: `Rechercher des Sponsors - ${event?.name || 'Événement'}`,
  };
}

export default async function SponsorsRecruitmentPage({ params, searchParams }: PageProps) {
  const { id: eventId } = await params;
  const resolvedSearchParams = await searchParams;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  // Vérifier si l'utilisateur est l'organisateur
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true, name: true, budget: true },
  });

  if (!event) {
    notFound();
  }

  if (event.organizerId !== session.user.id) {
    redirect('/dashboard');
  }

  // Récupérer les paramètres de recherche
  const {
    q = '',
    industry = '',
    companySize = '',
    budgetRange = '',
    page = '1',
  } = resolvedSearchParams;

  // Construire les filtres
  const where: any = {
    NOT: {
      eventId, // Exclure ceux déjà dans l'événement
    },
  };

  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { company: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (industry) {
    where.industries = { has: industry };
  }

  if (companySize) {
    where.companySize = companySize;
  }

  if (budgetRange) {
    where.budgetRange = budgetRange;
  }

  // Pagination
  const pageNumber = parseInt(page as string) || 1;
  const pageSize = 12;
  const skip = (pageNumber - 1) * pageSize;

  // Récupérer les sponsors
  const [sponsors, totalCount] = await Promise.all([
    prisma.sponsor.findMany({
      where,
      include: {
        event: {
          select: {
            name: true,
            organizer: {
              select: {
                name: true,
                company: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    }),
    prisma.sponsor.count({ where }),
  ]);

  // Industries populaires pour les suggestions
  const popularIndustries = await prisma.$queryRaw<Array<{ industry: string; count: number }>>`
    SELECT UNNEST(industries) as industry, COUNT(*) as count
    FROM "Sponsor"
    GROUP BY industry
    ORDER BY count DESC
    LIMIT 10
  `;

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Trouver des Sponsors pour {event.name}
          </h1>
          <p className="mt-2 text-gray-600">
            Connectez-vous avec des entreprises intéressées par votre événement
          </p>
          {event.budget && (
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg">
              <span className="font-medium">Budget disponible :</span>
              <span>{parseFloat(event.budget.toString()).toLocaleString('fr-FR')}€</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filtres */}
          <div className="lg:col-span-1">
            <SponsorsFilters
              popularIndustries={popularIndustries}
              eventId={eventId}
              currentFilters={resolvedSearchParams}
              eventBudget={event.budget}
            />
          </div>

          {/* Résultats */}
          <div className="lg:col-span-3">
            <SponsorsSearch
              sponsors={sponsors}
              eventId={eventId}
              totalCount={totalCount}
              currentPage={pageNumber}
              pageSize={pageSize}
              searchParams={resolvedSearchParams}
            />
          </div>
        </div>

        {/* Conseils pour attirer des sponsors */}
        <div className="mt-12 bg-white rounded-2xl border shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Comment attirer des sponsors pour votre événement ?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="font-semibold text-gray-900">Ciblez précisément</h3>
              <p className="text-gray-600 text-sm">
                Identifiez les entreprises dont l&apos;audience correspond à vos participants
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">💼</span>
              </div>
              <h3 className="font-semibold text-gray-900">Créez des packs</h3>
              <p className="text-gray-600 text-sm">
                Proposez différents niveaux de sponsoring avec des avantages variés
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📈</span>
              </div>
              <h3 className="font-semibold text-gray-900">Montrez la valeur</h3>
              <p className="text-gray-600 text-sm">
                Présentez des données d&apos;audience et des retours sur investissement
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

## 7. **Composant SponsorsSearch** (`/components/recruitment/SponsorsSearch.tsx`) :

```tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SponsorWithDetails } from '@/types';
import { BuildingOfficeIcon, CurrencyEuroIcon, UserGroupIcon, LinkIcon } from '@heroicons/react/24/outline';
import SendRecruitmentRequest from './SendRecruitmentRequest';

interface SponsorsSearchProps {
  sponsors: SponsorWithDetails[];
  eventId: string;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function SponsorsSearch({
  sponsors,
  eventId,
  totalCount,
  currentPage,
  pageSize,
  searchParams,
}: SponsorsSearchProps) {
  const [selectedSponsor, setSelectedSponsor] = useState<SponsorWithDetails | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  const totalPages = Math.ceil(totalCount / pageSize);

  const handleSendRequest = (sponsor: SponsorWithDetails) => {
    setSelectedSponsor(sponsor);
    setShowRequestModal(true);
  };

  const getCompanySizeLabel = (size?: string) => {
    switch (size) {
      case 'SMALL': return 'Petite entreprise';
      case 'MEDIUM': return 'Moyenne entreprise';
      case 'LARGE': return 'Grande entreprise';
      case 'ENTERPRISE': return 'Entreprise';
      default: return 'Taille non spécifiée';
    }
  };

  const getBudgetRangeLabel = (range?: string) => {
    switch (range) {
      case '0-1000': return '0-1 000€';
      case '1000-5000': return '1 000-5 000€';
      case '5000-10000': return '5 000-10 000€';
      case '10000+': return '10 000€+';
      default: return 'Budget non spécifié';
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* En-tête avec stats */}
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {totalCount} sponsors potentiels
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Entreprises actives dans le sponsoring d&apos;événements
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500">
                Page {currentPage} sur {totalPages}
              </div>
            </div>
          </div>
        </div>

        {/* Liste des sponsors */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sponsors.map((sponsor) => (
            <div
              key={sponsor.id}
              className="bg-white rounded-xl shadow-sm border hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* Logo et nom */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16">
                      {sponsor.logoUrl ? (
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                          {/* Ici on mettrait une image avec Next Image */}
                          <div className="text-2xl font-bold text-green-600">
                            {sponsor.name.charAt(0)}
                          </div>
                        </div>
                      ) : (
                        <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg flex items-center justify-center">
                          <span className="text-2xl font-semibold text-green-600">
                            {sponsor.name.charAt(0)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{sponsor.name}</h3>
                      {sponsor.company && (
                        <p className="text-sm text-gray-600">{sponsor.company}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Description */}
                {sponsor.description && (
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                    {sponsor.description}
                  </p>
                )}

                {/* Infos */}
                <div className="space-y-3">
                  {sponsor.companySize && (
                    <div className="flex items-center gap-2 text-sm">
                      <BuildingOfficeIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">
                        {getCompanySizeLabel(sponsor.companySize)}
                      </span>
                    </div>
                  )}

                  {sponsor.budgetRange && (
                    <div className="flex items-center gap-2 text-sm">
                      <CurrencyEuroIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-600">
                        {getBudgetRangeLabel(sponsor.budgetRange)}
                      </span>
                    </div>
                  )}

                  {sponsor.website && (
                    <div className="flex items-center gap-2 text-sm">
                      <LinkIcon className="w-4 h-4 text-gray-400" />
                      <a
                        href={sponsor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 truncate"
                      >
                        {new URL(sponsor.website).hostname}
                      </a>
                    </div>
                  )}
                </div>

                {/* Industries */}
                {sponsor.industries && sponsor.industries.length > 0 && (
                  <div className="mt-4">
                    <div className="flex flex-wrap gap-2">
                      {sponsor.industries.slice(0, 3).map((industry, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 text-xs bg-green-50 text-green-700 rounded-full"
                        >
                          {industry}
                        </span>
                      ))}
                      {sponsor.industries.length > 3 && (
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                          +{sponsor.industries.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Événement précédent */}
                {sponsor.event && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs text-gray-500">
                      A déjà sponsorisé :{' '}
                      <span className="font-medium text-gray-700">
                        {sponsor.event.name}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="bg-gray-50 px-6 py-4 border-t flex justify-between items-center">
                <Link
                  href={`/events/${eventId}/recruitment/sponsors/${sponsor.id}`}
                  className="text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  Voir profil complet →
                </Link>
                <button
                  onClick={() => handleSendRequest(sponsor)}
                  className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                >
                  Contacter
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-8">
            <nav className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                const newSearchParams = new URLSearchParams(
                  searchParams as Record<string, string>
                );
                newSearchParams.set('page', page.toString());

                return (
                  <Link
                    key={page}
                    href={`/events/${eventId}/recruitment/sponsors?${newSearchParams.toString()}`}
                    className={`px-3 py-2 text-sm font-medium rounded-lg ${
                      currentPage === page
                        ? 'bg-green-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {page}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Message si aucun résultat */}
        {sponsors.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
              💼
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun sponsor trouvé
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Essayez de modifier vos filtres ou élargissez votre recherche.
            </p>
            <div className="mt-6">
              <Link
                href={`/events/${eventId}/recruitment/sponsors/search`}
                className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                Recherche avancée
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Modal d'envoi de demande */}
      {showRequestModal && selectedSponsor && (
        <SendRecruitmentRequest
          isOpen={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          targetType="SPONSOR"
          targetId={selectedSponsor.id}
          targetName={selectedSponsor.name}
          eventId={eventId}
        />
      )}
    </>
  );
}
```

## 8. **Composant SponsorsFilters** (`/components/recruitment/SponsorsFilters.tsx`) :

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  XMarkIcon,
  BuildingOfficeIcon,
  CurrencyEuroIcon,
} from '@heroicons/react/24/outline';

interface SponsorsFiltersProps {
  popularIndustries: Array<{ industry: string; count: number }>;
  eventId: string;
  currentFilters: { [key: string]: string | string[] | undefined };
  eventBudget?: any;
}

export default function SponsorsFilters({
  popularIndustries,
  eventId,
  currentFilters,
  eventBudget,
}: SponsorsFiltersProps) {
  const router = useRouter();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // États pour les filtres
  const [searchQuery, setSearchQuery] = useState(currentFilters.q || '');
  const [selectedIndustry, setSelectedIndustry] = useState(currentFilters.industry || '');
  const [companySize, setCompanySize] = useState(currentFilters.companySize || '');
  const [budgetRange, setBudgetRange] = useState(currentFilters.budgetRange || '');
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>(
    currentFilters.industries ? (currentFilters.industries as string).split(',') : []
  );

  const companySizes = [
    { value: 'SMALL', label: 'Petite entreprise' },
    { value: 'MEDIUM', label: 'Moyenne entreprise' },
    { value: 'LARGE', label: 'Grande entreprise' },
    { value: 'ENTERPRISE', label: 'Grand groupe' },
  ];

  const budgetRanges = [
    { value: '0-1000', label: '0-1 000€' },
    { value: '1000-5000', label: '1 000-5 000€' },
    { value: '5000-10000', label: '5 000-10 000€' },
    { value: '10000+', label: '10 000€+' },
  ];

  const applyFilters = () => {
    const params = new URLSearchParams();

    if (searchQuery) params.set('q', searchQuery);
    if (selectedIndustry) params.set('industry', selectedIndustry);
    if (companySize) params.set('companySize', companySize);
    if (budgetRange) params.set('budgetRange', budgetRange);
    if (selectedIndustries.length > 0) params.set('industries', selectedIndustries.join(','));
    params.delete('page');

    router.push(`/events/${eventId}/recruitment/sponsors?${params.toString()}`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedIndustry('');
    setCompanySize('');
    setBudgetRange('');
    setSelectedIndustries([]);
    router.push(`/events/${eventId}/recruitment/sponsors`);
  };

  const toggleIndustry = (industry: string) => {
    setSelectedIndustries((prev) =>
      prev.includes(industry)
        ? prev.filter(i => i !== industry)
        : [...prev, industry]
    );
  };

  return (
    <div className="space-y-6">
      {/* Bouton mobile pour ouvrir les filtres */}
      <button
        onClick={() => setIsFiltersOpen(!isFiltersOpen)}
        className="lg:hidden w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border rounded-lg shadow-sm hover:shadow transition-shadow"
      >
        <FunnelIcon className="w-5 h-5" />
        <span className="font-medium">Filtres</span>
        {Object.keys(currentFilters).length > 0 && (
          <span className="ml-auto bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
            {Object.keys(currentFilters).length}
          </span>
        )}
      </button>

      {/* Filtres desktop et mobile conditionnel */}
      <div className={`${isFiltersOpen ? 'block' : 'hidden lg:block'} space-y-6`}>
        {/* Recherche */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recherche
          </label>
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nom, entreprise, industrie..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>

        {/* Budget de l'événement */}
        {eventBudget && (
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <CurrencyEuroIcon className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-800">
                Budget de votre événement
              </span>
            </div>
            <div className="text-2xl font-bold text-green-900">
              {parseFloat(eventBudget.toString()).toLocaleString('fr-FR')}€
            </div>
          </div>
        )}

        {/* Taille d'entreprise */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Taille d&apos;entreprise
          </label>
          <select
            value={companySize}
            onChange={(e) => setCompanySize(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            <option value="">Toutes les tailles</option>
            {companySizes.map((size) => (
              <option key={size.value} value={size.value}>
                {size.label}
              </option>
            ))}
          </select>
        </div>

        {/* Budget du sponsor */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Budget du sponsor
          </label>
          <select
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            <option value="">Tous les budgets</option>
            {budgetRanges.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        {/* Industries populaires */}
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Industries populaires
          </label>
          <div className="space-y-2">
            {popularIndustries.map((item) => (
              <button
                key={item.industry}
                onClick={() => toggleIndustry(item.industry)}
                className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors ${
                  selectedIndustries.includes(item.industry)
                    ? 'bg-green-50 border border-green-200'
                    : 'hover:bg-gray-50'
                }`}
              >
                <span className="text-sm text-gray-700">{item.industry}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{item.count}</span>
                  {selectedIndustries.includes(item.industry) && (
                    <XMarkIcon className="w-4 h-4 text-green-600" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Industries sélectionnées */}
          {selectedIndustries.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Industries sélectionnées
                </span>
                <button
                  onClick={() => setSelectedIndustries([])}
                  className="text-sm text-green-600 hover:text-green-800"
                >
                  Tout effacer
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedIndustries.map((industry) => (
                  <span
                    key={industry}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
                  >
                    {industry}
                    <button
                      onClick={() => toggleIndustry(industry)}
                      className="ml-1 text-green-600 hover:text-green-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Conseils */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="text-sm font-medium text-blue-800 mb-2">
            💡 Conseils pour contacter
          </h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Préparez un pitch court et percutant</li>
            <li>• Présentez les avantages pour leur entreprise</li>
            <li>• Proposez des packs de sponsoring clairs</li>
            <li>• Mentionnez votre audience cible</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="bg-white p-4 rounded-lg border shadow-sm space-y-3">
          <button
            onClick={applyFilters}
            className="w-full px-4 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
          >
            Appliquer les filtres
          </button>
          <button
            onClick={resetFilters}
            className="w-full px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            Réinitialiser
          </button>
        </div>

        {/* Bouton fermer mobile */}
        {isFiltersOpen && (
          <button
            onClick={() => setIsFiltersOpen(false)}
            className="lg:hidden w-full px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
          >
            Fermer les filtres
          </button>
        )}
      </div>
    </div>
  );
}
```

## 9. **Section Prestataires** (`app/events/[id]/recruitment/providers/page.tsx`) :

```tsx
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import prisma from '@/lib/prisma';
import ProvidersSearch from '@/components/recruitment/ProvidersSearch';
import ProvidersFilters from '@/components/recruitment/ProvidersFilters';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: { name: true },
  });

  return {
    title: `Rechercher des Prestataires - ${event?.name || 'Événement'}`,
  };
}

export default async function ProvidersRecruitmentPage({ params, searchParams }: PageProps) {
  const { id: eventId } = await params;
  const resolvedSearchParams = await searchParams;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/auth/signin');
  }

  // Vérifier si l'utilisateur est l'organisateur
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { organizerId: true, name: true },
  });

  if (!event) {
    notFound();
  }

  if (event.organizerId !== session.user.id) {
    redirect('/dashboard');
  }

  // Récupérer les paramètres de recherche
  const {
    q = '',
    serviceType = '',
    pricing = '',
    minBudget = '',
    maxBudget = '',
    certifications = '',
    page = '1',
  } = resolvedSearchParams;

  // Construire les filtres
  const where: any = {
    NOT: {
      eventId, // Exclure ceux déjà dans l'événement
    },
  };

  if (q) {
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { serviceType: { has: q } },
    ];
  }

  if (serviceType) {
    where.serviceType = { has: serviceType };
  }

  if (pricing) {
    where.pricing = pricing;
  }

  if (minBudget) {
    where.minBudget = { gte: parseFloat(minBudget) };
  }

  if (maxBudget) {
    where.maxBudget = { lte: parseFloat(maxBudget) };
  }

  if (certifications) {
    const certsArray = certifications.split(',').map(c => c.trim());
    where.certifications = { hasSome: certsArray };
  }

  // Pagination
  const pageNumber = parseInt(page as string) || 1;
  const pageSize = 12;
  const skip = (pageNumber - 1) * pageSize;

  // Récupérer les prestataires
  const [providers, totalCount] = await Promise.all([
    prisma.provider.findMany({
      where,
      include: {
        event: {
          select: {
            name: true,
            organizer: {
              select: {
                name: true,
                company: true,
              },
            },
          },
        },
      },
      orderBy: { rating: 'desc' },
      skip,
      take: pageSize,
    }),
    prisma.provider.count({ where }),
  ]);

  // Types de service populaires
  const popularServiceTypes = await prisma.$queryRaw<Array<{ service: string; count: number }>>`
    SELECT UNNEST("serviceType") as service, COUNT(*) as count
    FROM "Provider"
    GROUP BY service
    ORDER BY count DESC
    LIMIT 10
  `;

  // Certifications populaires
  const popularCertifications = await prisma.$queryRaw<Array<{ certification: string; count: number }>>`
    SELECT UNNEST(certifications) as certification, COUNT(*) as count
    FROM "Provider"
    GROUP BY certification
    ORDER BY count DESC
    LIMIT 10
  `;

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Trouver des Prestataires pour {event.name}
          </h1>
          <p className="mt-2 text-gray-600">
            Des professionnels qualifiés pour tous les aspects de votre événement
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filtres */}
          <div className="lg:col-span-1">
            <ProvidersFilters
              popularServiceTypes={popularServiceTypes}
              popularCertifications={popularCertifications}
              eventId={eventId}
              currentFilters={resolvedSearchParams}
            />
          </div>

          {/* Résultats */}
          <div className="lg:col-span-3">
            <ProvidersSearch
              providers={providers}
              eventId={eventId}
              totalCount={totalCount}
              currentPage={pageNumber}
              pageSize={pageSize}
              searchParams={resolvedSearchParams}
            />
          </div>
        </div>

        {/* Types de prestataires */}
        <div className="mt-12 bg-white rounded-2xl border shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Les prestataires dont vous avez besoin
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🎤</span>
              </div>
              <h3 className="font-semibold text-gray-900">Audio-visuel</h3>
              <p className="text-gray-600 text-sm">
                Son, lumière, vidéo, streaming
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🍽️</span>
              </div>
              <h3 className="font-semibold text-gray-900">Restauration</h3>
              <p className="text-gray-600 text-sm">
                Traiteurs, bars, service
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🚚</span>
              </div>
              <h3 className="font-semibold text-gray-900">Logistique</h3>
              <p className="text-gray-600 text-sm">
                Transport, montage, décoration
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📱</span>
              </div>
              <h3 className="font-semibold text-gray-900">Technologie</h3>
              <p className="text-gray-600 text-sm">
                Apps, badging, réseaux
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
```

Je vais continuer avec les autres composants pour les prestataires et la gestion des demandes ! Souhaitez-vous que je continue avec :

1. **Composants ProvidersSearch et ProvidersFilters** ?
2. **Système complet de gestion des demandes** ?
3. **Dashboard de suivi des recrutements** ?
4. **Notifications et emails automatiques** ?




Améliorations suggérées :

   1. Statistiques plus granulaires (`RecruitmentStats`) :
       * Analyse des tendances.
       * Taux de conversion.
       * Suivi des sources.
       * Statistiques détaillées par type (staff, sponsors, prestataires).

   2. `RecruitmentDashboard` amélioré (flux d'activité détaillé) :
       * Filtrage et recherche.
       * Éléments cliquables pour navigation directe.
       * Indicateurs visuels (icônes, couleurs).
       * Pagination ou défilement infini pour les activités.

   3. Visualisations (au-delà des graphiques à barres) :
       * Graphiques circulaires pour la répartition des statuts.
       * Graphiques linéaires pour les tendances.
       * Cartes thermiques pour les points chauds d'activité.

   4. Actions rapides/Appels à l'action :
       * Boutons proéminents pour les actions courantes (ajout, envoi de demande).
       * Actions conditionnelles.

   5. Widgets personnalisables :
       * Permettre aux organisateurs de personnaliser les informations affichées.

   6. Métriques de performance :
       * Temps de réponse moyen.
       * Taux de réussite global.

   7. Intégration avec d'autres modules EventFlow :
       * Afficher des informations pertinentes d'autres modules pour une vue globale.

  Considérations d'implémentation :

   * Agrégation de données complexes dans les routes API.
   * Gestion d'état frontend robuste.
   * Réutilisabilité des composants.
