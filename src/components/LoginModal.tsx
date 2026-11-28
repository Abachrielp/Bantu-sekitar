import React, { useState } from 'react';
import {
  X,
  LogIn,
  Phone,
  Lock,
  UserCheck,
  UserPlus,
  AlertCircle,
  Eye,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Cloud
} from 'lucide-react';
import { RegisteredResident, UserProfile } from '../types';
import { GUEST_USER } from '../data/residentData';
import { auth } from '../firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { syncResidentToCloud } from '../services/firestoreSync';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  residents: RegisteredResident[];
  currentUser: UserProfile;
  onLoginSuccess: (resident: RegisteredResident) => void;
  onSwitchToGuest: () => void;
  onOpenRegister: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  residents,
  currentUser,
  onLoginSuccess,
  onSwitchToGuest,
  onOpenRegister,
}) => {
  if (!isOpen) return null;

  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setErrorMsg('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Cek apakah data warga sudah ada berdasarkan Google UID atau email
      const existing = residents.find(
        (r) => r.id === user.uid || (user.email && r.email === user.email)
      );

      if (existing) {
        onLoginSuccess(existing);
        onClose();
        return;
      }

      // Buat data warga baru dengan profil Google terverifikasi
      const newResident: RegisteredResident = {
        id: user.uid,
        name: user.displayName || 'Warga Terverifikasi',
        email: user.email || undefined,
        authProvider: 'google',
        avatar: user.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
        bio: 'Warga aktif terverifikasi via Google Cloud Auth. Siap bergotong royong dan bantu sekitar.',
        role: 'neighbor',
        phone: user.phoneNumber || '0812' + Math.floor(10000000 + Math.random() * 90000000),
        phoneVerified: !!user.phoneNumber,
        idVerified: true,
        expertVerified: false,
        rating: 5.0,
        reviewCount: 1,
        completedTasks: 0,
        distanceKm: 0.1,
        skills: ['Gotong Royong', 'Bantuan Cepat', 'Teman Ngobrol'],
        neighborhood: 'Radius Terpusat Google Maps (Titik GPS Aktif)',
        memberSince: 'Hari ini',
        badges: ['Google Verified', 'Warga Terverifikasi'],
        rtRw: 'Radius 0.2 km (Google Maps)',
        registeredAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
        userType: 'both',
        verificationLevel: 2,
        trustScore: 80,
        negativeReportsCount: 0,
        rtConfirmed: true,
        accountStatus: 'active',
      };

      await syncResidentToCloud(newResident);
      onLoginSuccess(newResident);
      onClose();
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      if (err?.code !== 'auth/popup-closed-by-user') {
        setErrorMsg('Gagal masuk dengan Google: ' + (err?.message || 'Terjadi kendala jaringan.'));
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handlePhoneLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanInput = phone.replace(/[^0-9]/g, '');
    const found = residents.find((r) => {
      const cleanPhone = r.phone.replace(/[^0-9]/g, '');
      return cleanPhone.endsWith(cleanInput) || cleanPhone.includes(cleanInput);
    });

    if (found) {
      onLoginSuccess(found);
      onClose();
    } else {
      setErrorMsg('Nomor telepon belum terdata dalam sistem warga. Silakan daftar terlebih dahulu atau pilih salah satu akun terdata di bawah.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div 
        id="login-modal"
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-5 sm:p-6 relative">
          <button
            id="close-login-modal-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>Portal Akses Warga Lingkungan</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <LogIn className="w-6 h-6 text-emerald-300" />
            Masuk Akun Warga Terdata
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 leading-relaxed">
            Masuk dengan nomor WhatsApp terdaftar Anda atau pilih profil warga terdata untuk pengujian gotong royong.
          </p>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Real-World Google Cloud Auth Button */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/80 via-white to-emerald-50/80 border border-slate-200/90 shadow-2xs">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                Masuk Akun Real Multi-User (Cloud Sync)
              </span>
            </div>
            
            <button
              id="google-login-btn"
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs shadow-sm hover:shadow transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              {isGoogleLoading ? (
                <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              )}
              <span>{isGoogleLoading ? 'Menghubungkan Akun Google...' : 'Lanjutkan dengan Akun Google'}</span>
            </button>
            <p className="text-[10px] text-slate-500 text-center mt-2">
              Langsung tersinkronisasi realtime ke Google Cloud Firestore di semua perangkat warga sekitar.
            </p>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full"></div>
            <span className="bg-white px-3 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Atau Gunakan Nomor HP / Demo Akun
            </span>
          </div>

          {/* Form Login dengan HP */}
          <form onSubmit={handlePhoneLogin} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                Nomor WhatsApp / HP Terdaftar
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: 081299887711 atau 8822"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                PIN 6 Digit (Default: 123456)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••••"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <button
              id="submit-login-phone-btn"
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk Akun</span>
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full"></div>
            <span className="bg-white px-3 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Atau Pilih Profil Warga Terdata
            </span>
          </div>

          {/* Daftar Cepat Akun Terdata */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-700">
              Pilih Akun Demo Warga Terdaftar (1-Klik):
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1">
              {residents.slice(0, 4).map((res) => (
                <button
                  key={res.id}
                  onClick={() => {
                    onLoginSuccess(res);
                    onClose();
                  }}
                  className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                    currentUser.id === res.id
                      ? 'border-emerald-500 bg-emerald-50/80 text-emerald-950 font-bold'
                      : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <img
                    src={res.avatar}
                    alt={res.name}
                    className="w-8 h-8 rounded-lg object-cover shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="text-xs font-bold truncate">{res.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {res.userType === 'helper' ? 'Mitra' : 'Warga'} • {res.phone}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Opsi Switch to Guest / Pengunjung Mode */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-800">
                Ingin Menguji Akses Pengunjung?
              </div>
              <div className="text-[10px] text-slate-500">
                Masuk sebagai Tamu Tanpa Daftar (akses mencari &amp; membuka jasa diblokir).
              </div>
            </div>

            <button
              id="switch-to-guest-btn"
              onClick={() => {
                onSwitchToGuest();
                onClose();
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs shrink-0 cursor-pointer transition-colors"
            >
              Mode Tamu
            </button>
          </div>

          {/* Footer Action to Register */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-600">Belum punya akun warga?</span>
            <button
              id="goto-register-btn"
              onClick={() => {
                onClose();
                onOpenRegister();
              }}
              className="font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Daftar Warga Baru Sekarang</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
