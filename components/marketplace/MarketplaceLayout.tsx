'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

interface Tab {
  id: string;
  name: string;
}

interface MarketplaceLayoutProps {
  children: ReactNode;
  activeTab: string;
  tabs: Tab[];
  onTabChange: (tabId: string) => void;
}

export default function MarketplaceLayout({
  children,
  activeTab,
  tabs,
  onTabChange,
}: MarketplaceLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleTabClick = (tabId: string) => {
    onTabChange(tabId);
    const newSearchParams = new URLSearchParams(searchParams.toString());
    newSearchParams.set('tab', tabId);
    router.push(`${pathname}?${newSearchParams.toString()}`);
  };

  return (
    <div className="module-page min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-oxanium font-bold text-gray-900 mb-2">
            Marché de Recrutement Global
          </h1>
          <p className="text-gray-600 font-roboto">
            Explorez les profils de staffs, sponsors et prestataires disponibles sur la plateforme.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`
                  ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                  whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm font-comfortaa
                `}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div>{children}</div>
      </div>
    </div>
  );
}
