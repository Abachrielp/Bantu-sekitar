import React, { useState, FormEvent } from 'react';
import {
  X,
  AlertTriangle,
  ShieldAlert,
  Lock,
  Camera,
  Clock,
  Send,
  Info,
  CheckCircle2,
  FileText,
  UserX,
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { DisputeCategory, DisputeReport, DisputeStage, TaskItem, UserProfile } from '../types';

interface ReportDisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  task?: TaskItem | null;
  targetUser?: { id: string; name: string; avatar: string; role?: 'requester' | 'helper' } | null;
  onSubmitReport: (report: Partial<DisputeReport>) => void;
}

const DISPUTE_CATEGORIES: {
  id: DisputeCategory;
  label: string;
  icon: string;
  description: string;
  severity: 'urgent' | 'high' | 'medium';
}[] = [
  {
    id: 'unsafe',
    label: 'Tidak Aman / Bahaya Fisik',
    icon: '🚨',
    description: 'Tindakan membahayakan keselamatan fisik, membawa orang tak dikenal ke rumah, atau ancaman kekerasan.',
    severity: 'urgent',
  },
  {
    id: 'harassment',
    label: 'Pelecehan / Perilaku Tidak Pantas',
    icon: '⚠️',
    description: 'Komentar tidak senonoh, intimidasi verbal, pelecehan seksual, atau pelanggaran privasi hunian.',
    severity: 'urgent',
  },
  {
    id: 'fraud',
    label: 'Penipuan / Non-Escrow / Pemerasan',
    icon: '💸',
    description: 'Memaksa pembayaran tunai di luar sistem rekening escrow, meminta transfer DP pribadi, atau data fiktif.',
    severity: 'high',
  },
  {
    id: 'unprofessional',
    label: 'Tidak Profesional & Rusak Barang',
    icon: '🔨',
    description: 'Merusak perabotan rumah, hasil kerja asal-asalan, datang terlambat parah tanpa kabar, atau tidak sopan.',
    severity: 'high',
  },
  {
    id: 'breach_agreement',
    label: 'Ingkar Janji / Batal Sepihak',
    icon: '📄',
    description: 'Meninggalkan pekerjaan setengah jalan, membatalkan sepihak tanpa alasan, atau menolak kesepakatan.',
    severity: 'medium',
  },
  {
    id: 'other',
    label: 'Pelanggaran Etika Lainnya',
    icon: '⚖️',
    description: 'Ketidaksesuaian lain yang melanggar aturan kenyamanan rukun tetangga dan komunitas BantuTetangga.',
    severity: 'medium',
  },
];

