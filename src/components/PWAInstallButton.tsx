import React from 'react';
import { Smartphone, Download, Check } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onOpenModal: () => void;
  variant?: 'navbar' | 'banner' | 'floating';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ 
  onOpenModal,
  variant = 'navbar' 
}) => {
  const { isInstallable, isInstalled, isAndroid, install } = usePWAInstall();

  const handleInstallClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInstallable) {
      const installed = await install();
      if (!installed) {
        onOpenModal();
      }
    } else {
      onOpenModal();
    }
  };

  if (isInstalled) {
    if (variant === 'navbar') {
      return (
        <span 
          id="pwa-installed-badge"
          className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold"
          title="Aplikasi Android Berhasil Terpasang di Ponsel Anda"
        >
          <Check className="w-3 h-3 text-emerald-600" />
          <span>App Terpasang</span>
        </span>
      );
    }
    return null;
  }

  if (variant === 'navbar') {
    return (
      <button
        id="navbar-install-app-btn"
        onClick={handleInstallClick}
        className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-bold shadow-sm shadow-emerald-700/20 transition-all active:scale-95 cursor-pointer border border-emerald-500/50 shrink-0"
        title="Instal Aplikasi BantuTetangga di Android"
      >
        <Smartphone className="w-3.5 h-3.5 text-emerald-100 animate-pulse" />
        <span className="whitespace-nowrap">
          <span className="hidden lg:inline">Instal </span>App Android
        </span>
      </button>
    );
  }

  if (variant === 'floating') {
    return (
      <button
        id="floating-install-app-btn"
        onClick={handleInstallClick}
        className="fixed bottom-20 right-4 z-40 sm:hidden flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-700 text-white font-extrabold text-xs shadow-lg shadow-emerald-950/30 border border-emerald-500/60 active:scale-95 transition-all"
        title="Pasang Aplikasi Android"
      >
        <Download className="w-3.5 h-3.5 animate-bounce" />
        <span>Instal App</span>
      </button>
    );
  }

  // variant === 'banner'
  return (
    <div 
      id="pwa-install-banner"
      className="bg-gradient-to-r from-emerald-900 via-teal-900 to-emerald-950 text-emerald-50 px-3 sm:px-6 py-2 border-b border-emerald-800/80"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-700/80 flex items-center justify-center text-white shrink-0 border border-emerald-500/40">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <span className="font-extrabold text-white block">
              Gunakan BantuTetangga Sebagai Aplikasi Android
            </span>
            <span className="text-emerald-200/90 text-[11px]">
              Lebih cepat, bisa diakses dari layar utama (Home Screen), hemat kuota, dan notifikasi instan.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="banner-install-now-btn"
            onClick={handleInstallClick}
            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-emerald-950 text-xs font-black transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Pasang Sekarang</span>
          </button>
          <button
            id="banner-install-info-btn"
            onClick={onOpenModal}
            className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-100 text-xs font-semibold transition-colors cursor-pointer"
          >
            Petunjuk
          </button>
        </div>
      </div>
    </div>
  );
};
