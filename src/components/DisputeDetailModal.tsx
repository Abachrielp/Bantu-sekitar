import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Clock,
  Camera,
  AlertTriangle,
  User,
  CheckCircle2,
  Send,
  FileText,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Shield,
  Ban,
  Calendar,
  MessageCircle,
  MapPin,
  Sparkles
} from 'lucide-react';
import { DisputeReport, EvidenceItem, SanctionLevel, UserProfile } from '../types';

interface DisputeDetailModalProps {
  dispute: DisputeReport | null;
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onAddEvidence: (disputeId: string, evidence: Omit<EvidenceItem, 'id' | 'uploadedAt'>) => void;
  onOpenChat?: (taskId: string, counterpartName: string) => void;
  isAdmin?: boolean;
}

export const DisputeDetailModal: React.FC<DisputeDetailModalProps> = ({
  dispute,
  isOpen,
  onClose,
  currentUser,
  onAddEvidence,
  onOpenChat,
  isAdmin = false,
}) => {
  if (!isOpen || !dispute) return null;

  // Evidence submission state
  const [newEvidenceUrl, setNewEvidenceUrl] = useState('');
  const [newEvidenceDesc, setNewEvidenceDesc] = useState('');
  const [asRole, setAsRole] = useState<'reporter' | 'reported' | 'admin'>(
    currentUser.id === dispute.reporterId
      ? 'reporter'
      : currentUser.id === dispute.reportedUserId
      ? 'reported'
      : isAdmin
      ? 'admin'
      : 'reporter'
  );
  const [isSubmittingEvidence, setIsSubmittingEvidence] = useState(false);
  const [evidenceSuccessToast, setEvidenceSuccessToast] = useState(false);

  // Live Countdown Timer for 48 Hours SLA
  const [timeRemaining, setTimeRemaining] = useState<{
    hours: number;
    minutes: number;
    seconds: number;
    isExpired: boolean;
    percentage: number;
  }>({
    hours: 48,
    minutes: 0,
    seconds: 0,
    isExpired: false,
    percentage: 100,
  });

  useEffect(() => {
    const calculateRemaining = () => {
      const now = Date.now();
      const deadline = dispute.deadlineTimestamp;
      const totalSlaMs = 48 * 3600 * 1000;
      const diff = deadline - now;

      if (diff <= 0) {
        setTimeRemaining({
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true,
          percentage: 0,
        });
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        const percentage = Math.max(0, Math.min(100, Math.round((diff / totalSlaMs) * 100)));

        setTimeRemaining({
          hours,
          minutes,
          seconds,
          isExpired: false,
          percentage,
        });
      }
    };

    calculateRemaining();
    const interval = setInterval(calculateRemaining, 1000);
    return () => clearInterval(interval);
  }, [dispute.deadlineTimestamp]);

  const handleSubmitEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvidenceDesc.trim()) {
      alert('Mohon tuliskan penjelasan keterangan bukti Anda.');
      return;
    }

    setIsSubmittingEvidence(true);
    setTimeout(() => {
      onAddEvidence(dispute.id, {
        uploaderId: currentUser.id,
        uploaderName: currentUser.name,
        uploaderRole: asRole,
        fileUrl: newEvidenceUrl.trim() || undefined,
        description: newEvidenceDesc.trim(),
      });

      setNewEvidenceUrl('');
      setNewEvidenceDesc('');
      setIsSubmittingEvidence(false);
      setEvidenceSuccessToast(true);
      setTimeout(() => setEvidenceSuccessToast(false), 3000);
    }, 400);
  };

  const getSanctionBadge = (sanction?: SanctionLevel) => {
    switch (sanction) {
      case 'banned_permanent':
        return {
          label: 'Banned Permanen (NIK Terblokir)',
          bg: 'bg-red-950 text-red-200 border-red-700',
          desc: 'NIK dan nomor HP diblokir permanen seumur hidup.',
        };
      case 'suspended_temporary':
        return {
          label: 'Suspend Sementara (7 Hari)',
          bg: 'bg-rose-900 text-rose-100 border-rose-600',
          desc: 'Akun dibekukan sementara selama 7 hari.',
        };
      case 'feature_restricted':
        return {
          label: 'Pembatasan Fitur (14 Hari)',
          bg: 'bg-amber-900 text-amber-100 border-amber-600',
          desc: 'Dilarang memposting atau mengambil tugas.',
        };
      case 'warning':
        return {
          label: 'Peringatan Resmi Komunitas',
          bg: 'bg-yellow-900 text-yellow-100 border-yellow-600',
          desc: 'Teguran etika resmi & pengurangan Trust Score.',
        };
      default:
        return null;
    }
  };

  const sanctionInfo = getSanctionBadge(dispute.appliedSanction);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div
        id="dispute-detail-modal-container"
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header with 48H SLA Clock */}
        <div className="bg-gradient-to-r from-rose-900 via-red-900 to-slate-950 text-white p-5 sm:p-6 relative shrink-0">
          <button
            id="close-dispute-detail-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-black">
              <ShieldAlert className="w-4 h-4 text-amber-300" />
              <span>KASUS #{dispute.id.toUpperCase()}</span>
            </span>

            <span
              className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                dispute.priority === 'urgent'
                  ? 'bg-red-500 text-white animate-pulse'
                  : dispute.priority === 'high'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-700 text-slate-200'
              }`}
            >
              Prioritas {dispute.priority.toUpperCase()}
            </span>

            <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-white/10 text-rose-100 border border-white/20">
              Tahap: {dispute.stage === 'before_task' ? 'Sebelum Mulai' : dispute.stage === 'during_task' ? 'Sedang Berlangsung' : 'Setelah Selesai'}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            Mediasi Sengketa &amp; Penyelidikan 48 Jam
          </h2>
          <p className="text-xs sm:text-sm text-rose-100/90 mt-1 max-w-xl">
            Terkait Tugas: <strong className="text-white underline">{dispute.taskTitle}</strong>
          </p>

          {/* 48-Hour SLA Countdown Display Banner */}
          <div className="mt-4 p-3.5 rounded-2xl bg-black/40 border border-white/15 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="text-[10px] text-rose-200 uppercase font-black tracking-wider">
                  Batas Waktu Mediasi (SLA 48 Jam):
                </div>
                <div className="font-mono text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-1.5">
                  {timeRemaining.isExpired ? (
                    <span className="text-red-400 font-extrabold">Waktu SLA 48 Jam Telah Berakhir</span>
                  ) : (
                    <>
                      <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-amber-300">
                        {String(timeRemaining.hours).padStart(2, '0')} Jam
                      </span>
                      <span>:</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-amber-300">
                        {String(timeRemaining.minutes).padStart(2, '0')} Menit
                      </span>
                      <span>:</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-amber-300">
                        {String(timeRemaining.seconds).padStart(2, '0')} Detik
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="w-full sm:w-48 text-right">
              <div className="text-[10px] text-rose-200">
                Tenggat: {dispute.deadlineAt}
              </div>
              <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden mt-1">
                <div
                  className={`h-full transition-all duration-500 ${
                    timeRemaining.percentage < 25
                      ? 'bg-red-500'
                      : timeRemaining.percentage < 50
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: `${timeRemaining.percentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Locked Status Badges (Anti-Hapus Data) */}
          <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
            <div className="p-2 rounded-xl bg-white/10 border border-white/15 flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-300 shrink-0" />
              <div className="text-[11px] leading-tight">
                <strong className="text-amber-200 block">Chat Terkunci</strong>
                <span className="text-rose-100">{dispute.frozenChatCount || 8} pesan diamankan (anti-hapus)</span>
              </div>
            </div>
            <div className="p-2 rounded-xl bg-white/10 border border-white/15 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-300 shrink-0" />
              <div className="text-[11px] leading-tight">
                <strong className="text-emerald-200 block">GPS Terkunci</strong>
                <span className="text-rose-100 truncate block max-w-[170px]">
                  {dispute.frozenLocationName || 'Radius Google Maps Terpusat'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Scroll Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-slate-800 text-xs">
          
          {/* Dispute Status & Sanctions Alert */}
          {dispute.status === 'sanction_applied' && sanctionInfo && (
            <div className={`p-4 rounded-2xl border ${sanctionInfo.bg} shadow-md`}>
              <div className="flex items-start gap-3">
                <Ban className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-extrabold text-red-300">
                    Sanksi Resmi Telah Ditetapkan oleh Admin:
                  </div>
                  <div className="text-sm font-black text-white mt-0.5">
                    {sanctionInfo.label}
                  </div>
                  <p className="text-xs text-rose-100 mt-1 leading-relaxed">
                    Alasan: <strong>{dispute.sanctionReason || 'Pelanggaran ketentuan keselamatan dan etika komunitas.'}</strong>
                  </p>
                  {dispute.mediationResolution && (
                    <div className="mt-2 p-2.5 rounded-xl bg-black/30 border border-white/15 text-xs text-white">
                      <strong>Keputusan Mediasi:</strong> {dispute.mediationResolution}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Involved Parties Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Pelapor Card */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3">
              <img
                src={dispute.reporterAvatar}
                alt={dispute.reporterName}
                className="w-11 h-11 rounded-xl object-cover border border-slate-300 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[9px] font-black uppercase tracking-wider text-emerald-700 block">
                  Pihak Pelapor ({dispute.reporterRole === 'requester' ? 'Pemohon Tugas' : 'Mitra Penolong'})
                </span>
                <div className="font-extrabold text-sm text-slate-900 truncate">
                  {dispute.reporterName}
                </div>
                <span className="text-[10px] text-slate-500">
                  Melaporkan: {dispute.createdAt}
                </span>
              </div>
            </div>

            {/* Terlapor Card */}
            <div className="p-3.5 rounded-2xl bg-rose-50/80 border border-rose-200 flex items-center gap-3">
              <img
                src={dispute.reportedUserAvatar}
                alt={dispute.reportedUserName}
                className="w-11 h-11 rounded-xl object-cover border border-rose-300 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[9px] font-black uppercase tracking-wider text-rose-700 block">
                  Pihak Terlapor ({dispute.reportedUserRole === 'helper' ? 'Mitra' : 'Pemohon'})
                </span>
                <div className="font-extrabold text-sm text-slate-900 truncate">
                  {dispute.reportedUserName}
                </div>
                <span className="text-[10px] text-rose-600 font-semibold">
                  Status: Dalam Investigasi
                </span>
              </div>
            </div>
          </div>

          {/* Incident Category & Full Chronology */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-black text-xs text-slate-700 uppercase tracking-wider">
                Kategori Pelanggaran:
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-900 font-extrabold text-xs border border-rose-200">
                {dispute.categoryLabel}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-[11px] block font-semibold mb-1">
                Kronologi Kejadian Dilaporkan:
              </span>
              <p className="text-xs text-slate-900 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed whitespace-pre-wrap font-medium">
                {dispute.description}
              </p>
            </div>
          </div>

          {/* Dual Evidence Gallery (Kedua belah pihak bisa kirim bukti) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 font-black text-xs text-slate-900 uppercase tracking-wider">
                <Camera className="w-4 h-4 text-emerald-600" />
                <span>Bukti &amp; Sanggahan dari Kedua Belah Pihak ({dispute.evidences?.length || 0}):</span>
              </div>
              <span className="text-[10px] text-slate-500 font-semibold">
                Terverifikasi aman &amp; tersimpan di arsip
              </span>
            </div>

            {(!dispute.evidences || dispute.evidences.length === 0) ? (
              <div className="p-6 rounded-2xl border border-dashed border-slate-300 text-center text-slate-500">
                <Camera className="w-8 h-8 mx-auto text-slate-400 mb-1" />
                <p className="text-xs font-semibold">Belum ada lampiran bukti foto tambahan.</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Kedua pihak dapat mengunggah bukti foto atau klarifikasi teks di bawah ini.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {dispute.evidences.map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-3.5 rounded-2xl border text-xs ${
                      ev.uploaderRole === 'reporter'
                        ? 'bg-blue-50/70 border-blue-200 text-slate-900'
                        : ev.uploaderRole === 'reported'
                        ? 'bg-amber-50/70 border-amber-200 text-slate-900'
                        : 'bg-emerald-50/70 border-emerald-200 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                            ev.uploaderRole === 'reporter'
                              ? 'bg-blue-200 text-blue-900'
                              : ev.uploaderRole === 'reported'
                              ? 'bg-amber-200 text-amber-900'
                              : 'bg-emerald-200 text-emerald-900'
                          }`}
                        >
                          {ev.uploaderRole === 'reporter' ? 'Pelapor' : ev.uploaderRole === 'reported' ? 'Pihak Terlapor (Sanggahan)' : 'Admin'}
                        </span>
                        <span className="text-slate-800">{ev.uploaderName}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{ev.uploadedAt}</span>
                    </div>

                    <p className="leading-relaxed mb-2 text-slate-800">{ev.description}</p>

                    {ev.fileUrl && (
                      <div className="mt-2">
                        <a
                          href={ev.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block rounded-xl overflow-hidden border border-slate-300 hover:opacity-90 max-w-xs transition-opacity"
                        >
                          <img
                            src={ev.fileUrl}
                            alt="Bukti Sengketa"
                            className="max-h-48 object-cover rounded-xl"
                          />
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit New Evidence Form (Kedua Belah Pihak Bisa Mengirim Bukti) */}
          {dispute.status !== 'sanction_applied' && (
            <form onSubmit={handleSubmitEvidence} className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-emerald-950 flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Kirim Bukti / Sanggahan Klarifikasi Baru:</span>
                </span>
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="text-slate-500">Kirim sebagai:</span>
                  <select
                    value={asRole}
                    onChange={(e) => setAsRole(e.target.value as any)}
                    className="p-1 rounded-md bg-white border border-slate-300 font-bold text-xs"
                  >
                    <option value="reporter">Pelapor ({dispute.reporterName.split(' ')[0]})</option>
                    <option value="reported">Terlapor ({dispute.reportedUserName.split(' ')[0]})</option>
                    {isAdmin && <option value="admin">Admin Koordinator</option>}
                  </select>
                </div>
              </div>

              <div>
                <textarea
                  value={newEvidenceDesc}
                  onChange={(e) => setNewEvidenceDesc(e.target.value)}
                  placeholder="Tuliskan klarifikasi, penjelasan kronologi tandingan, atau keterangan bukti baru Anda di sini..."
                  rows={2}
                  required
                  className="w-full p-2.5 rounded-xl border border-emerald-300 bg-white text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="text"
                  value={newEvidenceUrl}
                  onChange={(e) => setNewEvidenceUrl(e.target.value)}
                  placeholder="URL Foto / Screenshot bukti (opsional)"
                  className="flex-1 w-full p-2 rounded-xl border border-emerald-300 bg-white text-xs"
                />
                <button
                  type="button"
                  onClick={() => setNewEvidenceUrl('https://images.unsplash.com/photo-1582582494705-f8ce0b0c24f0?auto=format&fit=crop&w=600&q=80')}
                  className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-[11px] font-semibold cursor-pointer shrink-0"
                >
                  Contoh Foto
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEvidence || !newEvidenceDesc.trim()}
                  className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmittingEvidence ? 'Mengunggah...' : 'Kirim Bukti'}</span>
                </button>
              </div>

              {evidenceSuccessToast && (
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-1.5 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Bukti baru Anda berhasil dikirim ke mediasi dan dilihat oleh Admin!</span>
                </div>
              )}
            </form>
          )}

          {/* Admin Mediation SLA Rules Info */}
          <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600 text-[11px] leading-relaxed">
            <div className="font-extrabold text-slate-800 flex items-center gap-1 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Ketentuan Mediasi 48 Jam &amp; Sanksi Bertingkat:</span>
            </div>
            <p>
              Admin Koordinator Wilayah bertindak sebagai mediator independen. Sanksi dijatuhkan berjenjang berdasarkan beratnya bukti:
              <strong> 1. Peringatan Resmi → 2. Pembatasan Fitur → 3. Suspend Sementara → 4. Banned Permanen NIK</strong>. Keputusan pengembalian saldo escrow bersifat mengikat demi perlindungan komunitas rukun tetangga.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 font-semibold">
            Status: <span className="font-extrabold text-slate-800">{dispute.status === 'sanction_applied' ? 'Selesai & Sanksi Ditetapkan' : 'Mediasi Aktif (48 Jam)'}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
          >
            Tutup Jendela Mediasi
          </button>
        </div>
      </div>
    </div>
  );
};
