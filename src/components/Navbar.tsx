import { FC } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Wallet, 
  MapPin, 
  UserCheck, 
  Compass, 
  Wrench, 
  HeartHandshake,
  BookOpen,
  Lock,
  Smartphone,
  UserPlus,
  LogIn,
  Users,
  Shield,
  Megaphone,
  Settings,
  Cloud,
  LogOut
} from 'lucide-react';
import { AppSettings, UserMode, UserProfile, UserWallet } from '../types';
import { calculateTrustScore } from '../utils/trustScore';

interface NavbarProps {
  currentMode: UserMode;
  onToggleMode: (mode: UserMode) => void;
  currentUser: UserProfile;
  wallet: UserWallet;
  settings: AppSettings;
  isCloudConnected?: boolean;
  onLogoutToGuest?: () => void;
  onOpenSos: () => void;
  onOpenWallet: () => void;
  onOpenVerification: () => void;
  onOpenTrustScore?: () => void;
  onOpenGuidelines: () => void;
  onOpenInstallApp: () => void;
  onOpenRegister: () => void;
  onOpenLogin: () => void;
  onOpenDirectory: () => void;
  onOpenAdmin: () => void;
  activeFilterCount: number;
  activeDisputesCount?: number;
}

export const Navbar: FC<NavbarProps> = ({
  currentMode,
  onToggleMode,
  currentUser,
  wallet,
  settings,
  isCloudConnected = true,
  onLogoutToGuest,
  onOpenSos,
  onOpenWallet,
  onOpenVerification,
  onOpenTrustScore,
  onOpenGuidelines,
  onOpenInstallApp,
  onOpenRegister,
  onOpenLogin,
  onOpenDirectory,
  onOpenAdmin,
  activeDisputesCount = 0,
}) => {
  const isGuest = !!currentUser.isGuest;
  const trust = calculateTrustScore(currentUser);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-2xs w-full max-w-full overflow-x-clip box-border">
      {/* Top Banner: Hyper-Local Radius, Safety, Announcement & Admin Quick Access */}
      <div className={`px-2 sm:px-4 lg:px-6 py-1 text-xs border-b w-full overflow-hidden transition-colors box-border ${
        isGuest 
          ? 'bg-amber-950 text-amber-50 border-amber-900/60' 
          : 'bg-emerald-950 text-emerald-50 border-emerald-900/60'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2 w-full min-w-0">
          <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-1 overflow-hidden">
            {isGuest ? (
              <>
                <span className="inline-flex items-center px-1.5 py-0.2 rounded bg-amber-800 font-bold text-[9px] sm:text-[10px] border border-amber-700/60 shrink-0 text-amber-100">
                  <Lock className="w-2.5 h-2.5 mr-0.5 sm:mr-1" />
                  Mode Tamu
                </span>
                <span className="text-amber-200/90 text-[10px] sm:text-xs truncate">
                  Belum Terdaftar • Akses Bantuan Terkunci
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center px-1.5 py-0.2 rounded bg-emerald-800 font-bold text-[9px] sm:text-[10px] border border-emerald-700/60 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1 animate-pulse"></span>
                  {settings.rtRw || 'Radius Terpusat'}
                </span>
                <span className="text-emerald-100/90 text-[10px] sm:text-xs truncate">
                  {settings.neighborhoodName || 'Pusat Radar Google Maps'} • Radius Terkoneksi
                </span>
              </>
            )}

            {settings.showAnnouncement && settings.announcementText && (
              <span className="hidden md:inline-flex items-center gap-1 text-[10px] text-amber-300 bg-black/30 px-2 py-0.5 rounded-full border border-amber-400/20 truncate max-w-md">
                <Megaphone className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{settings.announcementText}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 text-[10px] sm:text-xs shrink-0">
            {/* Cloud Real-Time Indicator */}
            <div 
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border transition-colors ${
                isCloudConnected 
                  ? 'bg-emerald-900/90 text-emerald-300 border-emerald-500/50 shadow-xs' 
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
              title={isCloudConnected ? "Terkoneksi ke Google Cloud Firestore (Multi-User Realtime)" : "Mode Lokal Offline"}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isCloudConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`}></span>
              <Cloud className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-400 shrink-0" />
              <span className="hidden sm:inline">{isCloudConnected ? 'Cloud Firestore Aktif' : 'Lokal'}</span>
            </div>

            {isGuest ? (
              <button
                id="top-register-quick-btn"
                onClick={onOpenRegister}
                className="inline-flex items-center gap-1 text-amber-300 hover:text-white font-extrabold underline cursor-pointer text-[10px] sm:text-xs"
              >
                <UserPlus className="w-3 h-3" />
                <span className="whitespace-nowrap">Daftar Warga</span>
              </button>
            ) : (
              <span className="hidden xs:flex items-center gap-1 text-emerald-200 font-medium whitespace-nowrap">
                <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>100% Escrow</span>
              </span>
            )}

            <span className="text-emerald-700 hidden sm:inline">•</span>
            <button 
              id="top-directory-btn"
              onClick={onOpenDirectory}
              className="hover:text-white transition-colors flex items-center gap-0.5 sm:gap-1 text-emerald-200 cursor-pointer font-medium text-[10px] sm:text-xs"
              title="Lihat buku registrasi data warga"
            >
              <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-emerald-400" />
              <span className="whitespace-nowrap">Data Warga</span>
            </button>

            <span className="text-emerald-700 hidden sm:inline">•</span>
            {/* Administrator Quick Access */}
            <button
              id="top-admin-panel-btn"
              onClick={onOpenAdmin}
              className="hover:text-amber-300 transition-colors flex items-center gap-0.5 sm:gap-1 text-amber-300 cursor-pointer font-bold text-[10px] sm:text-xs px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/30"
              title="Buka Panel Administrator & Koordinator Wilayah untuk kelola radius dan data"
            >
              <Shield className="w-3 h-3 shrink-0 text-amber-300" />
              <span className="whitespace-nowrap">Admin Wilayah</span>
            </button>

            <span className="text-emerald-700 hidden sm:inline">•</span>
            <button 
              id="guidelines-top-btn"
              onClick={onOpenGuidelines}
              className="hidden sm:inline-flex hover:text-white transition-colors items-center gap-1 underline underline-offset-2 text-emerald-200 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Panduan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl w-full mx-auto px-2 sm:px-4 lg:px-6 py-1.5 sm:py-2.5 box-border">
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-2 sm:gap-x-3 gap-y-1.5 w-full">
          
          {/* 1. Logo & Brand Identity (order-1) */}
          <div className="order-1 flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-md shadow-emerald-700/15 shrink-0">
              <HeartHandshake className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="font-black text-slate-900 text-sm sm:text-base md:text-lg tracking-tight truncate">
                  {settings.appName === 'BantuTetangga' ? 'BantuSekitar' : (settings.appName || 'BantuSekitar')}
                </span>
                <span className="text-[8px] sm:text-[10px] uppercase tracking-wider font-bold px-1 sm:px-1.5 py-0.2 sm:py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 shrink-0">
                  P2P
                </span>
              </div>
              <p className="text-[10px] text-slate-500 hidden md:block">
                {settings.appSubtitle || 'Micro-Task & Teman Ngobrol Terdekat'}
              </p>
            </div>
          </div>

          {/* 2. DUAL PROFILE MODE TOGGLE SWITCH P2P (order-3 on mobile/tablet, order-2 on lg desktop) */}
          <div className="order-3 lg:order-2 w-full lg:w-auto pt-1 lg:pt-0 border-t lg:border-t-0 border-slate-100 flex items-center justify-center box-border">
            <div className="bg-slate-100/90 p-0.5 sm:p-1 rounded-xl border border-slate-200/90 grid grid-cols-2 sm:flex items-center shadow-inner w-full sm:w-auto max-w-md lg:max-w-none gap-0.5 sm:gap-1 box-border">
              <button
                id="mode-requester-btn"
                onClick={() => onToggleMode('requester')}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                  currentMode === 'requester'
                    ? 'bg-white text-emerald-800 shadow-sm border border-slate-200/80 ring-1 ring-emerald-600/15'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Compass className={`w-3.5 h-3.5 shrink-0 ${currentMode === 'requester' ? 'text-emerald-600' : 'text-slate-500'}`} />
                <span className="whitespace-nowrap">Cari Bantuan</span>
                <span className="text-[9px] font-medium px-1 py-0.2 rounded-full bg-emerald-100/80 text-emerald-800 hidden md:inline">
                  Requester
                </span>
              </button>

              <button
                id="mode-helper-btn"
                onClick={() => onToggleMode('helper')}
                className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                  currentMode === 'helper'
                    ? 'bg-white text-teal-800 shadow-sm border border-slate-200/80 ring-1 ring-teal-600/15'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Wrench className={`w-3.5 h-3.5 shrink-0 ${currentMode === 'helper' ? 'text-teal-600' : 'text-slate-500'}`} />
                <span className="whitespace-nowrap">Buka Jasa</span>
                <span className="text-[9px] font-medium px-1 py-0.2 rounded-full bg-teal-100/80 text-teal-800 hidden md:inline">
                  Mitra
                </span>
              </button>
            </div>
          </div>

          {/* 3. User Controls: Guest buttons OR Escrow Wallet, SOS Button, Profile */}
          <div className="order-2 lg:order-3 shrink-0 flex items-center gap-1 sm:gap-2 ml-auto lg:ml-0">
            {isGuest ? (
              <>
                {/* TOMBOL MASUK BAGI PENGUNJUNG */}
                <button
                  id="navbar-login-btn"
                  onClick={onOpenLogin}
                  className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] sm:text-xs transition-colors flex items-center gap-1 cursor-pointer border border-slate-200"
                  title="Masuk dengan nomor HP terdaftar"
                >
                  <LogIn className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-600 shrink-0" />
                  <span>Masuk</span>
                </button>

                {/* TOMBOL DAFTAR WARGA (UTAMA) */}
                <button
                  id="navbar-register-btn"
                  onClick={onOpenRegister}
                  className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-[11px] sm:text-xs shadow-md shadow-emerald-700/20 active:scale-95 transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer ring-1 ring-emerald-400/30"
                  title="Daftar sebagai warga lingkungan untuk mencari bantuan atau membuka jasa"
                >
                  <UserPlus className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span className="whitespace-nowrap sm:hidden">Daftar</span>
                  <span className="whitespace-nowrap hidden sm:inline">Daftar Warga</span>
                </button>
              </>
            ) : (
              <>
                {/* TAMPILAN DANA ESCROW & DOMPET */}
                <button
                  id="wallet-trigger-btn"
                  onClick={onOpenWallet}
                  className="group flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-emerald-50/90 hover:bg-emerald-100/90 border border-emerald-200 text-emerald-950 transition-all text-xs shadow-2xs shrink-0 cursor-pointer active:scale-95"
                  title="Buku Rekening &amp; Rekapitulasi Mutasi Escrow Pengguna"
                >
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                    <Wallet className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </div>
                  
                  <div className="text-left leading-none">
                    <div className="hidden sm:flex items-center gap-1">
                      <span className="text-[8px] sm:text-[9px] text-emerald-700 font-bold uppercase tracking-wider">
                        Rekening
                      </span>
                      {wallet.heldInEscrow > 0 && (
                        <span 
                          className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded-full text-[8px] font-bold bg-amber-100 text-amber-900 border border-amber-300/80" 
                          title={`Rp ${wallet.heldInEscrow.toLocaleString('id-ID')} sedang diamankan di Escrow`}
                        >
                          <Lock className="w-2 h-2 text-amber-700 shrink-0" />
                          <span>{(wallet.heldInEscrow / 1000)}k</span>
                        </span>
                      )}
                    </div>
                    <div className="font-extrabold text-slate-900 text-[10px] sm:text-xs whitespace-nowrap">
                      Rp {(wallet.availableBalance / 1000).toLocaleString('id-ID')}k
                    </div>
                  </div>
                </button>

                {/* TOMBOL DARURAT SOS LINGKUNGAN */}
                <button
                  id="sos-trigger-btn"
                  onClick={onOpenSos}
                  className="relative flex items-center gap-1 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-extrabold text-[10px] sm:text-xs tracking-wide shadow-sm shadow-red-600/25 transition-all active:scale-95 shrink-0 border border-red-500/60 cursor-pointer"
                  title="Bantuan Darurat SOS - Sinyal Keamanan Lingkungan & GPS Cepat"
                >
                  <span className="relative flex h-1.5 w-1.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-90"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-300"></span>
                  </span>
                  <AlertTriangle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span className="font-black whitespace-nowrap">
                    SOS
                  </span>
                </button>

                {/* USER PROFILE & TRUST SCORE BADGE */}
                <button
                  id="verification-trigger-btn"
                  onClick={onOpenTrustScore || onOpenVerification}
                  className="flex items-center gap-1.5 p-1 sm:px-2 sm:py-1 rounded-lg sm:rounded-xl hover:bg-slate-100 border border-slate-200/80 transition-all shrink-0 cursor-pointer shadow-2xs group"
                  title="Lihat Rincian Trust Score & Status Verifikasi Akun"
                >
                  <div className="relative shrink-0">
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-slate-200 shadow-2xs"
                      referrerPolicy="no-referrer"
                    />
                    <span 
                      className={`absolute -bottom-0.5 -right-0.5 p-0.5 rounded-full shadow-xs text-white text-[8px] font-black ${trust.level === 2 ? 'bg-emerald-600' : 'bg-amber-500'}`} 
                      title={trust.level === 2 ? 'Level 2 Terverifikasi' : 'Level 1 Akun Baru'}
                    >
                      {trust.level === 2 ? (
                        <UserCheck className="w-2.5 h-2.5" />
                      ) : (
                        <span className="w-2.5 h-2.5 flex items-center justify-center font-black leading-none">1</span>
                      )}
                    </span>
                  </div>
                  <div className="text-left hidden lg:block leading-tight">
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                      <span className="truncate max-w-[80px]">{currentUser.name.split(' ')[0]}</span>
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-md border ${trust.level === 2 ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300'}`}>
                        Lvl {trust.level}
                      </span>
                    </div>
                    <div className="text-[10px] font-extrabold text-emerald-700 flex items-center gap-0.5 whitespace-nowrap mt-0.5">
                      <ShieldCheck className="w-3 h-3 text-emerald-600 inline shrink-0" />
                      <span>Skor {trust.totalScore}</span>
                      <span className="text-[9px] text-slate-400 font-normal">/100</span>
                    </div>
                  </div>
                </button>

                {/* Tombol Keluar / Ganti Akun */}
                {onLogoutToGuest && (
                  <button
                    id="navbar-logout-btn"
                    onClick={onLogoutToGuest}
                    className="p-1 sm:p-1.5 rounded-lg sm:rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer shrink-0"
                    title="Keluar / Ganti Akun"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            )}

            {/* Quick Admin Settings Button with Priority Notification */}
            <button
              id="navbar-admin-btn"
              onClick={onOpenAdmin}
              className={`p-1 sm:p-1.5 rounded-lg sm:rounded-xl border transition-all flex items-center gap-1 cursor-pointer shrink-0 relative ${
                activeDisputesCount > 0
                  ? 'bg-rose-100 hover:bg-rose-200 text-rose-800 border-rose-400 ring-2 ring-rose-500/30'
                  : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 border-amber-300/80'
              }`}
              title={activeDisputesCount > 0 ? `🚨 ${activeDisputesCount} Kasus Sengketa Menunggu Mediasi 48 Jam` : 'Panel Administrator & Koordinator Radius Wilayah'}
            >
              <Settings className={`w-4 h-4 ${activeDisputesCount > 0 ? 'text-rose-600 animate-spin-slow' : 'text-amber-600'}`} />
              <span className="text-[11px] font-bold hidden xl:inline">Admin</span>
              {activeDisputesCount > 0 && (
                <span 
                  className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-rose-600 text-white animate-pulse shadow-xs"
                  title={`${activeDisputesCount} Kasus Sengketa Menunggu Mediasi 48 Jam`}
                >
                  🚨 {activeDisputesCount}
                </span>
              )}
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};
