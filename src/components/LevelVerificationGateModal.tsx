import React from 'react';
import {
  X,
  ShieldAlert,
  ShieldCheck,
  Lock,
  ArrowRight,
  Camera,
  CreditCard,
  Phone,
  Home,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { UserProfile } from '../types';
import { calculateTrustScore } from '../utils/trustScore';

interface LevelVerificationGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenVerification: () => void;
  actionAttempted: 'post_task' | 'accept_task';
  currentUser: UserProfile;
}

export const LevelVerificationGateModal: React.FC<LevelVerificationGateModalProps> = ({
  isOpen,
  onClose,
  onOpenVerification,
  actionAttempted,
  currentUser,
}) => {
  if (!isOpen) return null;

  const trust = calculateTrustScore(currentUser);

  const title = actionAttempted === 'post_task'
    ? 'Posting Tugas Memerlukan Verifikasi Level 2'
    : 'Menerima Tugas Memerlukan Verifikasi Level 2';

  const subtitle = actionAttempted === 'post_task'
    ? 'User baru hanya dapat melihat daftar task. Untuk menjaga ketertiban rukun tetangga dan mencegah tugas fiktif, Anda wajib menyelesaikan verifikasi Level 2 sebelum dapat memposting permintaan bantuan.'
    : 'User baru hanya dapat melihat daftar task. Demi keamanan dan keselamatan warga yang dikunjungi, seluruh mitra penolong wajib terverifikasi Level 2 sebelum dapat menerima atau mengajukan bantuan.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
      <div 
        id="level-verification-gate-modal"
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto"
      >
        {/* Header with warning badge */}
        <div className="bg-gradient-to-br from-amber-600 via-amber-700 to-slate-900 text-white p-5 sm:p-6 relative text-center">
          <button
            id="close-level-gate-modal"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shadow-inner">
            <Lock className="w-7 h-7 text-amber-300" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-[11px] font-extrabold text-amber-200 mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Status Akun Anda: Level 1 (Pengamat)</span>
          </div>

          <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
            {title}
          </h2>
          <p className="text-xs text-white/80 mt-2 max-w-md mx-auto leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Content & Requirements */}
        <div className="p-5 sm:p-6 space-y-5 text-slate-800 text-xs">
          
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-amber-200 text-amber-900 font-black flex items-center justify-center shrink-0 text-xs">
              !
            </span>
            <div className="leading-relaxed">
              <strong>Aturan Ekosistem BantuTetangga:</strong>
              <div className="text-[11px] text-amber-900/90 mt-0.5">
                Pengguna baru berstatus <strong>Level 1</strong> hanya memiliki hak untuk melihat task di peta dan direktori. Setelah diverifikasi ke <strong>Level 2</strong>, Anda bebas memposting tugas atau mengambil honor pekerjaan gotong royong.
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Syarat Verifikasi Level 2 Terverifikasi (Mudah &amp; Cepat):
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              
              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                <Camera className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">1. Wajah Liveness</div>
                  <div className="text-[11px] text-slate-500">Scan wajah anti-spoofing kamera</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                <CreditCard className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">2. Selfie e-KTP</div>
                  <div className="text-[11px] text-slate-500">Foto selfie memegang KTP jelas</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">3. Nomor WhatsApp/HP</div>
                  <div className="text-[11px] text-slate-500">Verifikasi kode OTP aktif</div>
                </div>
              </div>

              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                <Home className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900">4. Alamat &amp; Foto Rumah</div>
                  <div className="text-[11px] text-slate-500">Alamat RT/RW &amp; nomor rumah jelas</div>
                </div>
              </div>

            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <div>
                <span className="font-extrabold text-emerald-950 block">Bonus Trust Score +25 Poin!</span>
                <span className="text-[11px] text-emerald-800">Skor Anda saat ini: {trust.totalScore} poin</span>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-600 text-white shadow-2xs">
              Maks 25 Poin Identitas
            </span>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 text-slate-600 hover:text-slate-900 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Nanti Saja (Tetap Lihat-Lihat)
          </button>

          <button
            id="proceed-level-2-verification-btn"
            onClick={() => {
              onClose();
              onOpenVerification();
            }}
            className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-700/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Verifikasi Level 2 Sekarang</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