export const ReportDisputeModal: React.FC<ReportDisputeModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  task,
  targetUser,
  onSubmitReport,
}) => {
  if (!isOpen) return null;

  // Determine stage automatically if task is provided, but allow user selection
  const defaultStage: DisputeStage = task
    ? task.status === 'open' || task.status === 'assigned'
      ? 'before_task'
      : task.status === 'in_progress' || task.status === 'pending_confirmation'
      ? 'during_task'
      : 'after_task'
    : 'during_task';

  const [selectedStage, setSelectedStage] = useState<DisputeStage>(defaultStage);
  const [selectedCategory, setSelectedCategory] = useState<DisputeCategory>('unprofessional');
  const [description, setDescription] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Target being reported
  const reportedName = targetUser?.name || (task?.requesterId === currentUser.id ? task?.helperName : task?.requesterName) || 'Pihak Terkait';
  const reportedAvatar = targetUser?.avatar || (task?.requesterId === currentUser.id ? task?.helperAvatar : task?.requesterAvatar) || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80';
  const reportedId = targetUser?.id || (task?.requesterId === currentUser.id ? task?.helperId : task?.requesterId) || 'user_reported';
  const reportedRole: 'requester' | 'helper' = targetUser?.role || (task?.requesterId === currentUser.id ? 'helper' : 'requester');

  const selectedCatMeta = DISPUTE_CATEGORIES.find((c) => c.id === selectedCategory) || DISPUTE_CATEGORIES[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!description.trim() || description.length < 15) {
      alert('Mohon tuliskan penjelasan kronologi minimal 15 karakter.');
      return;
    }

    setIsSubmitting(true);
    const nowTime = Date.now();
    const deadlineTime = nowTime + 48 * 3600 * 1000;

    const newReport: Partial<DisputeReport> = {
      taskId: task?.id,
      taskTitle: task?.title || 'Laporan Pengguna Langsung',
      taskBudget: task?.budget || 0,
      reporterId: currentUser.id,
      reporterName: currentUser.name,
      reporterAvatar: currentUser.avatar,
      reporterRole: task?.requesterId === currentUser.id ? 'requester' : 'helper',
      reportedUserId: reportedId,
      reportedUserName: reportedName,
      reportedUserAvatar: reportedAvatar,
      reportedUserRole: reportedRole,
      category: selectedCategory,
      categoryLabel: selectedCatMeta.label,
      stage: selectedStage,
      description: description.trim(),
      createdAt: new Date(nowTime).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
      createdAtTimestamp: nowTime,
      deadlineAt: new Date(deadlineTime).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
      deadlineTimestamp: deadlineTime,
      status: 'open_mediation',
      priority: selectedCatMeta.severity,
      isChatFrozen: true,
      isLocationFrozen: true,
      frozenChatCount: 10,
      frozenLocationName: task?.locationName || 'Radius Google Maps Terpusat',
      evidences: evidenceUrl.trim()
        ? [
            {
              id: `ev-${Date.now()}`,
              uploaderId: currentUser.id,
              uploaderName: currentUser.name,
              uploaderRole: 'reporter',
              fileUrl: evidenceUrl.trim(),
              description: 'Bukti awal yang dilampirkan pelapor saat pengajuan dispute.',
              uploadedAt: 'Baru saja',
            },
          ]
        : [],
    };

    setTimeout(() => {
      setIsSubmitting(false);
      onSubmitReport(newReport);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div 
        id="report-dispute-modal-container"
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-800 via-red-800 to-slate-900 text-white p-5 sm:p-6 relative shrink-0">
          <button
            id="close-report-modal-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold mb-2">
            <ShieldAlert className="w-4 h-4 text-amber-300" />
            <span>Protokol Keamanan &amp; Dispute Resolution</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            Laporkan Masalah &amp; Buka Mediasi 48 Jam
          </h2>
          <p className="text-xs sm:text-sm text-rose-100/90 mt-1 max-w-lg leading-relaxed">
            Laporkan insiden kapan saja (sebelum, saat berlangsung, atau setelah tugas). Begitu laporan diajukan, seluruh data chat &amp; koordinat lokasi akan langsung dibekukan sebagai bukti sah.
          </p>

          {/* Quick SLA & Freeze Pillars */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-rose-700/60 text-center text-xs">
            <div className="bg-white/10 p-2 rounded-xl backdrop-blur-xs">
              <div className="font-extrabold text-amber-300 flex items-center justify-center gap-1">
                <Lock className="w-3.5 h-3.5" />
                <span>Data Dikunci</span>
              </div>
              <div className="text-[10px] text-rose-200 mt-0.5">Chat &amp; GPS tidak bisa dihapus</div>
            </div>
            <div className="bg-white/10 p-2 rounded-xl backdrop-blur-xs">
              <div className="font-extrabold text-emerald-300 flex items-center justify-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Maks. 48 Jam</span>
              </div>
              <div className="text-[10px] text-rose-200 mt-0.5">SLA Mediasi Admin Koordinator</div>
            </div>
            <div className="bg-white/10 p-2 rounded-xl backdrop-blur-xs">
              <div className="font-extrabold text-teal-300 flex items-center justify-center gap-1">
                <Camera className="w-3.5 h-3.5" />
                <span>Kirim Bukti</span>
              </div>
              <div className="text-[10px] text-rose-200 mt-0.5">Kedua pihak berhak sanggah</div>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-slate-800 text-xs">
          
          {/* Target Profile Card */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={reportedAvatar}
                alt={reportedName}
                className="w-11 h-11 rounded-xl object-cover border border-slate-300 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                  Pihak yang Dilaporkan:
                </span>
                <span className="font-extrabold text-sm text-slate-900 block">
                  {reportedName}
                </span>
                <span className="text-[11px] text-slate-500">
                  {task ? `Terkait Tugas: "${task.title}"` : 'Laporan interaksi langsung'}
                </span>
              </div>
            </div>

            <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-extrabold text-[11px] border border-rose-300 shrink-0">
              Terlapor
            </span>
          </div>

          {/* 1. Tahap Kejadian (User bisa laporkan kapan saja) */}
          <div>
            <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2">
              1. Kapan Masalah Ini Terjadi? (Tahap Interaksi):
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'before_task', label: 'Sebelum Dimulai', desc: 'Saat negosiasi / persiapan' },
                { id: 'during_task', label: 'Sedang Berlangsung', desc: 'Saat sesi pengerjaan' },
                { id: 'after_task', label: 'Setelah Selesai', desc: 'Pasca pekerjaan / selesai' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedStage(st.id as DisputeStage)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedStage === st.id
                      ? 'bg-rose-50 border-rose-500 text-rose-950 font-bold ring-2 ring-rose-500/20'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="font-extrabold text-xs">{st.label}</div>
                  <div className="text-[10px] opacity-75 mt-0.5">{st.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Kategori Laporan */}
          <div>
            <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2">
              2. Kategori Pelanggaran:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DISPUTE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                    selectedCategory === cat.id
                      ? 'bg-rose-50 border-rose-500 text-rose-950 font-bold ring-2 ring-rose-500/20'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xl shrink-0 mt-0.5">{cat.icon}</span>
                  <div>
                    <div className="font-extrabold text-xs text-slate-900">{cat.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                      {cat.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Kronologi & Penjelasan */}
          <div>
            <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-1.5">
              3. Jelaskan Kronologi Kejadian Secara Rinci:
            </label>
            <p className="text-[11px] text-slate-500 mb-2">
              Ceritakan secara objektif apa yang terjadi, waktu kejadian, dan dampak yang Anda rasakan. Penjelasan ini akan dibaca oleh Admin Koordinator dan diteruskan ke pihak terlapor dalam mediasi.
            </p>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Pada pukul 15:30 saat mengerjakan perbaikan, pihak terlapor memaksa meminta biaya tambahan di luar aplikasi sebesar Rp 50.000 dengan nada tinggi dan menolak melanjutkan pekerjaan jika tidak diberikan..."
              rows={4}
              required
              className="w-full p-3 rounded-xl border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-rose-500 text-xs leading-relaxed"
            />
          </div>

          {/* 4. Lampiran Bukti Awal (Foto / Screenshot) */}
          <div>
            <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-1.5 flex items-center justify-between">
              <span>4. Lampiran Bukti Foto / Tangkapan Layar (Opsional):</span>
              <span className="text-[10px] text-emerald-700 font-semibold">Kedua pihak bisa tambah bukti nanti</span>
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                placeholder="https://... atau URL foto bukti dinding / chat / kerusakan"
                className="flex-1 p-2.5 rounded-xl border border-slate-300 text-xs"
              />
              <button
                type="button"
                onClick={() => setEvidenceUrl('https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80')}
                className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs whitespace-nowrap cursor-pointer"
              >
                Gunakan Contoh Foto
              </button>
            </div>
            {evidenceUrl && (
              <div className="mt-2 w-24 h-24 rounded-xl border border-slate-300 overflow-hidden relative">
                <img src={evidenceUrl} alt="Preview Bukti" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setEvidenceUrl('')}
                  className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Freeze and Sanctions Notice Banner */}
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs leading-relaxed">
            <div className="font-extrabold flex items-center gap-1.5 text-amber-900 mb-1">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <span>Jaminan Proses &amp; Sanksi Bertingkat:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-[11px] text-amber-900/90">
              <li>Chat dan data lokasi GPS saat ini otomatis <strong>dikunci permanen</strong> dan tidak bisa diutak-atik.</li>
              <li>Pemberitahuan darurat prioritas otomatis dikirimkan ke <strong>Admin Koordinator Wilayah</strong>.</li>
              <li>Jika terbukti bersalah, pelaku dikenakan sanksi berjenjang: <em>Peringatan Resmi → Pembatasan Fitur → Suspend 7 Hari → Banned Permanen NIK</em>.</li>
            </ul>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto px-4 py-2.5 text-slate-600 hover:text-slate-900 font-bold text-xs rounded-xl cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              id="submit-dispute-report-btn"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-700 hover:to-red-800 text-white font-extrabold text-xs rounded-xl shadow-md shadow-rose-700/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Mengunci Data & Mengirim...' : 'Kirim Laporan & Kunci Bukti (Freeze)'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
