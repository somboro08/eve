'use client';

import { StarIcon } from '@heroicons/react/24/solid';

interface Review {
  id: string;
  rating: number;
  comment: string;
  reviewer: {
    name: string | null;
    avatar?: string | null;
    company?: string | null;
  };
  createdAt: Date;
}

interface StaffReviewsProps {
  staffId: string;
  reviews: Review[];
  averageRating: number;
  reviewsCount: number;
}

export default function StaffReviews({ reviews, averageRating, reviewsCount }: StaffReviewsProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">
          Avis ({reviewsCount})
        </h2>
        {reviewsCount > 0 && (
          <div className="ml-4 flex items-center">
            <StarIcon className="w-5 h-5 text-yellow-400" />
            <span className="ml-1 font-bold text-gray-700">{averageRating.toFixed(1)}</span>
            <span className="text-sm text-gray-500 ml-1">de moyenne</span>
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="text-gray-500">Ce membre du staff n'a pas encore d'avis.</p>
      ) : (
        <ul className="space-y-6">
          {reviews.map((review) => (
            <li key={review.id} className="flex space-x-4">
              <div className="flex-shrink-0">
                {/* Placeholder for reviewer avatar */}
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-gray-500 font-semibold">{review.reviewer.name?.charAt(0) || '?'}</span>
                </div>
              </div>
              <div>
                <div className="flex items-center">
                  <h3 className="text-sm font-semibold text-gray-900">{review.reviewer.name || 'Utilisateur'}</h3>
                  {review.reviewer.company && (
                    <p className="ml-2 text-sm text-gray-500">({review.reviewer.company})</p>
                  )}
                </div>
                <div className="flex items-center mt-1">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon
                      key={i}
                      className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-gray-700">{review.comment}</p>
                <p className="mt-2 text-xs text-gray-500">
                  {new Date(review.createdAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
