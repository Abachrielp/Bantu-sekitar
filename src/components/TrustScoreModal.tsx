import React from 'react';
import {
  X,
  ShieldCheck,
  Award,
  Star,
  CheckCircle2,
  AlertTriangle,
  Lock,
  ArrowRight,
  TrendingUp,
  Info,
  UserCheck,
  Home,
  Phone,
  Camera,
  Heart,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { UserProfile } from '../types';
import { calculateTrustScore } from '../utils/trustScore';

interface TrustScoreModalProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenVerification?: () => void;
  isCurrentUser?: boolean;
}

export const TrustScoreModal: React.FC<TrustScoreModalProps> = ({
  user,
  isOpen,
  onClose,
  onOpenVerification,
  isCurrentUser = false,
}) => {
  if (!isOpen || !user) return null;

  const trust = calculateTrustScore(user);

  // Score color styles
  const getScoreTheme = (score: number) => {
    if (score >= 80) {
      return {
        bg: 'from-emerald-600 via-teal-700 to-slate-900',
        badgeBg: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
        textColor: 'text-emerald-700',
        ringColor: 'stroke-emerald-500',
        progressBg: 'bg-emerald-500',
      };
    }
    if (score >= 60) {
      return {
        bg: 'from-teal-600 via-cyan-800 to-slate-900',
        badgeBg: 'bg-teal-500/20 text-teal-200 border-teal-400/30',
        textColor: 'text-teal-700',
        ringColor: 'stroke-teal-500',
        progressBg: 'bg-teal-500',
      };
    }
    if (score >= 40) {
      return {
        bg: 'from-amber-600 via-amber-700 to-slate-900',
        badgeBg: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
        textColor: 'text-amber-700',
        ringColor: 'stroke-amber-500',
        progressBg: 'bg-amber-500',
      };
    }
    return {
      bg: 'from-rose-600 via-rose-700 to-slate-900',
      badgeBg: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
      textColor: 'text-rose-700',
      ringColor: 'stroke-rose-500',
      progressBg: 'bg-rose-500',
    };
  };

  const theme = getScoreTheme(trust.totalScore);
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (trust.totalScore / 100) * circumference;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
      <div 
        id="trust-score-details-modal"
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header Hero with Circular Speedometer Gauge */}
        <div className={`bg-gradient-to-br ${theme.bg} text-white p-5 sm:p-6 relative shrink-0 overflow-hidden`}>
          <button
            id="close-trust-score-modal"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-0.5 rounded-full bg-white/20 border border-white/30 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-amber-300" />
              Sistem Skor Kepercayaan (Trust Score)
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${trust.level === 2 ? 'bg-emerald-400/30 text-emerald-100 border border-emerald-300/40' : 'bg-amber-400/30 text-amber-100 border border-amber-300/40'}`}>
              Level {trust.level} {trust.level === 2 ? '• Terverifikasi' : '• Pengamat'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 mt-3">
            <div className="text-center sm:text-left flex-1">
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center justify-center sm:justify-start gap-2">
                <span>{user.name}</span>
                {trust.totalScore >= 80 && (
                  <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                )}
              </h2>
              <p className="text-xs text-white/80 mt-1 max-w-sm">
                Skor reputasi gotong royong warga berdasarkan verifikasi resmi, keberhasilan tugas, dan evaluasi tetangga sekitar.
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-black border ${theme.badgeBg}`}>
                  {trust.tierLabel}
                </span>
                <span className="text-[11px] text-white/70">
                  Skala Transparan: 0 – 100 Poin
                </span>
              </div>
            </div>

            {/* Circular Gauge */}
            <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
              <svg className="w-28 h-28 -rotate-90 transform" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  className="stroke-white/20"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  className={`${theme.ringColor} transition-all duration-1000 ease-out`}
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black tracking-tight text-white leading-none">
                  {trust.totalScore}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-white/80 font-bold mt-0.5">
                  dari 100
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 text-xs">
          
          {/* BADGES KHUSUS SECTION */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                Badge Reputasi yang Dimiliki ({trust.badges.length})
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {trust.badges.map((badge, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 bg-gradient-to-r from-amber-50 to-emerald-50 text-slate-800 border border-amber-200/80 shadow-2xs"
                >
                  <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{badge}</span>
                </span>
              ))}
            </div>
          </div>

          {/* RULES & PRIVILEGES STATUS CARD */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-600" />
              Status Izin &amp; Hak Akses Berdasarkan Aturan
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              
              {/* Rule 1: Level 2 for Posting & Accepting */}
              <div className={`p-2.5 rounded-xl border flex items-start gap-2 ${trust.rules.canPostTask ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950' : 'bg-rose-50/80 border-rose-200 text-rose-950'}`}>
                {trust.rules.canPostTask ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <Lock className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">Posting &amp; Menerima Task</div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    {trust.rules.canPostTask ? 'Terbuka (Level 2 Terverifikasi)' : 'Terkunci (Wajib Level 2)'}
                  </div>
                </div>
              </div>

              {/* Rule 2: Trust Score < 40 for inside house / elderly */}
              <div className={`p-2.5 rounded-xl border flex items-start gap-2 ${trust.rules.canEnterHouseAndElderly ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950' : 'bg-amber-50/80 border-amber-200 text-amber-950'}`}>
                {trust.rules.canEnterHouseAndElderly ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">Masuk Rumah &amp; Temani Lansia</div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    {trust.rules.canEnterHouseAndElderly ? 'Memenuhi Syarat (Skor ≥ 40)' : 'Terkunci (Perlu Skor Min. 40)'}
                  </div>
                </div>
              </div>

              {/* Rule 3: Trust Score < 60 for > 100k */}
              <div className={`p-2.5 rounded-xl border flex items-start gap-2 ${trust.rules.canAcceptHighBudget ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950' : 'bg-amber-50/80 border-amber-200 text-amber-950'}`}>
                {trust.rules.canAcceptHighBudget ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">Ambil Task &gt; Rp 100.000</div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    {trust.rules.canAcceptHighBudget ? 'Memenuhi Syarat (Skor ≥ 60)' : 'Terkunci (Perlu Skor Min. 60)'}
                  </div>
                </div>
              </div>

              {/* Rule 4: Badge Tetangga Terpercaya */}
              <div className={`p-2.5 rounded-xl border flex items-start gap-2 ${trust.totalScore >= 80 ? 'bg-amber-50/80 border-amber-300 text-amber-950' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>
                <Star className={`w-4 h-4 shrink-0 mt-0.5 ${trust.totalScore >= 80 ? 'text-amber-500 fill-amber-400' : 'text-slate-400'}`} />
                <div>
                  <div className="font-bold">Tier Tetangga Terpercaya</div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    {trust.totalScore >= 80 ? 'Aktif (Skor ≥ 80 Poin)' : `Kurang ${80 - trust.totalScore} poin lagi`}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* 6 KOMPONEN TRUST SCORE BREAKDOWN */}
          <div>
            <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                Rincian 6 Komponen Trust Score (0–100)
              </span>
              <span className="font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-full text-[11px]">
                Total: {trust.totalScore} Poin
              </span>
            </h4>

            <div className="space-y-3">
              
              {/* Komponen 1: Verifikasi Identitas (maks 25) */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs hover:border-slate-300 transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    <span>1. Verifikasi Identitas Resmi</span>
                  </div>
                  <div className="font-extrabold text-emerald-700 text-xs">
                    {trust.identityScore} / 25 Poin
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mb-2">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${(trust.identityScore / 25) * 100}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-600">
                  <span className={`flex items-center gap-1 ${trust.details.livenessScore > 0 ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    Wajah Liveness (+10)
                  </span>
                  <span className={`flex items-center gap-1 ${trust.details.ktpScore > 0 ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    e-KTP &amp; Selfie (+10)
                  </span>
                  <span className={`flex items-center gap-1 ${trust.details.phoneScore > 0 ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    No. HP Aktif (+5)
                  </span>
                </div>
              </div>

              {/* Komponen 2: Jumlah Task Selesai Sukses (maks 25) */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs hover:border-slate-300 transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    <span>2. Jumlah Task Selesai Sukses</span>
                  </div>
                  <div className="font-extrabold text-teal-700 text-xs">
                    {trust.taskScore} / 25 Poin
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mb-2">
                  <div 
                    className="bg-teal-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${(trust.taskScore / 25) * 100}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Telah menyelesaikan <strong>{trust.details.completedTasksCount} tugas</strong> sukses gotong royong (2.5 poin per tugas, maksimal 25 poin).
                </p>
              </div>

              {/* Komponen 3: Rating Rata-rata (maks 25) */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs hover:border-slate-300 transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                    <span>3. Rating Rata-rata Requester &amp; Mitra</span>
                  </div>
                  <div className="font-extrabold text-amber-700 text-xs">
                    {trust.ratingScore} / 25 Poin
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mb-2">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${(trust.ratingScore / 25) * 100}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Rating <strong>★ {user.rating || 5.0}</strong> dari <strong>{trust.details.reviewCount} ulasan</strong> komunitas.
                </p>
              </div>

              {/* Komponen 4: Lama Bergabung + Frekuensi Aktif (maks 15) */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs hover:border-slate-300 transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <Home className="w-4 h-4 text-blue-600" />
                    <span>4. Lama Bergabung &amp; Keaktifan Warga</span>
                  </div>
                  <div className="font-extrabold text-blue-700 text-xs">
                    {trust.activityScore} / 15 Poin
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mb-2">
                  <div 
                    className="bg-blue-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${(trust.activityScore / 15) * 100}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Tergabung sejak <strong>{user.memberSince || 'Pengguna Baru'}</strong> di wilayah radius Google Maps.
                </p>
              </div>

              {/* Komponen 5: Jumlah Laporan Negatif (-20/laporan) */}
              <div className={`p-3.5 rounded-xl border ${trust.negativePenalty > 0 ? 'border-rose-300 bg-rose-50/50' : 'border-slate-200 bg-white'}`}>
                <div className="flex items-center justify-between mb-1">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <AlertTriangle className={`w-4 h-4 ${trust.negativePenalty > 0 ? 'text-rose-600' : 'text-slate-400'}`} />
                    <span>5. Jumlah Laporan Negatif (Penalti)</span>
                  </div>
                  <div className={`font-extrabold text-xs ${trust.negativePenalty > 0 ? 'text-rose-600' : 'text-slate-500'}`}>
                    {trust.negativePenalty > 0 ? `-${trust.negativePenalty} Poin` : '0 Poin (Bersih)'}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  {trust.negativePenalty > 0 
                    ? `Terdapat ${trust.details.negativeReportsCount} laporan pelanggaran etika/keselamatan (-20 poin per kejadian).`
                    : 'Tidak ada laporan negatif atau komplain etika. Catatan warga bersih 100%.'}
                </p>
              </div>

              {/* Komponen 6: Konfirmasi dari Tetangga/RT (Bonus +10) */}
              <div className={`p-3.5 rounded-xl border ${trust.rtBonus > 0 ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-white'}`}>
                <div className="flex items-center justify-between mb-1">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>6. Konfirmasi Tetangga / Pak RT (Bonus)</span>
                  </div>
                  <div className="font-extrabold text-xs text-emerald-700">
                    {trust.rtBonus > 0 ? '+10 Poin Bonus' : '0 Poin'}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  {trust.rtBonus > 0 
                    ? 'Sudah mendapatkan rekomendasi langsung dari Koordinator Lingkungan / Pak RT setempat.' 
                    : 'Belum dikonfirmasi oleh Pak RT. Mintalah rekomendasi atau validasi alamat ke pengurus lingkungan.'}
                </p>
              </div>

            </div>
          </div>

          {/* Action Footer if Level 1 */}
          {trust.level === 1 && isCurrentUser && onOpenVerification && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-teal-500/10 border border-emerald-300 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                  Naikkan Akun Anda ke Level 2 Terverifikasi
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Dapatkan +25 poin identitas, buka akses penuh posting tugas dan menerima tugas gotong royong.
                </p>
              </div>
              <button
                id="trust-modal-upgrade-btn"
                onClick={() => {
                  onClose();
                  onOpenVerification();
                }}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-xs rounded-xl shadow-md transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5"
              >
                <span>Verifikasi Level 2</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            <span>Sistem Otomatis BantuTetangga P2P</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
