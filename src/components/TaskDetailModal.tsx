import { FC, useState, FormEvent } from 'react';
import { 
  X, 
  MapPin, 
  Lock, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  MessageCircle, 
  AlertCircle, 
  Star, 
  Camera, 
  Send, 
  Wrench, 
  Coffee, 
  Heart, 
  UserCheck, 
  DollarSign,
  AlertTriangle,
  ShieldAlert
} from 'lucide-react';
import { DisputeReport, TaskItem, UserMode, UserProfile } from '../types';
import { checkCanAcceptTask, calculateTrustScore } from '../utils/trustScore';

interface TaskDetailModalProps {
  task: TaskItem;
  isOpen: boolean;
  onClose: () => void;
  userMode: UserMode;
  currentUser: UserProfile;
  onAssignHelper: (taskId: string, applicantHelperId: string) => void;
  onHelperApply: (taskId: string, offerPrice: number, message: string) => void;
  onCompleteByHelper: (taskId: string, proofUrl: string) => void;
  onReleaseEscrow: (taskId: string, rating: number, comment: string) => void;
  onOpenChat: (taskId: string, counterpartName: string) => void;
  onViewProfile: (userId: string) => void;
  onRequireRegistration?: (action: 'create_task' | 'open_service' | 'apply_task' | 'wallet_escrow' | 'chat') => void;
  onOpenVerification?: () => void;
  onOpenReportDispute?: (task: TaskItem, targetUser?: { id: string; name: string; avatar: string; role?: 'requester' | 'helper' }) => void;
  onOpenDisputeDetail?: (disputeId: string) => void;
  activeDispute?: DisputeReport | null;
}

