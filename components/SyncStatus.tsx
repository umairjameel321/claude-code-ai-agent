'use client';

import { useState } from 'react';

interface SyncStatusProps {
  lastSync: string | null;
  nextSync: string | null;
  onSyncComplete: () => void;
}

export function SyncStatus({ lastSync, nextSync, onSyncComplete }: SyncStatusProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleManualSync = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/sync', { method: 'POST' });
      const data = await res.json();
      setMessage(data.message);
      if (data.success) onSyncComplete();
    } catch {
      setMessage('Sync failed — check console');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    window.open('/api/export', '_blank');
  };

  const formatTime = (iso: string | null) => {
    if (!iso) return 'Never';
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center gap-4">
      {/* Status indicators */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div>
          <p className="text-xs text-gray-500">Last Sync</p>
          <p className="text-sm font-semibold text-gray-800">{formatTime(lastSync)}</p>
        </div>
        <div className="w-px h-8 bg-gray-200" />
        <div>
          <p className="text-xs text-gray-500">Next Sync</p>
          <p className="text-sm font-semibold text-gray-800">{formatTime(nextSync)}</p>
        </div>
        {message && (
          <>
            <div className="w-px h-8 bg-gray-200" />
            <p className="text-sm text-green-700 font-medium truncate">{message}</p>
          </>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 flex-shrink-0">
        <button
          onClick={handleExport}
          className="text-sm px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700 font-medium"
        >
          ⬇️ Export Excel
        </button>
        <button
          onClick={handleManualSync}
          disabled={loading}
          className="text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? (
            <>
              <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Syncing...
            </>
          ) : (
            '🔄 Sync Now'
          )}
        </button>
      </div>
    </div>
  );
}
