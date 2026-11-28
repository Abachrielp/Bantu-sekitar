import React from 'react';
import { 
  Compass, 
  Wrench, 
  PlusCircle, 
  Wallet, 
  AlertTriangle,
  Smartphone,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { UserMode, UserWallet } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface MobileBottomNavProps {
  currentMode: UserMode;
  onToggleMode: (mode: UserMode) => void;
  wallet: UserWallet;
  onOpenCreateTask: () => void;
  onOpenWallet: () => void;
  onOpenSos: () => void;
  onOpenInstallModal: () => void;
  isGuest?: boolean;
  onOpenRegister?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentMode,
  onToggleMode,
  wallet,
  onOpenCreateTask,
  onOpenWallet,
  onOpenSos,
  onOpenInstallModal,
  isGuest = false,
  onOpenRegister,
}) => {
  const { isInstalled } = usePWAInstall();

  return (
    <nav 
      id="android-mobile-bottom-bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1 px-2"
    >
      <div className="grid grid-cols-5 items-center text-center">
        
        {/* Tab 1: Cari Bantuan (Requester) */}
        <button
          id="mobile-tab-requester"
          onClick={() => onToggleMode('requester')}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
            currentMode === 'requester' 
              ? 'text-emerald-700 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Compass className={`w-5 h-5 ${currentMode === 'requester' ? 'stroke-[2.4]' : ''}`} />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">Bantuan</span>
        </button>

        {/* Tab 2: Buka Jasa (Helper) */}
        <button
          id="mobile-tab-helper"
          onClick={() => onToggleMode('helper')}
          className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
            currentMode === 'helper' 
              ? 'text-teal-700 font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Wrench className={`w-5 h-5 ${currentMode === 'helper' ? 'stroke-[2.4]' : ''}`} />
          <span className="text-[10px] mt-0.5 whitespace-nowrap">Mitra Jasa</span>
        </button>

        {/* Tab 3: Action Button (Create Task or Install App) */}
        <div className="flex flex-col items-center justify-center relative -top-3">
          {currentMode === 'requester' ? (
            <button
              id="mobile-action-create"
              onClick={onOpenCreateTask}
              className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-700/30 border-2 border-white active:scale-95 transition-transform cursor-pointer"
              title="Posting Tugas Baru"
            >
              <PlusCircle className="w-6 h-6" />
            </button>
          ) : (
            <button
              id="mobile-action-install"
              onClick={onOpenInstallModal}
              className="w-12 h-12 rounded-full bg-gradient-to-tr from-slate-900 to-emerald-950 text-emerald-300 flex items-center justify-center shadow-lg shadow-slate-900/30 border-2 border-white active:scale-95 transition-transform cursor-pointer"
              title="Aplikasi Android BantuTetangga"
            >
              <Smartphone className="w-5 h-5 animate-pulse text-white" />
            </button>
          )}
          <span className="text-[9px] font-bold text-slate-700 mt-1">
            {currentMode === 'requester' ? 'Posting' : 'App Android'}
          </span>
        </div>

        {/* Tab 4: Dompet & Escrow OR Daftar Warga for Guest */}
        {isGuest ? (
          <button
            id="mobile-tab-register"
            onClick={onOpenRegister}
            className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-emerald-700 font-bold transition-colors cursor-pointer relative"
          >
            <div className="relative">
              <UserPlus className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </div>
            <span className="text-[10px] mt-0.5 whitespace-nowrap">Daftar</span>
          </button>
        ) : (
          <button
            id="mobile-tab-wallet"
            onClick={onOpenWallet}
            className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-slate-500 hover:text-slate-800 transition-colors cursor-pointer relative"
          >
            <div className="relative">
              <Wallet className="w-5 h-5" />
              {wallet.heldInEscrow > 0 && (
                <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white" />
              )}
            </div>
            <span className="text-[10px] mt-0.5 whitespace-nowrap">Rekening</span>
          </button>
        )}

        {/* Tab 5: Darurat SOS */}
        <button
          id="mobile-tab-sos"
          onClick={onOpenSos}
          className="flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
        >
          <div className="relative">
            <span className="animate-ping absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-rose-400 opacity-75"></span>
            <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
          </div>
          <span className="text-[10px] font-bold mt-0.5 text-rose-600 whitespace-nowrap">SOS</span>
        </button>

      </div>
    </nav>
  );
};