export const TaskDetailModal: FC<TaskDetailModalProps> = ({
  task,
  isOpen,
  onClose,
  userMode,
  currentUser,
  onAssignHelper,
  onHelperApply,
  onCompleteByHelper,
  onReleaseEscrow,
  onOpenChat,
  onViewProfile,
  onRequireRegistration,
  onOpenVerification,
  onOpenReportDispute,
  onOpenDisputeDetail,
  activeDispute,
}) => {
  if (!isOpen) return null;

  const isOwner = task.requesterId === currentUser.id;
  const isAssignedHelper = task.helperId === currentUser.id;
  const hasApplied = task.applicants.some((a) => a.helperId === currentUser.id);

  // Trust score evaluation for helper taking tasks
  const helperEligibility = !currentUser.isGuest ? checkCanAcceptTask(currentUser, task) : null;
  const helperTrust = !currentUser.isGuest ? calculateTrustScore(currentUser) : null;

  // Helper apply form state
  const [offerPrice, setOfferPrice] = useState<number>(task.budget);
  const [applyMessage, setApplyMessage] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);

  // Proof submit form state (Helper)
  const [proofUrl, setProofUrl] = useState(
    task.proofPhotoUrl ||
      'https://images.unsplash.com/photo-1582582494705-f8ce0b0c24f0?auto=format&fit=crop&w=600&q=80'
  );

  // Escrow release & Rating form state (Requester)
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState('Pekerjaan sangat rapi, ramah, dan tepat waktu!');
  const [showReleaseConfirm, setShowReleaseConfirm] = useState(false);

  // Stepper definition
  const steps = [
    { title: 'Tugas Dibuat', subtitle: 'Mencari mitra lokal', done: true },
    {
      title: 'Escrow Rekening Admin',
      subtitle: 'Tertampung aman',
      done: task.status !== 'open',
    },
    {
      title: 'Dikerjakan',
      subtitle: 'Mitra di lokasi',
      done: task.status === 'in_progress' || task.status === 'pending_confirmation' || task.escrowStatus === 'pending_admin_release' || task.status === 'completed',
    },
    {
      title: 'Verifikasi Hasil',
      subtitle: 'Disetujui pemohon',
      done: task.status === 'pending_confirmation' || task.escrowStatus === 'pending_admin_release' || task.status === 'completed',
    },
    {
      title: 'Admin Mentransfer',
      subtitle: task.escrowStatus === 'released' ? 'Sukses cair' : 'Antrean Admin',
      done: task.escrowStatus === 'released',
    },
  ];

  const handleApplySubmit = (e: FormEvent) => {
    e.preventDefault();
    onHelperApply(task.id, offerPrice, applyMessage || 'Halo, saya tetangga sekitar dan siap membantu sekarang!');
    setShowApplyForm(false);
  };

  const handleConfirmRelease = () => {
    onReleaseEscrow(task.id, reviewRating, reviewComment);
    setShowReleaseConfirm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto">
        
        {/* Modal Top Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-200">
              {task.categoryLabel}
            </span>
            {task.isPublicPlaceRequired && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                Wajib Area Publik
              </span>
            )}
            {task.isExpertRequired && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-teal-100 text-teal-900 border border-teal-200 flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5 text-teal-700" />
                Badge Ahli Diperlukan
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {/* User can report anytime (before, during, or after task) */}
            <button
              id="report-task-dispute-btn"
              type="button"
              onClick={() => {
                if (currentUser.isGuest) {
                  onRequireRegistration?.('open_service');
                  return;
                }
                onOpenReportDispute?.(task);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
              title="Laporkan Masalah / Buka Mediasi 48 Jam (Data Chat & Lokasi Dikunci)"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
              <span className="hidden sm:inline">Laporkan / Dispute</span>
            </button>

            <button
              id="close-task-detail-modal"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          
          {/* Dispute Active Alert Banner (Chat & Location Locked, 48H SLA) */}
          {(task.isDisputed || task.status === 'in_dispute' || activeDispute) && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-900 via-red-950 to-slate-900 text-white shadow-lg border border-rose-500/40 flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white/20 text-white shrink-0">
                  <ShieldAlert className="w-6 h-6 text-amber-300" />
                </div>
                <div>
                  <div className="font-black text-sm uppercase tracking-wide flex items-center gap-2">
                    <span>🚨 KASUS SEDANG DALAM MEDIASI DISPUTE (48 JAM)</span>
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-extrabold text-[10px]">
                      Data Dikunci
                    </span>
                  </div>
                  <p className="text-xs text-rose-100 mt-0.5">
                    Chat percakapan dan koordinat GPS tugas ini telah dibekukan permanen. Admin Koordinator Wilayah sedang memproses mediasi.
                  </p>
                </div>
              </div>
              {activeDispute && (
                <button
                  type="button"
                  id="open-dispute-mediation-btn"
                  onClick={() => onOpenDisputeDetail?.(activeDispute.id)}
                  className="px-4 py-2 bg-white text-rose-950 font-black rounded-xl text-xs hover:bg-rose-50 transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
                >
                  <span>Panel Mediasi &amp; Kirim Bukti</span>
                  <span className="text-rose-700">&rarr;</span>
                </button>
              )}
            </div>
          )}

          {/* Main Title, Price & Hyper-Local Badges */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                {task.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-2">
                <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  {(task.distanceKm * 1000).toFixed(0)} meter dari lokasi Anda
                </span>
                <span>•</span>
                <span>{task.locationName}</span>
                <span>•</span>
                <span className="flex items-center gap-1 text-slate-600">
                  <Clock className="w-3 h-3" />
                  {task.scheduledTime}
                </span>
              </div>
            </div>

            {/* Price & Escrow Status Badge */}
            <div className="bg-emerald-50 border border-emerald-200/80 p-3 rounded-xl text-right sm:text-right shrink-0">
              <div className="text-xs text-emerald-800 font-medium">Nilai Tugas &amp; Escrow</div>
              <div className="text-xl font-bold text-slate-900">
                Rp {task.budget.toLocaleString('id-ID')}
                {task.pricingType === 'hourly' && (
                  <span className="text-xs font-normal text-slate-500"> / jam</span>
                )}
              </div>
              <div className="text-[11px] font-semibold text-emerald-700 flex items-center justify-end gap-1 mt-0.5">
                <Lock className="w-3 h-3 text-emerald-600" />
                {task.status === 'open'
                  ? 'Siap Diamankan di Escrow'
                  : task.status === 'completed'
                    ? 'Escrow Berhasil Dicairkan'
                    : 'Dana Ditahan di Escrow'}
              </div>
            </div>
          </div>

          {/* VISUAL ESCROW LIFECYCLE STEPPER (Core Prompt Feature) */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-emerald-600" />
                Alur Rekening Bersama (Escrow Protection)
              </span>
              <span className="text-[11px] font-normal text-slate-500">
                Aman 100% Bagi Requester &amp; Mitra
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {steps.map((step, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg border text-center transition-all ${
                    step.done
                      ? 'bg-white border-emerald-500 shadow-2xs text-emerald-950'
                      : 'bg-slate-100/70 border-slate-200 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-center mb-1">
                    {step.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-300 text-[10px] flex items-center justify-center text-slate-400 font-bold">
                        {idx + 1}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-bold leading-tight">{step.title}</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">{step.subtitle}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Description & Photo Evidence */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Rincian Pekerjaan &amp; Deskripsi Masalah
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed bg-white p-3.5 rounded-xl border border-slate-200">
                {task.description}
              </p>
            </div>

            {/* Photos: Before & After Proof */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {task.photoUrl && (
                <div>
                  <span className="text-xs font-semibold text-slate-700 mb-1 block">
                    Foto Masalah Awal (Requester):
                  </span>
                  <div className="h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative group">
                    <img
                      src={task.photoUrl}
                      alt="Masalah Awal"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-2 left-2 bg-slate-900/80 text-white text-[10px] px-2 py-0.5 rounded font-medium">
                      Foto Awal
                    </span>
                  </div>
                </div>
              )}

              {task.proofPhotoUrl && (
                <div>
                  <span className="text-xs font-semibold text-emerald-800 mb-1 block flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Bukti Hasil Pekerjaan Selesai (Mitra):
                  </span>
                  <div className="h-44 rounded-xl overflow-hidden border border-emerald-300 bg-emerald-50/50 relative group">
                    <img
                      src={task.proofPhotoUrl}
                      alt="Bukti Selesai"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-2 left-2 bg-emerald-900/90 text-white text-[10px] px-2 py-0.5 rounded font-medium">
                      Bukti Selesai Terverifikasi
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* REQUESTER IDENTITY CARD */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={task.requesterAvatar}
                alt={task.requesterName}
                className="w-11 h-11 rounded-full object-cover border border-slate-200"
                referrerPolicy="no-referrer"
              />
              <div>
                <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  {task.requesterName}
                  {task.requesterVerified && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full font-medium">
                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      e-KTP Terverifikasi
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                  <span>Pembuat Tugas</span>
                  <span>•</span>
                  <span className="text-amber-700 font-semibold">★ {task.requesterRating}</span>
                </div>
              </div>
            </div>

            {!isOwner && (
              <button
                id="chat-requester-btn"
                onClick={() => {
                  if (currentUser.isGuest) {
                    onRequireRegistration?.('chat');
                    return;
                  }
                  onOpenChat(task.id, task.requesterName);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                Chat Aman
              </button>
            )}
          </div>

          {/* ASSIGNED HELPER PROFILE CARD */}
          {task.helperId && (
            <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={task.helperAvatar}
                  alt={task.helperName}
                  className="w-11 h-11 rounded-full object-cover border border-teal-300"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    {task.helperName}
                    <span className="inline-flex items-center gap-0.5 text-[10px] text-teal-800 bg-teal-100 border border-teal-200 px-1.5 py-0.5 rounded-full font-medium">
                      <UserCheck className="w-3 h-3 text-teal-700" />
                      Mitra Bertugas
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Dana Escrow otomatis dicairkan saat tugas terverifikasi selesai
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="chat-helper-btn"
                  onClick={() => onOpenChat(task.id, task.helperName || 'Mitra Tetangga')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors shadow-2xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat Mitra
                </button>
              </div>
            </div>
          )}

          {/* APPLICANTS LIST (When in 'open' status for Requester) */}
          {isOwner && task.status === 'open' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  Daftar Tetangga yang Mengajukan Bantuan ({task.applicants.length})
                </h3>
                <span className="text-[11px] text-slate-500">Pilih mitra terpercaya &amp; kunci escrow</span>
              </div>

              {task.applicants.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                  Belum ada tawaran masuk. Tugas Anda sudah terdaftar di Radar Hiperlokal warga dalam radius 5 km.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {task.applicants.map((app) => (
                    <div
                      key={app.helperId}
                      className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-500 bg-white transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={app.helperAvatar}
                          alt={app.helperName}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-sm text-slate-900">{app.helperName}</span>
                            <span className="text-[10px] font-extrabold text-emerald-900 bg-emerald-100/90 px-1.5 py-0.5 rounded-md border border-emerald-300 flex items-center gap-0.5" title="Trust Score Pelamar">
                              <ShieldCheck className="w-3 h-3 text-emerald-600 inline" />
                              <span>Skor {app.trustScore || (app.rating >= 4.9 ? 92 : 85)}</span>
                            </span>
                            {app.verified && (
                              <span className="text-[10px] font-semibold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                                Level 2 ✓
                              </span>
                            )}
                            {app.expertBadge && (
                              <span className="text-[10px] text-teal-800 bg-teal-100 px-1.5 py-0.5 rounded border border-teal-200 font-semibold">
                                Ahli Teknis
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            ★ {app.rating} ({app.reviewCount} ulasan) • Jarak {app.distanceKm} km
                          </div>
                          <p className="text-xs text-slate-700 mt-1 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                            &ldquo;{app.message}&rdquo;
                          </p>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                        <div className="text-sm font-bold text-slate-900">
                          Rp {app.offerPrice.toLocaleString('id-ID')}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            id={`chat-applicant-${app.helperId}`}
                            onClick={() => onOpenChat(task.id, app.helperName)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                            title="Chat sebelum terima"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </button>
                          <button
                            id={`accept-helper-${app.helperId}`}
                            onClick={() => onAssignHelper(task.id, app.helperId)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-1"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            Terima &amp; Kunci Escrow
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ACTION BUTTONS & FORMS ACCORDING TO STATE */}
          
          {/* 1. HELPER: Apply to Task form */}
          {userMode === 'helper' && !isOwner && task.status === 'open' && (
            <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/70">
              {currentUser.isGuest ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-sm text-amber-950 flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                      Pendaftaran Diperlukan untuk Menawarkan Jasa
                    </h4>
                    <p className="text-xs text-amber-900 mt-0.5">
                      Anda sedang melihat sebagai Tamu. Daftarkan identitas Anda agar terverifikasi dalam jaringan radius Google Maps dan dapat mengambil tugas gotong royong ini.
                    </p>
                  </div>
                  <button
                    id="guest-apply-register-btn"
                    onClick={() => onRequireRegistration?.('apply_task')}
                    className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-bold rounded-xl shadow-md transition-all whitespace-nowrap cursor-pointer"
                  >
                    Daftar Sebagai Warga
                  </button>
                </div>
              ) : helperEligibility && !helperEligibility.allowed ? (
                // BLOCKED BY SYSTEM RULES:
                <div className="space-y-3">
                  {helperEligibility.ruleViolated === 'level_1' && (
                    <div className="p-3.5 rounded-xl border-2 border-amber-300 bg-amber-50/90 text-amber-950">
                      <div className="flex items-start gap-2.5">
                        <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="font-extrabold text-sm">
                            Akun Baru (Level 1) Hanya Bisa Melihat Task
                          </div>
                          <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                            Sesuai aturan keamanan komunitas BantuTetangga, <strong>User baru hanya bisa lihat task</strong>. Baru setelah <strong>Level 2 terverifikasi</strong> (Wajah liveness, nomor HP, foto selfie dengan e-KTP, dan foto rumah terlihat alamat RT/RW), Anda diperbolehkan mengambil tugas gotong royong ini.
                          </p>
                          <div className="mt-3 flex items-center gap-2">
                            <button
                              id="level-1-gate-verify-btn"
                              onClick={() => onOpenVerification?.()}
                              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-extrabold rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <ShieldCheck className="w-4 h-4" />
                              <span>Verifikasi Sekarang ke Level 2</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {helperEligibility.ruleViolated === 'score_below_40_home_or_elderly' && (
                    <div className="p-3.5 rounded-xl border-2 border-amber-300 bg-amber-50/90 text-amber-950">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="font-extrabold text-sm">
                            Syarat Trust Score Belum Terpenuhi (Skor Anda: {helperEligibility.trustScore}/100)
                          </div>
                          <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                            <strong>Aturan Keamanan:</strong> Trust Score &lt; 40 tidak dapat menerima task yang masuk ke dalam rumah atau menemani lansia demi kenyamanan dan perlindungan warga.
                          </p>
                          <div className="mt-2 text-[11px] text-amber-800 bg-amber-100/70 p-2 rounded-lg border border-amber-200">
                            💡 <strong>Tips Naikkan Skor:</strong> Selesaikan tugas ringan di tempat umum (kebun/gadget), lengkapi data profil, atau minta konfirmasi rekomendasi Pak RT/RW (+10 poin).
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {helperEligibility.ruleViolated === 'score_below_60_high_budget' && (
                    <div className="p-3.5 rounded-xl border-2 border-indigo-300 bg-indigo-50/90 text-indigo-950">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="font-extrabold text-sm">
                            Syarat Trust Score Belum Terpenuhi (Skor Anda: {helperEligibility.trustScore}/100)
                          </div>
                          <p className="text-xs text-indigo-900 mt-1 leading-relaxed">
                            <strong>Aturan Nilai Tugas:</strong> Trust Score &lt; 60 tidak dapat menerima task dengan imbalan di atas Rp 100.000. Honor tugas ini adalah Rp {task.budget.toLocaleString('id-ID')}.
                          </p>
                          <div className="mt-2 text-[11px] text-indigo-800 bg-indigo-100/70 p-2 rounded-lg border border-indigo-200">
                            💡 <strong>Tips Naikkan Skor:</strong> Bangun reputasi dengan menyelesaikan tugas reguler dan dapatkan ulasan bintang 5 dari requester sekitar.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : !showApplyForm ? (
                <div>
                  <div className="mb-2.5 flex items-center gap-1.5 text-xs text-emerald-900 font-bold bg-emerald-100/80 border border-emerald-300 px-3 py-1.5 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Terverifikasi Level 2 • Trust Score: {helperEligibility?.trustScore}/100 (Memenuhi Syarat Mengambil Tugas)</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-teal-950">
                        Anda berada di sekitar lokasi ini ({(task.distanceKm * 1000).toFixed(0)}m)
                      </h4>
                      <p className="text-xs text-teal-800 mt-0.5">
                        Ajukan bantuan sekarang untuk mendapatkan honor Rp {task.budget.toLocaleString('id-ID')}
                      </p>
                    </div>
                    <button
                      id="open-apply-form-btn"
                      onClick={() => setShowApplyForm(true)}
                      className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                    >
                      Ajukan Tawaran Bantuan
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApplySubmit} className="space-y-3">
                  <div className="font-bold text-sm text-teal-950 flex items-center justify-between">
                    <span>Ajukan Tawaran ke {task.requesterName}</span>
                    <button
                      type="button"
                      onClick={() => setShowApplyForm(false)}
                      className="text-xs text-slate-500 hover:underline"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Harga Tawaran Anda (Rp)
                      </label>
                      <input
                        type="number"
                        value={offerPrice}
                        onChange={(e) => setOfferPrice(Number(e.target.value))}
                        step="5000"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-bold"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Pesan untuk Pembuat Tugas (Ketersediaan, alat yang dibawa, dll.)
                    </label>
                    <textarea
                      value={applyMessage}
                      onChange={(e) => setApplyMessage(e.target.value)}
                      placeholder="Contoh: Halo Bu Dewi, saya punya tangga lipat & bor kecil. 15 menit lagi bisa sampai."
                      rows={2}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                      required
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      id="submit-helper-apply-btn"
                      className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Kirim Penawaran Bantuan
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 2. HELPER: Mark Task Done & Upload Proof */}
          {isAssignedHelper && task.status === 'in_progress' && (
            <div className="p-4 rounded-xl border border-amber-300 bg-amber-50">
              <div className="flex items-center justify-between mb-2">
                <div className="font-bold text-sm text-amber-950 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-amber-700" />
                  Kirim Bukti Pekerjaan Selesai
                </div>
                <span className="text-xs text-amber-800 font-semibold">Tugas Sedang Berjalan</span>
              </div>
              <p className="text-xs text-amber-900 leading-relaxed mb-3">
                Setelah pekerjaan/sesi selesai, kirimkan bukti foto atau konfirmasi agar requester dapat mereview dan melepaskan dana escrow sebesar <strong>Rp {task.budget.toLocaleString('id-ID')}</strong> ke dompet Anda.
              </p>
              
              <div className="flex items-center gap-3">
                <button
                  id="helper-mark-done-btn"
                  onClick={() => onCompleteByHelper(task.id, proofUrl)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Pekerjaan Selesai &amp; Minta Konfirmasi Requester
                </button>
              </div>
            </div>
          )}

          {/* 3. REQUESTER: Review Proof & Release Escrow Payment (Crucial Escrow Flow) */}
          {isOwner && (task.status === 'pending_confirmation' || task.status === 'in_progress') && (
            <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50">
              <div className="flex items-center justify-between mb-2">
                <div className="font-bold text-sm text-emerald-950 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-700" />
                  Konfirmasi Selesai &amp; Otorisasi Transfer Admin
                </div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-full">
                  Rp {task.budget.toLocaleString('id-ID')} Diamankan
                </span>
              </div>
              <p className="text-xs text-emerald-900 leading-relaxed mb-3">
                Pastikan Anda telah memeriksa hasil pekerjaan atau menyelesaikan sesi dengan baik. Begitu Anda klik konfirmasi, verifikasi Anda akan diteruskan ke Admin Koordinator untuk segera mentransfer pembayaran dari Rekening Escrow Admin ke rekening mitra <strong>{task.helperName}</strong>.
              </p>

              {!showReleaseConfirm ? (
                <button
                  id="open-release-escrow-btn"
                  onClick={() => setShowReleaseConfirm(true)}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Konfirmasi Pekerjaan Selesai &amp; Beri Ulasan
                </button>
              ) : (
                <div className="space-y-3 bg-white p-3.5 rounded-xl border border-emerald-200">
                  <div className="font-bold text-xs text-slate-800">
                    Beri Penilaian &amp; Ulasan untuk {task.helperName}:
                  </div>
                  
                  {/* Rating Stars */}
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="text-amber-400 hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= reviewRating ? 'fill-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-2">
                      {reviewRating === 5 ? 'Sempurna & Sangat Membantu' : `${reviewRating} Bintang`}
                    </span>
                  </div>

                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={2}
                    placeholder="Tulis ulasan Anda tentang kerapian, keramahan, dan ketepatan waktu mitra..."
                    className="w-full p-2.5 text-xs rounded-lg border border-slate-300"
                  />

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowReleaseConfirm(false)}
                      className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                    >
                      Kembali
                    </button>
                    <button
                      type="button"
                      id="confirm-release-escrow-final-btn"
                      onClick={handleConfirmRelease}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Setujui Selesai &amp; Minta Admin Transfer
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STATUS: MENUNGGU ADMIN MENERUSKAN PEMBAYARAN */}
          {task.escrowStatus === 'pending_admin_release' && (
            <div className="p-4 rounded-xl border-2 border-amber-300 bg-amber-50 space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-bold text-sm text-amber-950 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-700 animate-pulse" />
                  Menunggu Admin Meneruskan Pembayaran ke Rekening Mitra
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 font-mono">
                  Rp {task.budget.toLocaleString('id-ID')}
                </span>
              </div>
              <p className="text-xs text-amber-900 leading-relaxed">
                Pekerjaan telah selesai dan disetujui pemohon! Dana tersimpan aman di Rekening Admin dan sedang dalam antrean pencairan. Admin koordinator akan segera mentransfer dana honor langsung ke rekening mitra <strong>{task.helperName}</strong>.
              </p>
            </div>
          )}

          {/* STATUS: SUKSES DITERUSKAN OLEH ADMIN */}
          {task.escrowStatus === 'released' && (
            <div className="p-4 rounded-xl border-2 border-emerald-300 bg-emerald-50 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="font-bold text-sm text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  Pembayaran Berhasil Diteruskan oleh Rekening Admin
                </div>
                <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Ref: {task.adminPayoutRef || 'TRX-BCA-ADM-883912'}
                </span>
              </div>
              <p className="text-xs text-emerald-900 leading-relaxed">
                Dana honor sebesar <strong>Rp {task.budget.toLocaleString('id-ID')}</strong> telah sukses ditransfer oleh Admin Koordinator ke rekening mitra <strong>{task.helperName}</strong>.
                {task.adminPayoutDate && ` Tanggal pencairan: ${task.adminPayoutDate}.`}
              </p>
            </div>
          )}

          {/* COMPLETED TASK: REVIEWS SECTION (Dual Rating System) */}
          {task.status === 'completed' && (
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                Ulasan Dua Arah (Sistem Transparansi Komunitas)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {task.requesterReview && (
                  <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-800">
                        Ulasan Requester ({task.requesterReview.authorName}):
                      </span>
                      <span className="text-amber-600 font-bold">★ {task.requesterReview.rating}</span>
                    </div>
                    <p className="text-slate-600 italic">&ldquo;{task.requesterReview.comment}&rdquo;</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">{task.requesterReview.date}</span>
                  </div>
                )}

                {task.helperReview && (
                  <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-800">
                        Ulasan Mitra ({task.helperReview.authorName}):
                      </span>
                      <span className="text-amber-600 font-bold">★ {task.helperReview.rating}</span>
                    </div>
                    <p className="text-slate-600 italic">&ldquo;{task.helperReview.comment}&rdquo;</p>
                    <span className="text-[10px] text-slate-400 mt-1 block">{task.helperReview.date}</span>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Transparansi BantuTetangga • Biaya platform 10%
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-200 transition-colors"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
