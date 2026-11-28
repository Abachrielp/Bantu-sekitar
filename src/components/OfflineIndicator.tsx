import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div 
      id="offline-status-banner"
      className="fixed bottom-16 sm:bottom-6 left-4 right-4 sm:right-auto sm:left-6 z-50 flex items-center gap-2.5 rounded-xl bg-amber-600/95 text-white px-3.5 py-2.5 shadow-xl backdrop-blur-sm border border-amber-400/40 text-xs font-medium animate-bounce"
    >
      <WifiOff className="w-4 h-4 shrink-0 text-amber-200" />
      <div>
        <span className="font-bold">Mode Offline:</span> Koneksi internet terputus. Data cache tersimpan tetap bisa diakses.
      </div>
    </div>
  );
};
