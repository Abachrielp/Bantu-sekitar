import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Lock,
  Clock,
  Camera,
  AlertTriangle,
  CheckCircle2,
  Send,
  Ban,
  FileText,
  User,
  Scale,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  MapPin,
  MessageCircle,
  AlertCircle
} from 'lucide-react';
import { DisputeReport, EvidenceItem, RegisteredResident, SanctionLevel } from '../types';
import { calculateTrustScore } from '../utils/trustScore';

interface AdminDisputesTabProps {
  disputes: DisputeReport[];
  residents: RegisteredResident[];
  onResolveDispute: (
    disputeId: string,
    sanction: SanctionLevel,
    resolutionNotes: string,
    escrowDecision: 'release_to_helper' | 'refund_to_requester' | 'split_50_50' | 'none',
    sanctionReason: string
  ) => void;
  onAddEvidence: (disputeId: string, evidence: Omit<EvidenceItem, 'id' | 'uploadedAt'>) => void;
}

export const AdminDisputesTab: React.FC<AdminDisputesTabProps> = ({
  disputes,
  residents,
  onResolveDispute,
  onAddEvidence,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'open_mediation' | 'sanction_applied' | 'resolved'>('all');
  const [activeDisputeId, setActiveDisputeId] = useState<string | null>(disputes[0]?.id || null);

  // Resolution Form State for selected dispute
  const [resolutionSanction, setResolutionSanction] = useState<SanctionLevel>('warning');
  const [resolutionEscrow, setResolutionEscrow] = useState<'release_to_helper' | 'refund_to_requester' | 'split_50_50' | 'none'>('refund_to_requester');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolutionReason, setResolutionReason] = useState('');
  const [isSubmittingResolution, setIsSubmittingResolution] = useState(false);
  const [resolutionToast, setResolutionToast] = useState<string | null>(null);

  // Admin New Evidence Form State
  const [adminEvidenceUrl, setAdminEvidenceUrl] = useState('');
  const [adminEvidenceDesc, setAdminEvidenceDesc] = useState('');
  const [isSubmittingEvidence, setIsSubmittingEvidence] = useState(false);

  const activeDispute = disputes.find((d) => d.id === activeDisputeId) || disputes[0] || null;

  // Filtered list
  const filteredDisputes = disputes.filter((d) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'open_mediation') return d.status === 'open_mediation' || d.status === 'under_review';
    return d.status === filterStatus;
  });

  const openMediationCount = disputes.filter((d) => d.status === 'open_mediation' || d.status === 'under_review').length;
  const urgentCount = disputes.filter((d) => d.priority === 'urgent' && (d.status === 'open_mediation' || d.status === 'under_review')).length;

  // Timer calculation
  const getRemainingTime = (deadlineTimestamp: number) => {
    const diff = deadlineTimestamp - Date.now();
    if (diff <= 0) return { expired: true, text: 'Waktu SLA 48 Jam Telah Berakhir', hours: 0 };
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return {
      expired: false,
      text: `${hours} Jam ${minutes} Menit Tersisa`,
      hours,
    };
  };

  const handleResolve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDispute) return;
    if (!resolutionReason.trim()) {
      alert('Mohon isi alasan sanksi dan pertimbangan mediasi.');
      return;
    }

    setIsSubmittingResolution(true);
    setTimeout(() => {
      onResolveDispute(
        activeDispute.id,
        resolutionSanction,
        resolutionNotes.trim() || 'Mediasi selesai dengan keputusan resmi oleh Admin Koordinator Wilayah.',
        resolutionEscrow,
        resolutionReason.trim()
      );
      setIsSubmittingResolution(false);
      setResolutionToast(`Sanksi "${resolutionSanction.toUpperCase()}" berhasil dijatuhkan untuk kasus #${activeDispute.id}!`);
      setTimeout(() => setResolutionToast(null), 4000);
    }, 500);
  };

  const handleAddAdminEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDispute || !adminEvidenceDesc.trim()) return;

    setIsSubmittingEvidence(true);
    setTimeout(() => {
      onAddEvidence(activeDispute.id, {
        uploaderId: 'admin_sys',
        uploaderName: 'Admin Koordinator Wilayah',
        uploaderRole: 'admin',
        fileUrl: adminEvidenceUrl.trim() || undefined,
        description: adminEvidenceDesc.trim(),
      });
      setAdminEvidenceUrl('');
      setAdminEvidenceDesc('');
      setIsSubmittingEvidence(false);
    }, 400);
  };

  return (
    <div className="space-y-6 text-slate-800 text-xs">
      
      {/* 1. PRIORITY ALERT BANNER (Admin mendapat notifikasi prioritas) */}
      {urgentCount > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-red-600 via-rose-700 to-amber-700 text-white shadow-lg flex items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/20 text-white shrink-0">
              <ShieldAlert className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="font-black text-sm uppercase tracking-wider flex items-center gap-2">
                <span>🚨 NOTIFIKASI PRIORITAS ADMIN: {urgentCount} KASUS MENDESAK</span>
                <span className="px-2 py-0.5 rounded-full bg-white text-rose-900 font-extrabold text-[10px]">
                  Perlu Tindakan Cepat
                </span>
              </div>
              <p className="text-xs text-rose-100 mt-0.5">
                Laporan insiden keamanan/pelecehan/penipuan telah masuk. Chat dan GPS otomatis dibekukan. Batas SLA mediasi maksimal 48 jam.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFilterStatus('open_mediation')}
            className="px-3.5 py-2 bg-white text-rose-950 font-black rounded-xl text-xs hover:bg-rose-50 transition-colors shadow-xs cursor-pointer shrink-0"
          >
            Tinjau Kasus Aktif
          </button>
        </div>
      )}

      {/* 2. Top Stats & Overview Card */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="text-[10px] text-slate-500 font-bold uppercase">Total Kasus Masuk</div>
          <div className="text-xl font-black text-slate-900 mt-1">{disputes.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Sejak sistem mediasi aktif</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200">
          <div className="text-[10px] text-rose-700 font-bold uppercase">Mediasi Aktif (48 Jam)</div>
          <div className="text-xl font-black text-rose-900 mt-1 flex items-center gap-2">
            <span>{openMediationCount}</span>
            {openMediationCount > 0 && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-600 text-white font-extrabold">
                SLA Berjalan
              </span>
            )}
          </div>
          <div className="text-[10px] text-rose-600 mt-0.5">Chat &amp; GPS terkunci otomatis</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
          <div className="text-[10px] text-amber-700 font-bold uppercase">Sanksi Bertingkat</div>
          <div className="text-xl font-black text-amber-900 mt-1">
            {disputes.filter((d) => d.status === 'sanction_applied').length}
          </div>
          <div className="text-[10px] text-amber-600 mt-0.5">Peringatan, Restriksi &amp; Ban</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
          <div className="text-[10px] text-emerald-700 font-bold uppercase">Selesai Damai</div>
          <div className="text-xl font-black text-emerald-900 mt-1">
            {disputes.filter((d) => d.status === 'resolved').length}
          </div>
          <div className="text-[10px] text-emerald-600 mt-0.5">Mediasi disepakati 2 pihak</div>
        </div>
      </div>

      {/* 3. Filter Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 overflow-x-auto">
        {[
          { id: 'all', label: `Semua Kasus (${disputes.length})` },
          { id: 'open_mediation', label: `Mediasi Berjalan (${openMediationCount})`, badge: openMediationCount > 0 },
          { id: 'sanction_applied', label: `Sanksi Diberlakukan (${disputes.filter(d => d.status === 'sanction_applied').length})` },
          { id: 'resolved', label: `Terselesaikan (${disputes.filter(d => d.status === 'resolved').length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterStatus(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer whitespace-nowrap ${
              filterStatus === tab.id
                ? 'bg-rose-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {resolutionToast && (
        <div className="p-3 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{resolutionToast}</span>
        </div>
      )}

      {/* 4. Split Layout: Case List on Left, Deep Case Detail & Sanction Decision on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Column: Dispute Case Cards */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
          {filteredDisputes.length === 0 ? (
            <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
              <ShieldCheck className="w-8 h-8 mx-auto text-emerald-600 mb-2" />
              <div className="font-bold">Tidak ada laporan dalam status ini.</div>
              <div className="text-[11px] text-slate-400 mt-1">Lingkungan rukun dan aman!</div>
            </div>
          ) : (
            filteredDisputes.map((d) => {
              const timer = getRemainingTime(d.deadlineTimestamp);
              const isSelected = activeDispute?.id === d.id;

              return (
                <div
                  key={d.id}
                  onClick={() => setActiveDisputeId(d.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer text-left relative ${
                    isSelected
                      ? 'bg-rose-50/90 border-rose-500 ring-2 ring-rose-500/20 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[10px] font-black text-slate-500">
                      #{d.id.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                          d.priority === 'urgent'
                            ? 'bg-red-600 text-white'
                            : d.priority === 'high'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {d.priority}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          d.status === 'open_mediation'
                            ? 'bg-rose-100 text-rose-800'
                            : d.status === 'sanction_applied'
                            ? 'bg-red-900 text-white'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {d.status === 'open_mediation' ? 'Mediasi 48 Jam' : d.status === 'sanction_applied' ? 'Sanksi Ditetapkan' : 'Selesai'}
                      </span>
                    </div>
                  </div>

                  <div className="font-extrabold text-xs text-slate-900 line-clamp-1 mb-1">
                    {d.categoryLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 line-clamp-1 mb-2">
                    Tugas: "{d.taskTitle}"
                  </div>

                  {/* 48H SLA Clock Badge */}
                  {d.status === 'open_mediation' && (
                    <div className="p-1.5 rounded-lg bg-black/5 text-[10px] font-mono font-bold flex items-center justify-between text-rose-900 mb-2">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-rose-600" />
                        <span>SLA 48 Jam:</span>
                      </span>
                      <span className={timer.hours < 12 ? 'text-red-600 font-black animate-pulse' : 'text-slate-800'}>
                        {timer.text}
                      </span>
                    </div>
                  )}

                  {/* Parties Mini Info */}
                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1.5 border-t border-slate-100">
                    <div>
                      Pelapor: <strong className="text-slate-800">{d.reporterName.split(' ')[0]}</strong>
                    </div>
                    <div>
                      Terlapor: <strong className="text-rose-700">{d.reportedUserName.split(' ')[0]}</strong>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Active Case Dossier, Evidences & Tiered Sanction Decision Panel */}
        <div className="lg:col-span-7 space-y-4 bg-slate-50/70 p-4 rounded-3xl border border-slate-200 max-h-[620px] overflow-y-auto">
          {activeDispute ? (
            <>
              {/* Case Header Details */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-900 font-black text-xs">
                      #{activeDispute.id.toUpperCase()}
                    </span>
                    <span className="font-extrabold text-sm text-slate-900">
                      {activeDispute.categoryLabel}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Dilaporkan: {activeDispute.createdAt}
                  </span>
                </div>

                {/* 48H SLA Timer Box */}
                <div className="p-3 rounded-xl bg-gradient-to-r from-rose-900 to-slate-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-300" />
                    <div>
                      <div className="text-[10px] text-rose-200 font-bold uppercase">Batas Mediasi 48 Jam</div>
                      <div className="text-xs font-mono font-black text-white">
                        {getRemainingTime(activeDispute.deadlineTimestamp).text}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-[10px] text-rose-200">
                    Tenggat: {activeDispute.deadlineAt}
                  </div>
                </div>

                {/* Locked Data Proof Badges */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-amber-700" />
                    <div>
                      <strong className="block text-slate-800 text-[11px]">Chat Dikunci Permanen</strong>
                      <span className="text-[10px] text-slate-500">{activeDispute.frozenChatCount || 8} pesan diamankan</span>
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                    <div>
                      <strong className="block text-slate-800 text-[11px]">Koordinat GPS Terkunci</strong>
                      <span className="text-[10px] text-slate-500 truncate block max-w-[140px]">
                        {activeDispute.frozenLocationName || 'Radius Google Maps'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Description / Chronology */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-[10px] font-black uppercase text-slate-500 mb-1">
                    Kronologi Dilaporkan ({activeDispute.reporterName}):
                  </div>
                  <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 leading-relaxed font-medium">
                    {activeDispute.description}
                  </p>
                </div>
              </div>

              {/* Evidence Review (Kedua Belah Pihak Bisa Kirim Bukti) */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-black text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-emerald-600" />
                    <span>Lampiran Bukti dari Kedua Pihak ({activeDispute.evidences?.length || 0})</span>
                  </span>
                  <span className="text-[10px] text-emerald-700 font-bold">Kedua pihak &amp; Admin</span>
                </div>

                {(!activeDispute.evidences || activeDispute.evidences.length === 0) ? (
                  <p className="text-slate-400 text-xs italic">Belum ada bukti yang dilampirkan.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {activeDispute.evidences.map((ev) => (
                      <div
                        key={ev.id}
                        className={`p-2.5 rounded-xl border text-[11px] ${
                          ev.uploaderRole === 'reporter'
                            ? 'bg-blue-50/60 border-blue-200'
                            : ev.uploaderRole === 'reported'
                            ? 'bg-amber-50/60 border-amber-200'
                            : 'bg-emerald-50/60 border-emerald-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <strong className="text-slate-900 font-bold">
                            {ev.uploaderName} ({ev.uploaderRole === 'reporter' ? 'Pelapor' : ev.uploaderRole === 'reported' ? 'Terlapor' : 'Admin'})
                          </strong>
                          <span className="text-[10px] text-slate-400">{ev.uploadedAt}</span>
                        </div>
                        <p className="text-slate-700">{ev.description}</p>
                        {ev.fileUrl && (
                          <a
                            href={ev.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block mt-1.5 font-bold text-teal-700 hover:underline text-[10px]"
                          >
                            Lihat Foto Bukti &rarr;
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Admin Add Investigation Finding Evidence */}
                <form onSubmit={handleAddAdminEvidence} className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-[10px] font-bold text-slate-600 uppercase block">
                    Tambah Catatan / Bukti Hasil Penyelidikan Admin:
                  </span>
                  <input
                    type="text"
                    value={adminEvidenceDesc}
                    onChange={(e) => setAdminEvidenceDesc(e.target.value)}
                    placeholder="Contoh: Klarifikasi telepon dengan pengurus RT 03/RW 04 telah dilakukan..."
                    className="w-full p-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={adminEvidenceUrl}
                      onChange={(e) => setAdminEvidenceUrl(e.target.value)}
                      placeholder="URL Dokumen / Bukti Opsional"
                      className="flex-1 p-2 rounded-xl border border-slate-300 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={isSubmittingEvidence || !adminEvidenceDesc.trim()}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs cursor-pointer disabled:opacity-50"
                    >
                      Simpan Temuan
                    </button>
                  </div>
                </form>
              </div>

              {/* TIERED SANCTIONS & MEDIATION DECISION PANEL (Sanksi Bertingkat: Peringatan → Pembatasan Fitur → Suspend → Banned) */}
              <form onSubmit={handleResolve} className="p-4 rounded-2xl bg-white border-2 border-rose-400/80 shadow-md space-y-3">
                <div className="flex items-center gap-2">
                  <Scale className="w-5 h-5 text-rose-700" />
                  <div>
                    <h3 className="font-black text-sm text-slate-900">
                      Putusan Mediasi &amp; Sanksi Bertingkat Admin
                    </h3>
                    <p className="text-[10px] text-slate-500">
                      Keputusan resmi terhadap terlapor ({activeDispute.reportedUserName})
                    </p>
                  </div>
                </div>

                {/* Sanksi Bertingkat Radio Grid */}
                <div>
                  <label className="block text-[11px] font-black uppercase text-slate-700 mb-1.5">
                    1. Tingkat Sanksi yang Dijatuhkan:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      {
                        level: 'warning',
                        title: '1. Peringatan Resmi',
                        desc: 'Teguran etika warga, skor kepercayaan dipotong (-20)',
                        badge: 'Teguran',
                        bg: 'hover:bg-yellow-50',
                      },
                      {
                        level: 'feature_restricted',
                        title: '2. Pembatasan Fitur',
                        desc: 'Dibekukan hak posting & ambil task selama 14 hari',
                        badge: 'Restriksi',
                        bg: 'hover:bg-amber-50',
                      },
                      {
                        level: 'suspended_temporary',
                        title: '3. Suspend Sementara',
                        desc: 'Akun dibekukan total tidak bisa login selama 7 hari',
                        badge: 'Freeze 7 Hari',
                        bg: 'hover:bg-rose-50',
                      },
                      {
                        level: 'banned_permanent',
                        title: '4. Banned Permanen',
                        desc: 'NIK e-KTP dan nomor HP diblokir permanen seumur hidup',
                        badge: 'Blacklist NIK',
                        bg: 'hover:bg-red-50',
                      },
                    ].map((item) => (
                      <button
                        key={item.level}
                        type="button"
                        onClick={() => setResolutionSanction(item.level as SanctionLevel)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          resolutionSanction === item.level
                            ? 'bg-rose-950 text-white border-rose-900 ring-2 ring-rose-500/50 shadow-xs'
                            : `bg-slate-50 border-slate-200 text-slate-800 ${item.bg}`
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-extrabold text-xs">{item.title}</span>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-md font-black uppercase ${
                            resolutionSanction === item.level ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {item.badge}
                          </span>
                        </div>
                        <p className={`text-[10px] leading-tight ${resolutionSanction === item.level ? 'text-rose-200' : 'text-slate-500'}`}>
                          {item.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Escrow Resolution Decision */}
                <div>
                  <label className="block text-[11px] font-black uppercase text-slate-700 mb-1.5">
                    2. Keputusan Dana Escrow (Rp {(activeDispute.taskBudget || 0).toLocaleString('id-ID')}):
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'refund_to_requester', label: '100% Refund Pemohon', desc: 'Kembalikan penuh ke saldo pemohon' },
                      { id: 'release_to_helper', label: '100% Cairkan ke Mitra', desc: 'Lanjutkan pencairan ke rekening mitra' },
                      { id: 'split_50_50', label: 'Bagi Rata 50% : 50%', desc: 'Kompromi damai kedua belah pihak' },
                    ].map((es) => (
                      <button
                        key={es.id}
                        type="button"
                        onClick={() => setResolutionEscrow(es.id as any)}
                        className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                          resolutionEscrow === es.id
                            ? 'bg-emerald-900 text-white border-emerald-700 ring-2 ring-emerald-500/30'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="font-bold text-xs">{es.label}</div>
                        <div className={`text-[9px] mt-0.5 ${resolutionEscrow === es.id ? 'text-emerald-200' : 'text-slate-400'}`}>
                          {es.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reason & Mediation Notes */}
                <div>
                  <label className="block text-[11px] font-black uppercase text-slate-700 mb-1">
                    3. Alasan Sanksi &amp; Kronologi Keputusan:
                  </label>
                  <textarea
                    value={resolutionReason}
                    onChange={(e) => setResolutionReason(e.target.value)}
                    placeholder="Contoh: Terbukti melanggar kesepakatan etika dan meminta pembayaran tunai di luar sistem rekening bersama. Pelaku dikenakan pembatasan fitur dan dana dikembalikan."
                    rows={2}
                    required
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="submit"
                    disabled={isSubmittingResolution || !resolutionReason.trim()}
                    className="w-full py-2.5 bg-gradient-to-r from-rose-700 to-red-800 hover:from-rose-800 hover:to-red-900 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Ban className="w-4 h-4" />
                    <span>{isSubmittingResolution ? 'Menerapkan Putusan & Mengunci Akun...' : 'Putuskan Mediasi & Terapkan Sanksi Bertingkat'}</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="p-12 text-center text-slate-400">
              Pilih kasus di sebelah kiri untuk meninjau dan menyelesaikan mediasi.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
