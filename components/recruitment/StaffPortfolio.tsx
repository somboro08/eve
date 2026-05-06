'use client';

interface StaffPortfolioProps {
  portfolioUrl: string;
}

export default function StaffPortfolio({ portfolioUrl }: StaffPortfolioProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Portfolio</h2>
      <p className="text-gray-600">
        Le portfolio du membre du staff peut être consulté à l'adresse suivante :{' '}
        <a href={portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
          {portfolioUrl}
        </a>
      </p>
      {/* TODO: Implement a more advanced portfolio display, e.g., embedding content */}
    </div>
  );
}
