'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface RequestStatusActionsProps {
  requestId: string;
}

export default function RequestStatusActions({ requestId }: RequestStatusActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<'ACCEPTED' | 'REJECTED' | null>(null);
  const [error, setError] = useState('');

  const updateStatus = async (status: 'ACCEPTED' | 'REJECTED') => {
    setLoading(status);
    setError('');
    try {
      const res = await fetch(`/api/recruitment/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || 'La mise à jour de la demande a échoué.');
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'La mise à jour de la demande a échoué.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="mt-4">
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => updateStatus('ACCEPTED')}
          disabled={loading !== null}
          className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading === 'ACCEPTED' ? 'Acceptation…' : 'Accepter'}
        </button>
        <button
          type="button"
          onClick={() => updateStatus('REJECTED')}
          disabled={loading !== null}
          className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading === 'REJECTED' ? 'Refus…' : 'Refuser'}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
