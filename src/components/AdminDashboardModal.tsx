import React, { useState } from 'react';
import {
  X,
  Shield,
  Palette,
  Users,
  Briefcase,
  UserCheck,
  DollarSign,
  RotateCcw,
  Check,
  Trash2,
  Edit2,
  Plus,
  Save,
  AlertTriangle,
  Megaphone,
  MapPin,
  Lock,
  Unlock,
  KeyRound,
  ExternalLink,
  PhoneCall,
  Search,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  Building,
  ArrowUpRight,
  ArrowDownLeft,
  CreditCard,
  Send,
  Clock,
  QrCode,
  Camera,
  Home,
  Phone,
  Smile,
  FileText,
  ShieldAlert
} from 'lucide-react';
import { AdminBankAccount, AppSettings, DisputeReport, EvidenceItem, RegisteredResident, SanctionLevel, TaskItem, UserProfile } from '../types';
import { calculateTrustScore } from '../utils/trustScore';
import { AdminDisputesTab } from './AdminDisputesTab';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  residents: RegisteredResident[];
  onUpdateResidents: (residents: RegisteredResident[]) => void;
  tasks: TaskItem[];
  onUpdateTasks: (tasks: TaskItem[]) => void;
  helpers: UserProfile[];
  onUpdateHelpers: (helpers: UserProfile[]) => void;
  onResetAllData: () => void;
  onImpersonateResident: (resident: RegisteredResident) => void;
  onAdminReleasePayout?: (taskId: string, refNumber: string, notes?: string) => void;
  disputes?: DisputeReport[];
  onResolveDispute?: (
    disputeId: string,
    sanction: SanctionLevel,
    resolutionNotes: string,
    escrowDecision: 'release_to_helper' | 'refund_to_requester' | 'split_50_50' | 'none',
    sanctionReason: string
  ) => void;
  onAddDisputeEvidence?: (disputeId: string, evidence: Omit<EvidenceItem, 'id' | 'uploadedAt'>) => void;
}

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  residents,
  onUpdateResidents,
  tasks,
  onUpdateTasks,
  helpers,
  onUpdateHelpers,
  onResetAllData,
  onImpersonateResident,
  onAdminReleasePayout,
  disputes = [],
  onResolveDispute,
  onAddDisputeEvidence,
}) => {
  if (!isOpen) return null;

  // Active Tab: appearance | security | residents | tasks | helpers | escrow | disputes | system
  const [activeTab, setActiveTab] = useState<'appearance' | 'security' | 'residents' | 'tasks' | 'helpers' | 'escrow' | 'disputes' | 'system'>('appearance');

  // Appearance Form State
  const [formSettings, setFormSettings] = useState<AppSettings>({ ...settings });
  const [settingsSavedToast, setSettingsSavedToast] = useState(false);

  // Escrow Admin Management State
  const [adminBankForm, setAdminBankForm] = useState<AdminBankAccount>({
    bankName: settings.adminBankAccount?.bankName || 'BCA (Bank Central Asia)',
    accountNumber: settings.adminBankAccount?.accountNumber || '8830-1928-4011',
    accountHolder: settings.adminBankAccount?.accountHolder || 'Admin Koordinator Wilayah (Rekening Escrow Pusat)',
    notes: settings.adminBankAccount?.notes || 'Rekening resmi penampung dana escrow sebelum diteruskan oleh admin ke mitra',
  });
  const [payoutModalTask, setPayoutModalTask] = useState<TaskItem | null>(null);
  const [payoutRef, setPayoutRef] = useState('');
  const [payoutNotes, setPayoutNotes] = useState('');
  const [payoutSuccessToast, setPayoutSuccessToast] = useState<string | null>(null);
  const [adminBankSavedToast, setAdminBankSavedToast] = useState(false);

  // Password Management State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordChars, setShowPasswordChars] = useState(false);
  const [passwordToast, setPasswordToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Residents Management State
  const [residentSearch, setResidentSearch] = useState('');
  const [editingResident, setEditingResident] = useState<RegisteredResident | null>(null);
  const [selectedResidentDossier, setSelectedResidentDossier] = useState<RegisteredResident | null>(null);
  const [isAddingResident, setIsAddingResident] = useState(false);
  const [newResidentForm, setNewResidentForm] = useState<Partial<RegisteredResident>>({
    name: '',
    phone: '',
    nik: '',
    houseNumber: 'Titik Wilayah ',
    rtRw: settings.rtRw || 'Radius Terpusat',
    userType: 'both',
    idVerified: true,
    skills: ['Bantuan Umum'],
    bio: 'Warga baru yang siap berpartisipasi dalam radius Google Maps.',
  });

  // Tasks Management State
  const [taskSearch, setTaskSearch] = useState('');
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskForm, setNewTaskForm] = useState<Partial<TaskItem>>({
    title: '',
    description: '',
    category: 'home_repair',
    categoryLabel: 'Micro-Task Rumah',
    budget: 35000,
    pricingType: 'fixed',
    locationName: 'Pos Ronda / Jl. Melati',
    status: 'open',
    escrowStatus: 'held_in_escrow',
    escrowAmount: 35000,
    platformFee: 3500,
    distanceKm: 0.3,
  });

  // Save Settings Handler
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formSettings);
    setSettingsSavedToast(true);
    setTimeout(() => setSettingsSavedToast(false), 3000);
  };

  // Password Management Handlers
  const handleChangePassword = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPasswordToast(null);

    const trimmed = newPassword.trim();
    if (!trimmed) {
      setPasswordToast({ type: 'error', message: 'Password / PIN baru tidak boleh kosong.' });
      return;
    }
    if (trimmed.length < 4) {
      setPasswordToast({ type: 'error', message: 'Password / PIN minimal harus 4 karakter (bisa berupa angka atau huruf).' });
      return;
    }
    if (trimmed !== confirmPassword.trim()) {
      setPasswordToast({ type: 'error', message: 'Konfirmasi password tidak cocok dengan password baru. Mohon periksa kembali.' });
      return;
    }

    const updated: AppSettings = {
      ...formSettings,
      adminPin: trimmed,
    };
    setFormSettings(updated);
    onUpdateSettings(updated);
    setNewPassword('');
    setConfirmPassword('');
    setPasswordToast({
      type: 'success',
      message: 'Password baru berhasil disimpan secara aman! Password baru Anda kini dirahasiakan dan aktif untuk seluruh akses Administrator.',
    });
  };

  const handleResetPasswordToDefault = () => {
    if (window.confirm('Kembalikan password administrator ke password standar ("1234")?')) {
      const updated: AppSettings = {
        ...formSettings,
        adminPin: '1234',
      };
      setFormSettings(updated);
      onUpdateSettings(updated);
      setNewPassword('');
      setConfirmPassword('');
      setPasswordToast({
        type: 'success',
        message: 'Password administrator telah dikembalikan ke standar bawaan ("1234").',
      });
    }
  };

  // Residents Actions
  const handleToggleResidentVerification = (residentId: string) => {
    const updated = residents.map((r) =>
      r.id === residentId ? { ...r, idVerified: !r.idVerified, verificationLevel: !r.idVerified ? (2 as const) : (1 as const) } : r
    );
    onUpdateResidents(updated);
  };

  const handleToggleRtBonus = (residentId: string) => {
    const updated = residents.map((r) =>
      r.id === residentId ? { ...r, rtConfirmed: !r.rtConfirmed } : r
    );
    onUpdateResidents(updated);
  };

  const handleReportNegativeIncident = (residentId: string) => {
    const updated = residents.map((r) =>
      r.id === residentId ? { ...r, negativeReportsCount: (r.negativeReportsCount || 0) + 1 } : r
    );
    onUpdateResidents(updated);
  };

  const handleClearNegativeIncidents = (residentId: string) => {
    const updated = residents.map((r) =>
      r.id === residentId ? { ...r, negativeReportsCount: 0 } : r
    );
    onUpdateResidents(updated);
  };

  const handleApproveResidentDossier = (residentId: string) => {
    const updated = residents.map((r) => {
      if (r.id === residentId) {
        const badges = new Set(r.badges || []);
        badges.add('e-KTP Terverifikasi');
        badges.add('Identitas Sah RT/RW');
        badges.add('Liveness Wajah Valid');
        badges.add('Rumah & RT/RW Terdata');
        badges.add('No. HP Aktif');
        return {
          ...r,
          verificationLevel: 2 as const,
          idVerified: true,
          phoneVerified: true,
          livenessVerified: true,
          badges: Array.from(badges),
          verificationData: r.verificationData ? {
            ...r.verificationData,
            overallStatus: 'verified' as const,
            verifiedAt: new Date().toLocaleDateString('id-ID'),
          } : undefined,
        };
      }
      return r;
    });
    onUpdateResidents(updated);
    if (selectedResidentDossier && selectedResidentDossier.id === residentId) {
      setSelectedResidentDossier(updated.find(r => r.id === residentId) || null);
    }
  };

  const handleRejectResidentDossier = (residentId: string) => {
    const updated = residents.map((r) => {
      if (r.id === residentId) {
        return {
          ...r,
          idVerified: false,
          livenessVerified: false,
          verificationData: r.verificationData ? {
            ...r.verificationData,
            overallStatus: 'rejected' as const,
          } : undefined,
        };
      }
      return r;
    });
    onUpdateResidents(updated);
    if (selectedResidentDossier && selectedResidentDossier.id === residentId) {
      setSelectedResidentDossier(updated.find(r => r.id === residentId) || null);
    }
  };

  const handleDeleteResident = (residentId: string, residentName: string) => {
    if (window.confirm(`Hapus data warga "${residentName}" dari sistem?`)) {
      const updated = residents.filter((r) => r.id !== residentId);
      onUpdateResidents(updated);
    }
  };

  const handleSaveEditResident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResident) return;
    const updated = residents.map((r) => (r.id === editingResident.id ? editingResident : r));
    onUpdateResidents(updated);
    setEditingResident(null);
  };

  const handleAddNewResident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResidentForm.name || !newResidentForm.phone) {
      alert('Nama dan nomor HP wajib diisi');
      return;
    }

    const created: RegisteredResident = {
      id: `user_${Date.now()}`,
      name: newResidentForm.name || 'Warga Baru',
      avatar: `https://images.unsplash.com/photo-${1534528741775 + (residents.length * 100)}?auto=format&fit=crop&w=200&q=80`,
      bio: newResidentForm.bio || 'Warga terdaftar di lingkungan.',
      role: 'neighbor',
      phone: newResidentForm.phone || '0812-0000-0000',
      phoneVerified: true,
      idVerified: Boolean(newResidentForm.idVerified),
      expertVerified: false,
      rating: 5.0,
      reviewCount: 0,
      completedTasks: 0,
      distanceKm: 0.2,
      skills: typeof newResidentForm.skills === 'string' 
        ? (newResidentForm.skills as string).split(',').map(s => s.trim()) 
        : (newResidentForm.skills || ['Bantuan Umum']),
      neighborhood: `${settings.neighborhoodName}, ${newResidentForm.rtRw || settings.rtRw}`,
      houseNumber: newResidentForm.houseNumber || 'Pusat Radar',
      memberSince: 'Hari ini',
      badges: ['Warga Resmi Terverifikasi', 'e-KTP Terverifikasi'],
      rtRw: newResidentForm.rtRw || settings.rtRw,
      registeredAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      userType: newResidentForm.userType || 'both',
      nik: newResidentForm.nik || '3201xxxxxxxxxxxx',
    };

    onUpdateResidents([created, ...residents]);
    setIsAddingResident(false);
    setNewResidentForm({
      name: '',
      phone: '',
      nik: '',
      houseNumber: 'Radius 0.5 km (Google Maps)',
      rtRw: settings.rtRw,
      userType: 'both',
      idVerified: true,
      skills: ['Bantuan Umum'],
      bio: 'Warga baru yang siap berpartisipasi.',
    });
  };

  // Tasks Actions
  const handleUpdateTaskStatus = (taskId: string, newStatus: TaskItem['status']) => {
    const updated = tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            status: newStatus,
            escrowStatus: newStatus === 'completed' ? 'released' : newStatus === 'cancelled' ? 'refunded' : t.escrowStatus,
          }
        : t
    );
    onUpdateTasks(updated);
  };

  // Escrow Admin Payout Action
  const handleSaveAdminBank = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      adminBankAccount: adminBankForm,
    });
    setAdminBankSavedToast(true);
    setTimeout(() => setAdminBankSavedToast(false), 2500);
  };

  const handleConfirmPayout = () => {
    if (!payoutModalTask) return;
    const ref = payoutRef.trim() || `TRX-BCA-ADM-${Date.now().toString().slice(-6)}`;
    const payoutTime = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    if (onAdminReleasePayout) {
      onAdminReleasePayout(payoutModalTask.id, ref, payoutNotes);
    } else {
      const updated = tasks.map((t) =>
        t.id === payoutModalTask.id
          ? {
              ...t,
              status: 'completed' as const,
              escrowStatus: 'released' as const,
              adminPayoutDate: payoutTime,
              adminPayoutRef: ref,
              adminPayoutNotes: payoutNotes || 'Honor diteruskan oleh Rekening Admin',
            }
          : t
      );
      onUpdateTasks(updated);
    }

    setPayoutSuccessToast(
      `Pembayaran sebesar Rp ${payoutModalTask.budget.toLocaleString('id-ID')} berhasil Anda teruskan ke rekening mitra ${payoutModalTask.helperName || 'Mitra'} (Ref: ${ref})!`
    );
    setPayoutModalTask(null);
    setPayoutRef('');
    setPayoutNotes('');
    setTimeout(() => setPayoutSuccessToast(null), 4000);
  };

  const handleDeleteTask = (taskId: string, title: string) => {
    if (window.confirm(`Hapus tugas "${title}"?`)) {
      const updated = tasks.filter((t) => t.id !== taskId);
      onUpdateTasks(updated);
    }
  };

  const handleSaveEditTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    const updated = tasks.map((t) => (t.id === editingTask.id ? editingTask : t));
    onUpdateTasks(updated);
    setEditingTask(null);
  };

  const handleAddNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskForm.title) {
      alert('Judul tugas wajib diisi');
      return;
    }

    const created: TaskItem = {
      id: `task_${Date.now()}`,
      title: newTaskForm.title || 'Tugas Baru Lingkungan',
      description: newTaskForm.description || 'Deskripsi tugas gotong royong.',
      category: newTaskForm.category || 'home_repair',
      categoryLabel: newTaskForm.categoryLabel || 'Bantuan Umum',
      requesterId: 'admin_central',
      requesterName: 'Admin Koordinator Wilayah',
      requesterAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
      requesterRating: 5.0,
      requesterVerified: true,
      pricingType: newTaskForm.pricingType || 'fixed',
      budget: Number(newTaskForm.budget) || 35000,
      locationName: newTaskForm.locationName || settings.neighborhoodName,
      distanceKm: Number(newTaskForm.distanceKm) || 0.3,
      mapCoords: { x: 50, y: 50 },
      createdAt: 'Baru saja',
      scheduledTime: 'Fleksibel Hari Ini',
      status: newTaskForm.status || 'open',
      escrowStatus: newTaskForm.escrowStatus || 'held_in_escrow',
      escrowAmount: Number(newTaskForm.budget) || 35000,
      platformFee: Math.round((Number(newTaskForm.budget) || 35000) * 0.1),
      isPublicPlaceRequired: false,
      isExpertRequired: false,
      applicants: [],
    };

    onUpdateTasks([created, ...tasks]);
    setIsAddingTask(false);
  };

  // Filtered residents & tasks
  const filteredResidents = residents.filter(
    (r) =>
      r.name.toLowerCase().includes(residentSearch.toLowerCase()) ||
      r.phone?.toLowerCase().includes(residentSearch.toLowerCase()) ||
      r.houseNumber?.toLowerCase().includes(residentSearch.toLowerCase())
  );

  const filteredTasks = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
      t.requesterName.toLowerCase().includes(taskSearch.toLowerCase()) ||
      t.categoryLabel.toLowerCase().includes(taskSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div 
        id="admin-dashboard-modal"
        className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-4 max-h-[92vh] flex flex-col"
      >
        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex items-center justify-between shrink-0 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-xl font-black tracking-tight">
                  Panel Administrator & Koordinator Wilayah
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider">
                  Akses Penuh
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Atur tampilan, titik pusat Google Maps, jangkauan radius, warna tema, serta kelola seluruh data warga & tugas.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Tutup Panel Admin"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 p-2 sm:p-3 bg-slate-100 border-b border-slate-200 shrink-0 overflow-x-auto text-xs font-bold text-slate-600">
          <button
            onClick={() => setActiveTab('appearance')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'appearance'
                ? 'bg-white text-indigo-900 shadow-xs border border-slate-200'
                : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <Palette className="w-4 h-4 text-indigo-600" />
            <span>Tampilan & Lingkungan</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'security'
                ? 'bg-white text-amber-900 shadow-xs border border-slate-200 ring-1 ring-amber-500/30'
                : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <KeyRound className="w-4 h-4 text-amber-600" />
            <span>Keamanan & Password</span>
          </button>

          <button
            onClick={() => setActiveTab('residents')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'residents'
                ? 'bg-white text-emerald-900 shadow-xs border border-slate-200'
                : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-600" />
            <span>Data Warga ({residents.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'tasks'
                ? 'bg-white text-amber-900 shadow-xs border border-slate-200'
                : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <Briefcase className="w-4 h-4 text-amber-600" />
            <span>Data Permintaan Tugas ({tasks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('helpers')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'helpers'
                ? 'bg-white text-teal-900 shadow-xs border border-slate-200'
                : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <UserCheck className="w-4 h-4 text-teal-600" />
            <span>Mitra Penolong ({helpers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('escrow')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'escrow'
                ? 'bg-white text-emerald-950 shadow-xs border border-slate-200 ring-1 ring-emerald-500/30'
                : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <Lock className="w-4 h-4 text-emerald-600" />
            <span>Pusat Escrow &amp; Rekening Admin</span>
            {tasks.filter(t => t.escrowStatus === 'pending_admin_release' || (t.status === 'pending_confirmation' && t.escrowStatus === 'held_in_escrow')).length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-amber-500 text-slate-950 animate-pulse">
                {tasks.filter(t => t.escrowStatus === 'pending_admin_release' || (t.status === 'pending_confirmation' && t.escrowStatus === 'held_in_escrow')).length}
              </span>
            )}
          </button>

          <button
            id="admin-tab-disputes"
            onClick={() => setActiveTab('disputes')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'disputes'
                ? 'bg-rose-950 text-white shadow-xs border border-rose-800 ring-2 ring-rose-500/50'
                : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <span>Laporan &amp; Mediasi 48 Jam</span>
            {disputes.filter(d => d.status === 'open_mediation' || d.status === 'under_review').length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-rose-600 text-white animate-pulse">
                🚨 {disputes.filter(d => d.status === 'open_mediation' || d.status === 'under_review').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('system')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'system'
                ? 'bg-white text-rose-900 shadow-xs border border-slate-200'
                : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <RotateCcw className="w-4 h-4 text-rose-600" />
            <span>Kas &amp; Reset Data</span>
          </button>
        </div>

        {/* Tab Contents - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50">
          {/* TAB 1: APPEARANCE & BRANDING */}
          {activeTab === 'appearance' && (
            <div className="max-w-3xl mx-auto space-y-6">
              {settingsSavedToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Pengaturan tampilan & lingkungan berhasil disimpan dan langsung diterapkan!</span>
                </div>
              )}

              <form onSubmit={handleSaveSettings} className="space-y-5 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900">Identitas Aplikasi & Wilayah Radius Google Maps</h3>
                  <p className="text-xs text-slate-500">Sesuaikan nama brand, titik pusat Google Maps, dan jangkauan radius wilayah Anda.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nama Aplikasi</label>
                    <input
                      type="text"
                      value={formSettings.appName}
                      onChange={(e) => setFormSettings({ ...formSettings, appName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Subjudul / Tagline Singkat</label>
                    <input
                      type="text"
                      value={formSettings.appSubtitle}
                      onChange={(e) => setFormSettings({ ...formSettings, appSubtitle: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nama Pusat Wilayah / Titik Google Maps</label>
                    <input
                      type="text"
                      value={formSettings.neighborhoodName}
                      onChange={(e) => setFormSettings({ ...formSettings, neighborhoodName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Jangkauan Radius Terpusat</label>
                    <input
                      type="text"
                      value={formSettings.rtRw}
                      onChange={(e) => setFormSettings({ ...formSettings, rtRw: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                      required
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <label className="text-xs font-bold text-slate-700">Teks Pengumuman Siaga Radius</label>
                      <p className="text-[11px] text-slate-500">Ditampilkan pada bilah paling atas untuk seluruh pengunjung</p>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-indigo-700">
                      <input
                        type="checkbox"
                        checked={formSettings.showAnnouncement}
                        onChange={(e) => setFormSettings({ ...formSettings, showAnnouncement: e.target.checked })}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Tampilkan Banner</span>
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    value={formSettings.announcementText}
                    onChange={(e) => setFormSettings({ ...formSettings, announcementText: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    placeholder="Contoh: Pos Ronda Aktif 24 Jam • Ronda Malam: Bp. Hendra & Joko..."
                  />
                </div>

                <div className="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Gaya Warna Aksen Tema</label>
                    <select
                      value={formSettings.themeColor}
                      onChange={(e) => setFormSettings({ ...formSettings, themeColor: e.target.value as any })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    >
                      <option value="emerald">Emerald (Hijau Warga Gotong Royong)</option>
                      <option value="blue">Royal Blue (Harmoni & Ketenangan)</option>
                      <option value="indigo">Indigo Modern (Elegan & Profesional)</option>
                      <option value="amber">Amber Sunset (Hangat & Komunitas)</option>
                      <option value="slate">Dark Slate (Modern Minimalis)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Radius Default Radar (km)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.5"
                      max="10"
                      value={formSettings.maxDefaultRadiusKm}
                      onChange={(e) => setFormSettings({ ...formSettings, maxDefaultRadiusKm: parseFloat(e.target.value) || 2.0 })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Darurat Pos Siaga Radius</label>
                    <input
                      type="text"
                      value={formSettings.emergencyPhone}
                      onChange={(e) => setFormSettings({ ...formSettings, emergencyPhone: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Security Status Card in Appearance Tab */}
                <div className="border-t border-slate-100 pt-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                        <KeyRound className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-xs text-slate-900">Keamanan Akses Administrator</h4>
                          {formSettings.adminPin === '1234' ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                              Password Standar (1234)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                              <Lock className="w-2.5 h-2.5" />
                              Password Kustom Aktif (Dirahasiakan)
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {formSettings.adminPin === '1234'
                            ? 'Aplikasi masih menggunakan password standar "1234". Anda disarankan menggantinya di tab Keamanan.'
                            : 'Password kustom telah aktif dan dirahasiakan sepenuhnya demi privasi & keamanan administrator.'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('security')}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Kelola Password di Tab Keamanan</span>
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Perubahan tampilan akan langsung diterapkan setelah disimpan</span>
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan & Terapkan Pengaturan</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB: SECURITY & ADMIN PASSWORD MANAGEMENT */}
          {activeTab === 'security' && (
            <div className="max-w-2xl mx-auto space-y-6">
              {passwordToast && (
                <div
                  className={`p-4 rounded-2xl text-xs font-bold flex items-start gap-2.5 animate-in fade-in ${
                    passwordToast.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border border-rose-300 text-rose-800'
                  }`}
                >
                  {passwordToast.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className="leading-relaxed">{passwordToast.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPasswordToast(null)}
                    className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Status Banner */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    formSettings.adminPin === '1234'
                      ? 'bg-amber-100 text-amber-700 border border-amber-300'
                      : 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                  }`}>
                    <KeyRound className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-slate-900">Status Password Administrator</h4>
                      {formSettings.adminPin === '1234' ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">
                          Password Standar (Bawaan)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" />
                          Password Kustom Aktif (Dirahasiakan)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span>Password aktif:</span>
                      {formSettings.adminPin === '1234' ? (
                        <span className="font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          1234 (Standar Demo Bawaan)
                        </span>
                      ) : (
                        <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-flex items-center gap-1">
                          <Lock className="w-3 h-3 text-emerald-600" />
                          <span>•••••••••••• (Rahasia Administrator)</span>
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {formSettings.adminPin !== '1234' && (
                    <button
                      type="button"
                      onClick={handleResetPasswordToDefault}
                      className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Kembalikan password ke '1234'"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                      <span>Reset ke Standar (1234)</span>
                    </button>
                  )}
                </div>
              </div>

              {formSettings.adminPin === '1234' && (
                <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl text-amber-900 text-xs flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-amber-950">Anda Masih Menggunakan Password Standar "1234"</p>
                    <p className="text-amber-800 leading-relaxed text-[11px]">
                      Demi keamanan data pengguna dan pengaturan wilayah, disarankan mengganti password standar ini dengan kombinasi PIN atau kata sandi pilihan Administrator (minimal 4 karakter).
                    </p>
                  </div>
                </div>
              )}

              {/* Form Ganti Password */}
              <form onSubmit={handleChangePassword} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-600" />
                    <span>Form Ganti Password Administrator</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Masukkan password atau PIN baru yang mudah diingat oleh Administrator.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Password / PIN Baru <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={showPasswordChars ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Ketik password atau PIN baru (min. 4 karakter)..."
                        className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                        required
                        minLength={4}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswordChars(!showPasswordChars)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPasswordChars ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Bisa berupa 4-8 digit angka (contoh: 2026, 8899) atau kata sandi huruf/angka (contoh: rt04aman).
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Konfirmasi Password / PIN Baru <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={showPasswordChars ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Ketik ulang password baru untuk konfirmasi..."
                        className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                        required
                        minLength={4}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Password langsung tersimpan dan aktif seketika.</span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {formSettings.adminPin !== '1234' && (
                      <button
                        type="button"
                        onClick={handleResetPasswordToDefault}
                        className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                      >
                        Kembalikan ke "1234"
                      </button>
                    )}
                    <button
                      type="submit"
                      className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan Password Baru</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Panduan Kerahasiaan Password */}
              <div className="bg-slate-100/80 p-4 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-2">
                <h5 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Prinsip Kerahasiaan Password Administrator</span>
                </h5>
                <ul className="list-disc list-inside space-y-1.5 text-[11px] text-slate-600">
                  <li><strong>Sepenuhnya Rahasia:</strong> Password baru yang Anda atur tidak akan pernah ditampilkan dalam bentuk teks terbuka di layar mana pun (selalu disamarkan sebagai ••••••••••••) demi menjaga kerahasiaan otoritas Administrator.</li>
                  <li><strong>Akses Eksklusif:</strong> Hanya Administrator yang memegang password baru ini yang dapat membuka Panel Administrator.</li>
                  <li><strong>Pemulihan Darurat:</strong> Jika pengurus lupa password kustom, tersedia opsi reset darurat di modal login untuk mengembalikan ke password awal standar ("1234").</li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: RESIDENTS MANAGEMENT */}
          {activeTab === 'residents' && (
            <div className="space-y-4">
              {/* Header and Add Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={residentSearch}
                    onChange={(e) => setResidentSearch(e.target.value)}
                    placeholder="Cari nama warga, nomor HP, titik lokasi..."
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 rounded-xl border border-slate-300 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <button
                  onClick={() => setIsAddingResident(true)}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Warga Baru</span>
                </button>
              </div>

              {/* Add Resident Form Modal / Accordion */}
              {isAddingResident && (
                <form onSubmit={handleAddNewResident} className="p-4 sm:p-5 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wider">Form Tambah Warga Baru</h4>
                    <button type="button" onClick={() => setIsAddingResident(false)} className="text-slate-400 hover:text-slate-700 text-xs font-bold">Batal</button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Nama Lengkap</label>
                      <input
                        type="text"
                        required
                        value={newResidentForm.name}
                        onChange={(e) => setNewResidentForm({ ...newResidentForm, name: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                        placeholder="Contoh: Pak Budi Santoso"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Nomor WhatsApp / HP</label>
                      <input
                        type="text"
                        required
                        value={newResidentForm.phone}
                        onChange={(e) => setNewResidentForm({ ...newResidentForm, phone: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                        placeholder="0812-xxxx-xxxx"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Patokan Lokasi / Radius</label>
                      <input
                        type="text"
                        value={newResidentForm.houseNumber}
                        onChange={(e) => setNewResidentForm({ ...newResidentForm, houseNumber: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Peran Warga</label>
                      <select
                        value={newResidentForm.userType}
                        onChange={(e) => setNewResidentForm({ ...newResidentForm, userType: e.target.value as any })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        <option value="both">Keduanya (Pencari & Penolong)</option>
                        <option value="helper">Mitra Penolong Saja</option>
                        <option value="requester">Pencari Bantuan Saja</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Keahlian (pisahkan koma)</label>
                      <input
                        type="text"
                        value={Array.isArray(newResidentForm.skills) ? newResidentForm.skills.join(', ') : (newResidentForm.skills || '')}
                        onChange={(e) => setNewResidentForm({ ...newResidentForm, skills: e.target.value.split(',').map(s => s.trim()) })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                        placeholder="WiFi, Pertukangan, Kopi"
                      />
                    </div>

                    <div className="flex items-end">
                      <label className="flex items-center gap-2 cursor-pointer pb-2 text-xs font-bold text-emerald-800">
                        <input
                          type="checkbox"
                          checked={newResidentForm.idVerified}
                          onChange={(e) => setNewResidentForm({ ...newResidentForm, idVerified: e.target.checked })}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>Langsung Verifikasi e-KTP</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                    >
                      Simpan Data Warga
                    </button>
                  </div>
                </form>
              )}

              {/* Edit Resident Inline Modal */}
              {editingResident && (
                <form onSubmit={handleSaveEditResident} className="p-4 sm:p-5 bg-amber-50/80 border border-amber-300 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider">
                      Edit Data Warga: {editingResident.name}
                    </h4>
                    <button type="button" onClick={() => setEditingResident(null)} className="text-slate-400 hover:text-slate-700 text-xs font-bold">Batal</button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Nama</label>
                      <input
                        type="text"
                        required
                        value={editingResident.name}
                        onChange={(e) => setEditingResident({ ...editingResident, name: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Nomor HP</label>
                      <input
                        type="text"
                        required
                        value={editingResident.phone}
                        onChange={(e) => setEditingResident({ ...editingResident, phone: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Nomor Rumah</label>
                      <input
                        type="text"
                        value={editingResident.houseNumber || ''}
                        onChange={(e) => setEditingResident({ ...editingResident, houseNumber: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Keahlian (pisahkan koma)</label>
                      <input
                        type="text"
                        value={editingResident.skills.join(', ')}
                        onChange={(e) => setEditingResident({ ...editingResident, skills: e.target.value.split(',').map(s => s.trim()) })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-4 pt-4">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800">
                        <input
                          type="checkbox"
                          checked={editingResident.idVerified}
                          onChange={(e) => setEditingResident({ ...editingResident, idVerified: e.target.checked })}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>e-KTP Terverifikasi</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                    >
                      Perbarui Data
                    </button>
                  </div>
                </form>
              )}

              {/* Residents Table / List */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-100 text-slate-800 font-extrabold text-[11px] uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="p-3">Warga</th>
                        <th className="p-3">Kontak & Rumah</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">Level & Trust Score</th>
                        <th className="p-3">Verifikasi 4 Pilar</th>
                        <th className="p-3">Keahlian</th>
                        <th className="p-3 text-right">Aksi Administrator</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredResidents.map((resident) => {
                        const rTrust = calculateTrustScore(resident);
                        return (
                        <tr key={resident.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={resident.avatar}
                                alt={resident.name}
                                className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                                referrerPolicy="no-referrer"
                              />
                              <div>
                                <div className="font-bold text-slate-900">{resident.name}</div>
                                <div className="text-[10px] text-slate-400">ID: {resident.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="font-medium text-slate-900">{resident.houseNumber || 'Titik Terdata'}</div>
                            <div className="text-[11px] text-slate-500">{resident.phone}</div>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              resident.userType === 'helper'
                                ? 'bg-teal-100 text-teal-800'
                                : resident.userType === 'requester'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {resident.userType === 'helper'
                                ? 'Penolong'
                                : resident.userType === 'requester'
                                ? 'Pencari'
                                : 'Keduanya'}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black border ${
                                  rTrust.level === 2 ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300'
                                }`}>
                                  Lvl {rTrust.level}
                                </span>
                                <span className="font-extrabold text-xs text-slate-900">
                                  {rTrust.totalScore}/100
                                </span>
                                <span className="text-[10px] text-emerald-700 font-semibold truncate max-w-[100px]">
                                  {rTrust.tierLabel}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-[10px]">
                                <button
                                  type="button"
                                  onClick={() => handleToggleRtBonus(resident.id)}
                                  className={`px-1.5 py-0.2 rounded text-[9px] font-bold border transition-colors cursor-pointer ${
                                    resident.rtConfirmed
                                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                      : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-emerald-50'
                                  }`}
                                  title="Klik untuk tambah/cabut bonus konfirmasi RT (+10 poin)"
                                >
                                  {resident.rtConfirmed ? '✓ Bonus RT (+10)' : '+ Rekom RT'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReportNegativeIncident(resident.id)}
                                  className={`px-1.5 py-0.2 rounded text-[9px] font-bold border transition-colors cursor-pointer ${
                                    (resident.negativeReportsCount || 0) > 0
                                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                                      : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-rose-50'
                                  }`}
                                  title="Catat laporan negatif (-20 poin per kejadian)"
                                >
                                  {(resident.negativeReportsCount || 0) > 0
                                    ? `-${(resident.negativeReportsCount || 0) * 20} Penalti`
                                    : '+ Laporan Negatif'}
                                </button>
                                {(resident.negativeReportsCount || 0) > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => handleClearNegativeIncidents(resident.id)}
                                    className="text-[9px] text-slate-400 hover:text-slate-700 underline"
                                    title="Bersihkan catatan pelanggaran"
                                  >
                                    Reset
                                  </button>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleToggleResidentVerification(resident.id)}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold flex items-center gap-1 cursor-pointer transition-all ${
                                    resident.idVerified
                                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                      : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                  }`}
                                  title="Klik untuk ubah status verifikasi KTP"
                                >
                                  {resident.idVerified ? (
                                    <>
                                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                      <span>e-KTP & Liveness</span>
                                    </>
                                  ) : (
                                    <>
                                      <AlertCircle className="w-3 h-3 text-amber-600" />
                                      <span>Belum Lengkap</span>
                                    </>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSelectedResidentDossier(resident)}
                                  className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 hover:bg-teal-100 text-teal-800 border border-teal-200 flex items-center gap-1 cursor-pointer transition-colors"
                                  title="Lihat berkas foto selfie KTP, liveness & foto rumah"
                                >
                                  <FileText className="w-3 h-3" />
                                  <span>Berkas Foto</span>
                                </button>
                              </div>

                              <div className="flex items-center gap-1 text-[9px] text-slate-500">
                                <span className={resident.livenessVerified ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                                  Liveness {resident.livenessVerified ? '✓' : '—'}
                                </span>
                                <span>•</span>
                                <span className={resident.phoneVerified ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                                  HP {resident.phoneVerified ? '✓' : '—'}
                                </span>
                                <span>•</span>
                                <span className={resident.housePhotoUrl ? 'text-emerald-700 font-bold' : 'text-slate-400'}>
                                  Rumah {resident.housePhotoUrl ? '✓' : '—'}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {(resident.skills || []).slice(0, 2).map((s, idx) => (
                                <span key={idx} className="px-1.5 py-0.2 rounded-md bg-slate-100 text-slate-700 text-[10px]">
                                  {s}
                                </span>
                              ))}
                              {(resident.skills || []).length > 2 && (
                                <span className="text-[10px] text-slate-400">+{resident.skills.length - 2}</span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  onImpersonateResident(resident);
                                  onClose();
                                }}
                                className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 text-[11px] font-bold transition-all cursor-pointer"
                                title="Beralih & login sebagai warga ini"
                              >
                                Beralih Akun
                              </button>
                              <button
                                onClick={() => setEditingResident(resident)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 transition-colors cursor-pointer"
                                title="Edit data warga"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteResident(resident.id, resident.name)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-800 transition-colors cursor-pointer"
                                title="Hapus warga dari sistem"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TASKS MANAGEMENT */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
                <div className="relative w-full sm:w-80">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={taskSearch}
                    onChange={(e) => setTaskSearch(e.target.value)}
                    placeholder="Cari judul tugas, pemohon, kategori..."
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 rounded-xl border border-slate-300 text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>

                <button
                  onClick={() => setIsAddingTask(true)}
                  className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Tugas dari Admin</span>
                </button>
              </div>

              {/* Add Task Form */}
              {isAddingTask && (
                <form onSubmit={handleAddNewTask} className="p-4 sm:p-5 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider">Form Buat Tugas Baru Admin</h4>
                    <button type="button" onClick={() => setIsAddingTask(false)} className="text-slate-400 hover:text-slate-700 text-xs font-bold">Batal</button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Judul Tugas</label>
                      <input
                        type="text"
                        required
                        value={newTaskForm.title}
                        onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                        placeholder="Contoh: Gotong Royong Kebersihan Area Radius 0.5 km"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Kategori</label>
                      <select
                        value={newTaskForm.category}
                        onChange={(e) => {
                          const cat = e.target.value as any;
                          const labels: Record<string, string> = {
                            home_repair: 'Micro-Task Rumah',
                            companionship: 'Teman Ngopi & Ngobrol',
                            garden_cleaning: 'Bersih Halaman',
                            heavy_lifting: 'Angkat Barang Berat',
                            gadget_help: 'Bantuan Gadget/IT',
                          };
                          setNewTaskForm({ ...newTaskForm, category: cat, categoryLabel: labels[cat] || 'Umum' });
                        }}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        <option value="home_repair">Micro-Task Rumah</option>
                        <option value="companionship">Teman Ngopi & Ngobrol</option>
                        <option value="garden_cleaning">Bersih Halaman</option>
                        <option value="heavy_lifting">Angkat Barang Berat</option>
                        <option value="gadget_help">Bantuan Gadget/IT</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700">Deskripsi Tugas</label>
                    <textarea
                      rows={2}
                      value={newTaskForm.description}
                      onChange={(e) => setNewTaskForm({ ...newTaskForm, description: e.target.value })}
                      placeholder="Jelaskan kebutuhan bantuan secara rinci..."
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Budget / Tarif (Rp)</label>
                      <input
                        type="number"
                        step="5000"
                        value={newTaskForm.budget}
                        onChange={(e) => setNewTaskForm({ ...newTaskForm, budget: parseInt(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Lokasi Pertemuan</label>
                      <input
                        type="text"
                        value={newTaskForm.locationName}
                        onChange={(e) => setNewTaskForm({ ...newTaskForm, locationName: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Status Tugas</label>
                      <select
                        value={newTaskForm.status}
                        onChange={(e) => setNewTaskForm({ ...newTaskForm, status: e.target.value as any })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        <option value="open">Terbuka (Open)</option>
                        <option value="in_progress">Sedang Dikerjakan</option>
                        <option value="completed">Selesai</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                    >
                      Publikasikan Tugas
                    </button>
                  </div>
                </form>
              )}

              {/* Edit Task Modal */}
              {editingTask && (
                <form onSubmit={handleSaveEditTask} className="p-4 sm:p-5 bg-blue-50/80 border border-blue-300 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-blue-950 uppercase tracking-wider">
                      Edit Data Tugas: {editingTask.title}
                    </h4>
                    <button type="button" onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-700 text-xs font-bold">Batal</button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Judul Tugas</label>
                      <input
                        type="text"
                        required
                        value={editingTask.title}
                        onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Budget (Rp)</label>
                      <input
                        type="number"
                        required
                        value={editingTask.budget}
                        onChange={(e) => setEditingTask({ ...editingTask, budget: parseInt(e.target.value) || 0 })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Status Tugas</label>
                      <select
                        value={editingTask.status}
                        onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value as any })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        <option value="open">Terbuka (Open)</option>
                        <option value="assigned">Pekerja Ditugaskan</option>
                        <option value="in_progress">Sedang Dikerjakan</option>
                        <option value="pending_confirmation">Menunggu Konfirmasi</option>
                        <option value="completed">Selesai (Completed)</option>
                        <option value="cancelled">Dibatalkan (Cancelled)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700">Status Escrow</label>
                      <select
                        value={editingTask.escrowStatus}
                        onChange={(e) => setEditingTask({ ...editingTask, escrowStatus: e.target.value as any })}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                      >
                        <option value="none">Belum Ditahan</option>
                        <option value="held_in_escrow">Ditahan di Rekening Bersama</option>
                        <option value="released">Dicairkan ke Penolong</option>
                        <option value="refunded">Dikembalikan ke Pemohon</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                    >
                      Perbarui Tugas
                    </button>
                  </div>
                </form>
              )}

              {/* Tasks List Table */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-100 text-slate-800 font-extrabold text-[11px] uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="p-3">Judul & Pemohon</th>
                        <th className="p-3">Kategori</th>
                        <th className="p-3">Tarif / Escrow</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Lokasi / Jarak</th>
                        <th className="p-3 text-right">Aksi Administrator</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTasks.map((task) => (
                        <tr key={task.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3">
                            <div className="font-bold text-slate-900 max-w-xs">{task.title}</div>
                            <div className="text-[11px] text-slate-500">Oleh: {task.requesterName}</div>
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px]">
                              {task.categoryLabel}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-emerald-800">Rp {task.budget.toLocaleString('id-ID')}</div>
                            <div className="text-[10px] text-slate-400">{task.escrowStatus}</div>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              task.status === 'open'
                                ? 'bg-emerald-100 text-emerald-800'
                                : task.status === 'in_progress'
                                ? 'bg-amber-100 text-amber-800'
                                : task.status === 'completed'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}>
                              {task.status}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="text-slate-700">{task.locationName}</div>
                            <div className="text-[10px] text-slate-400">{task.distanceKm} km</div>
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {task.status !== 'completed' && (
                                <button
                                  onClick={() => handleUpdateTaskStatus(task.id, 'completed')}
                                  className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-800 text-[11px] font-bold transition-all cursor-pointer"
                                  title="Paksa tandai selesai dan cairkan escrow"
                                >
                                  Selesai
                                </button>
                              )}
                              <button
                                onClick={() => setEditingTask(task)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-800 transition-colors cursor-pointer"
                                title="Edit tugas"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteTask(task.id, task.title)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-800 transition-colors cursor-pointer"
                                title="Hapus tugas"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HELPERS MANAGEMENT */}
          {activeTab === 'helpers' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Mitra Penolong Siaga Lingkungan</h3>
                  <p className="text-xs text-slate-500">Kelola tarif standar, verifikasi sertifikasi teknis, dan profil keahlian mitra.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {helpers.map((helper) => (
                  <div key={helper.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex items-start gap-3">
                    <img
                      src={helper.avatar}
                      alt={helper.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-900 text-sm truncate">{helper.name}</h4>
                        <span className="text-xs font-bold text-emerald-700">
                          {helper.hourlyRate ? `Rp ${helper.hourlyRate.toLocaleString('id-ID')}/jam` : 'Fleksibel'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{helper.bio}</p>
                      
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(helper.skills || []).map((skill, sIdx) => (
                          <span key={sIdx} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[10px] font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 mt-3 pt-2 border-t border-slate-100 text-xs text-slate-600">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={helper.expertVerified}
                            onChange={() => {
                              const updated = helpers.map(h => h.id === helper.id ? { ...h, expertVerified: !h.expertVerified } : h);
                              onUpdateHelpers(updated);
                            }}
                            className="rounded border-slate-300 text-teal-600"
                          />
                          <span className="text-[11px] font-bold text-teal-800">Verifikasi Ahli Khusus</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PUSAT ESCROW & REKENING ADMIN */}
          {activeTab === 'escrow' && (
            <div className="max-w-4xl mx-auto space-y-6">
              {adminBankSavedToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Pengaturan Rekening Penampung Admin berhasil disimpan! Rekening ini tampil pada seluruh pengguna saat escrow ditahan.</span>
                </div>
              )}

              {payoutSuccessToast && (
                <div className="p-3 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in shadow-md">
                  <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                  <span>{payoutSuccessToast}</span>
                </div>
              )}

              {/* Header Box */}
              <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white p-5 sm:p-6 rounded-2xl shadow-md border border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base sm:text-lg font-black text-white">
                          Pusat Escrow &amp; Rekening Penampung Admin
                        </h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-slate-950 uppercase tracking-wider">
                          Otoritas Admin
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                        Sistem pembayaran escrow berpusat pada rekening (admin) milik Anda. Seluruh dana tugas dari pemohon masuk dan tertampung aman di rekening Anda, dan <strong>Anda yang akan melanjutkan pembayaran ke mitra setelah pekerjaan selesai diverifikasi</strong>.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4 Stat Cards Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-800 text-slate-900">
                  <div className="p-3 rounded-xl bg-white border border-slate-200">
                    <div className="text-[10px] uppercase font-bold text-slate-500">Saldo Escrow Tertampung</div>
                    <div className="text-lg font-black text-emerald-800 mt-0.5">
                      Rp {tasks.filter(t => t.escrowStatus === 'held_in_escrow' || t.escrowStatus === 'pending_admin_release').reduce((acc, curr) => acc + curr.budget, 0).toLocaleString('id-ID')}
                    </div>
                    <div className="text-[9px] text-slate-400 mt-0.5">Di Rekening Admin Anda</div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <div className="text-[10px] uppercase font-bold text-amber-800">Menunggu Anda Transfer</div>
                    <div className="text-lg font-black text-amber-950 mt-0.5">
                      {tasks.filter(t => t.escrowStatus === 'pending_admin_release' || (t.status === 'pending_confirmation' && t.escrowStatus === 'held_in_escrow')).length} Tugas
                    </div>
                    <div className="text-[9px] text-amber-700 mt-0.5">Siap dilanjutkan ke mitra</div>
                  </div>

                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                    <div className="text-[10px] uppercase font-bold text-blue-800">Tugas Sedang Berjalan</div>
                    <div className="text-lg font-black text-blue-950 mt-0.5">
                      {tasks.filter(t => t.status === 'in_progress' && t.escrowStatus === 'held_in_escrow').length} Tugas
                    </div>
                    <div className="text-[9px] text-blue-700 mt-0.5">Dana terkunci aman</div>
                  </div>

                  <div className="p-3 rounded-xl bg-teal-50 border border-teal-200">
                    <div className="text-[10px] uppercase font-bold text-teal-800">Telah Anda Cairkan</div>
                    <div className="text-lg font-black text-teal-950 mt-0.5">
                      {tasks.filter(t => t.escrowStatus === 'released').length} Tugas
                    </div>
                    <div className="text-[9px] text-teal-700 mt-0.5">Sukses diteruskan admin</div>
                  </div>
                </div>
              </div>

              {/* SECTION: Tugas Menunggu Admin Melanjutkan Pembayaran ke Mitra */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
                      <Send className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        Antrean Tindakan: Lanjutkan Pembayaran ke Mitra
                      </h4>
                      <p className="text-xs text-slate-500">
                        Pekerjaan telah selesai &amp; disetujui pemohon. Anda sebagai pemegang rekening escrow pusat siap mentransfer ke rekening mitra.
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-200">
                    {tasks.filter(t => t.escrowStatus === 'pending_admin_release' || (t.status === 'pending_confirmation' && t.escrowStatus === 'held_in_escrow')).length} Menunggu
                  </span>
                </div>

                {tasks.filter(t => t.escrowStatus === 'pending_admin_release' || (t.status === 'pending_confirmation' && t.escrowStatus === 'held_in_escrow')).length === 0 ? (
                  <div className="p-8 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
                    <div className="font-bold text-slate-800">Semua Pembayaran Telah Selesai Diteruskan!</div>
                    <p className="text-slate-500 mt-0.5">Tidak ada tugas selesai yang tertunda. Begitu pemohon menyetujui tugas, antrean transfer ke mitra akan muncul di sini.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {tasks
                      .filter(t => t.escrowStatus === 'pending_admin_release' || (t.status === 'pending_confirmation' && t.escrowStatus === 'held_in_escrow'))
                      .map((task) => {
                        const targetBank = task.helperBankAccount?.bankName || 'BCA (Bank Central Asia)';
                        const targetAccount = task.helperBankAccount?.accountNumber || '1370-0092-1823';
                        const targetHolder = task.helperBankAccount?.accountHolder || task.helperName || 'Mitra Penolong';

                        return (
                          <div
                            key={task.id}
                            className="p-4 rounded-xl border-2 border-amber-300 bg-amber-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                          >
                            <div className="space-y-1.5 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-slate-900 text-sm">{task.title}</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900">
                                  Pekerjaan Selesai
                                </span>
                              </div>

                              <div className="text-xs text-slate-600 flex flex-wrap items-center gap-3">
                                <span>Pemohon: <strong>{task.requesterName}</strong></span>
                                <span>•</span>
                                <span>Mitra Penerima: <strong>{task.helperName || 'Mitra'}</strong></span>
                              </div>

                              {/* Bank Account Details of Helper */}
                              <div className="mt-2 p-2.5 rounded-lg bg-white border border-amber-200/90 text-xs flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Rekening Tujuan Mitra:</span>
                                  <div className="font-bold text-slate-900">
                                    {targetBank} - <span className="font-mono text-emerald-800">{targetAccount}</span>
                                  </div>
                                  <div className="text-[11px] text-slate-500">a.n. {targetHolder}</div>
                                </div>
                                <div className="text-right">
                                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Nominal yang Harus Ditransfer:</span>
                                  <div className="text-base font-black text-emerald-700 font-mono">
                                    Rp {task.budget.toLocaleString('id-ID')}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Main Action Button */}
                            <div className="shrink-0 flex items-center md:flex-col justify-end gap-2">
                              <button
                                onClick={() => {
                                  setPayoutModalTask(task);
                                  setPayoutRef(`TRX-BCA-ADM-${Date.now().toString().slice(-6)}`);
                                }}
                                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                              >
                                <ArrowUpRight className="w-4 h-4" />
                                <span>Lanjutkan Pembayaran ke Mitra</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* SECTION: Form Pengaturan Rekening Admin Milik Saya */}
              <form onSubmit={handleSaveAdminBank} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center font-bold text-xs">
                      <Building className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        Data Rekening Admin Milik Saya (Pusat Penampung Escrow)
                      </h4>
                      <p className="text-xs text-slate-500">
                        Nomor rekening bank atau e-wallet resmi milik Anda sebagai koordinator wilayah
                      </p>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Rekening Admin</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Nama Bank / Metode Penampung
                    </label>
                    <input
                      type="text"
                      required
                      value={adminBankForm.bankName}
                      onChange={(e) => setAdminBankForm({ ...adminBankForm, bankName: e.target.value })}
                      placeholder="Contoh: BCA (Bank Central Asia)"
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Nomor Rekening / Virtual Account Admin
                    </label>
                    <input
                      type="text"
                      required
                      value={adminBankForm.accountNumber}
                      onChange={(e) => setAdminBankForm({ ...adminBankForm, accountNumber: e.target.value })}
                      placeholder="Contoh: 8830-1928-4011"
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Atas Nama Pemilik Rekening Admin
                    </label>
                    <input
                      type="text"
                      required
                      value={adminBankForm.accountHolder}
                      onChange={(e) => setAdminBankForm({ ...adminBankForm, accountHolder: e.target.value })}
                      placeholder="Contoh: Admin Koordinator Wilayah"
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Catatan Instruksi untuk Warga
                  </label>
                  <input
                    type="text"
                    value={adminBankForm.notes || ''}
                    onChange={(e) => setAdminBankForm({ ...adminBankForm, notes: e.target.value })}
                    placeholder="Rekening resmi penampung dana escrow sebelum diteruskan oleh admin ke mitra"
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </form>

              {/* SECTION: Riwayat Transaksi Escrow di Rekening Admin */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      Log Rekapitulasi Escrow di Rekening Admin
                    </h4>
                    <p className="text-xs text-slate-500">
                      Seluruh alur dana masuk dari pemohon dan pencairan yang telah Anda teruskan ke mitra
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-600">
                    Total: {tasks.length} Catatan
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-700 font-extrabold uppercase text-[10px]">
                      <tr>
                        <th className="p-3">Judul Tugas</th>
                        <th className="p-3">Pemohon &amp; Mitra</th>
                        <th className="p-3 text-right">Nominal Escrow</th>
                        <th className="p-3 text-center">Status Escrow</th>
                        <th className="p-3">Pencairan Oleh Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tasks.map((task) => (
                        <tr key={task.id} className="hover:bg-slate-50">
                          <td className="p-3">
                            <div className="font-bold text-slate-900">{task.title}</div>
                            <div className="text-[10px] text-slate-400 font-mono">ID: {task.id}</div>
                          </td>
                          <td className="p-3 text-slate-600">
                            <div>Pemohon: <strong>{task.requesterName}</strong></div>
                            <div className="text-[11px] text-slate-500">Mitra: {task.helperName || 'Belum ditugaskan'}</div>
                          </td>
                          <td className="p-3 text-right font-mono font-bold text-slate-900">
                            Rp {task.budget.toLocaleString('id-ID')}
                          </td>
                          <td className="p-3 text-center">
                            {task.escrowStatus === 'released' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Sukses Diteruskan
                              </span>
                            ) : task.escrowStatus === 'pending_admin_release' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 animate-pulse">
                                Menunggu Admin
                              </span>
                            ) : task.escrowStatus === 'held_in_escrow' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900">
                                Tertahan di Admin
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                                Belum Didanai
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-slate-600">
                            {task.adminPayoutRef ? (
                              <div>
                                <div className="text-emerald-700 font-bold font-mono text-[11px]">{task.adminPayoutRef}</div>
                                <div className="text-[10px] text-slate-400">{task.adminPayoutDate || 'Tercatat'}</div>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-[11px] italic">Belum dicairkan</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* MODAL POPUP: KONFIRMASI PENERUSAN PEMBAYARAN OLEH ADMIN */}
          {payoutModalTask && (
            <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
              <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 animate-in fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                      <Send className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        Lanjutkan Pembayaran ke Rekening Mitra
                      </h3>
                      <p className="text-xs text-slate-500">
                        Otorisasi transfer dana escrow dari rekening admin Anda
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPayoutModalTask(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-slate-500">Tugas:</span>
                    <strong className="text-slate-900 text-right">{payoutModalTask.title}</strong>
                  </div>

                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-slate-500">Dari Rekening Admin Anda:</span>
                    <strong className="text-slate-900 text-right">
                      {settings.adminBankAccount?.bankName || 'BCA'} - {settings.adminBankAccount?.accountNumber || '8830-1928-4011'}
                    </strong>
                  </div>

                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-slate-500">Ke Rekening Tujuan Mitra:</span>
                    <div className="text-right">
                      <strong className="text-slate-900 block">
                        {payoutModalTask.helperBankAccount?.bankName || 'Bank Mandiri'} - {payoutModalTask.helperBankAccount?.accountNumber || '1370-0092-1823'}
                      </strong>
                      <span className="text-[11px] text-slate-500">
                        a.n. {payoutModalTask.helperBankAccount?.accountHolder || payoutModalTask.helperName || 'Mitra'}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="font-bold text-slate-700">Nominal yang Ditransfer:</span>
                    <strong className="text-lg font-black text-emerald-700 font-mono">
                      Rp {payoutModalTask.budget.toLocaleString('id-ID')}
                    </strong>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Nomor Referensi Transfer Bank (Admin)
                  </label>
                  <input
                    type="text"
                    value={payoutRef}
                    onChange={(e) => setPayoutRef(e.target.value)}
                    placeholder="Contoh: TRX-BCA-ADM-88219"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Catatan untuk Penerima (Opsional)
                  </label>
                  <input
                    type="text"
                    value={payoutNotes}
                    onChange={(e) => setPayoutNotes(e.target.value)}
                    placeholder="Contoh: Honor tugas pasang paku telah ditransfer penuh."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setPayoutModalTask(null)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmPayout}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors flex items-center gap-2 cursor-pointer active:scale-95"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Konfirmasi Transfer Terkirim &amp; Selesaikan Escrow</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: DISPUTES & 48-HOUR MEDIATION */}
          {activeTab === 'disputes' && (
            <AdminDisputesTab
              disputes={disputes}
              residents={residents}
              onResolveDispute={(disputeId, sanction, notes, escrow, reason) => {
                onResolveDispute?.(disputeId, sanction, notes, escrow, reason);
              }}
              onAddEvidence={(disputeId, evidence) => {
                onAddDisputeEvidence?.(disputeId, evidence);
              }}
            />
          )}

          {/* TAB 5: FINANCIAL & SYSTEM RESET */}
          {activeTab === 'system' && (
            <div className="max-w-3xl mx-auto space-y-6">
              {/* Financial Summary */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                  <span>Ringkasan Kas & Rekening Escrow Lingkungan</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="text-xs text-emerald-700 font-medium">Dana Tertahan Escrow</div>
                    <div className="text-lg font-black text-emerald-950 mt-1">
                      Rp {tasks.filter(t => t.escrowStatus === 'held_in_escrow').reduce((acc, curr) => acc + curr.budget, 0).toLocaleString('id-ID')}
                    </div>
                    <div className="text-[10px] text-emerald-600 mt-0.5">Aman di Rekening Bersama</div>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-xl border border-blue-200">
                    <div className="text-xs text-blue-700 font-medium">Total Tugas Selesai</div>
                    <div className="text-lg font-black text-blue-950 mt-1">
                      {tasks.filter(t => t.status === 'completed').length} Tugas
                    </div>
                    <div className="text-[10px] text-blue-600 mt-0.5">Berhasil Dibantu</div>
                  </div>

                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                    <div className="text-xs text-amber-700 font-medium">Dana Kas Gotong Royong Terpusat</div>
                    <div className="text-lg font-black text-amber-950 mt-1">
                      Rp {(tasks.filter(t => t.status === 'completed').length * 3500).toLocaleString('id-ID')}
                    </div>
                    <div className="text-[10px] text-amber-600 mt-0.5">Alokasi Kas Komunitas</div>
                  </div>
                </div>
              </div>

              {/* Danger Zone: Reset Data */}
              <div className="bg-rose-50 border border-rose-200 p-5 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-rose-800">
                  <AlertTriangle className="w-5 h-5" />
                  <h3 className="text-sm font-bold">Zona Tindakan Kritis (Reset Data)</h3>
                </div>
                <p className="text-xs text-rose-700 leading-relaxed">
                  Jika terjadi ketidaksesuaian data uji coba atau ingin mengembalikan seluruh konfigurasi, tugas, dan warga ke kondisi demo awal, Anda dapat menjalankan reset di bawah ini.
                </p>

                <div className="pt-2">
                  <button
                    onClick={() => {
                      if (window.confirm('PERINGATAN: Apakah Anda yakin ingin mereset seluruh data warga, tugas, dan pengaturan ke data awal bawaan?')) {
                        onResetAllData();
                        onClose();
                      }
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer active:scale-95"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset Seluruh Data ke Standar Demo Awal</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Mode Administrator Aktif • Perubahan tersimpan secara lokal dan langsung berdampak ke seluruh UI</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 cursor-pointer"
          >
            Selesai & Tutup
          </button>
        </div>
      </div>

      {/* DOSSIER MODAL: INSPEKSI BERKAS VERIFIKASI 4 PILAR */}
      {selectedResidentDossier && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95">
            {/* Header */}
            <div className="px-5 py-3.5 bg-gradient-to-r from-teal-800 to-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-teal-300" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Berkas Verifikasi Identitas &amp; Domisili
                  </h3>
                  <p className="text-[11px] text-teal-200">
                    Warga: {selectedResidentDossier.name} (ID: {selectedResidentDossier.id})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedResidentDossier(null)}
                className="p-1 rounded-lg text-teal-200 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-800 flex-1">
              
              {/* Status Header Bar */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900">Status Saat Ini: </span>
                  <span className={`font-extrabold ${selectedResidentDossier.idVerified ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {selectedResidentDossier.idVerified ? 'TERVERIFIKASI RESMI' : 'BELUM DIVERIFIKASI'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${selectedResidentDossier.livenessVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                    Liveness {selectedResidentDossier.livenessVerified ? '✓' : '—'}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${selectedResidentDossier.phoneVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                    HP OTP {selectedResidentDossier.phoneVerified ? '✓' : '—'}
                  </span>
                </div>
              </div>

              {/* 1. Liveness Detection Foto */}
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Smile className="w-4 h-4 text-emerald-600" />
                    1. Hasil Tangkapan Wajah Liveness Biometrik
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                    Anti-Spoofing: {selectedResidentDossier.verificationData?.livenessScore || 99}%
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <img
                    src={selectedResidentDossier.livenessPhotoUrl || selectedResidentDossier.avatar}
                    alt="Liveness Photo"
                    className="w-16 h-16 rounded-xl object-cover border-2 border-emerald-500 shadow-xs"
                    referrerPolicy="no-referrer"
                  />
                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div>Status: <strong className="text-emerald-700">Wajah Asli (Real Human)</strong></div>
                    <div>Waktu Scan: {selectedResidentDossier.verificationData?.livenessTimestamp || '12 Okt 2026, 09:30 WIB'}</div>
                    <div className="text-[10px] text-slate-400">Ekspresi senyum &amp; kedipan mata tervalidasi kamera real-time</div>
                  </div>
                </div>
              </div>

              {/* 2. Nomor HP & Alamat RT/RW */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-blue-600" />
                    2. Nomor Telepon / WA
                  </span>
                  <div className="text-sm font-extrabold text-slate-900">{selectedResidentDossier.phone}</div>
                  <div className="text-[10px] text-emerald-700 font-bold">✓ Terverifikasi Kode OTP</div>
                </div>

                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Home className="w-3.5 h-3.5 text-amber-600" />
                    3. Alamat Sesuai Dokumen RT/RW
                  </span>
                  <div className="text-[11px] font-bold text-slate-900">
                    {selectedResidentDossier.houseNumber || 'No. 18B'}, {selectedResidentDossier.rt ? `RT ${selectedResidentDossier.rt} / RW ${selectedResidentDossier.rw}` : selectedResidentDossier.rtRw}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">
                    {selectedResidentDossier.streetName || selectedResidentDossier.neighborhood}
                  </div>
                </div>
              </div>

              {/* 3. Foto Rumah (Terlihat Alamat & Nomor Rumah) */}
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Home className="w-4 h-4 text-emerald-600" />
                    4. Foto Rumah Tampak Nomor &amp; Alamat
                  </span>
                  <span className="text-[10px] text-slate-500 font-semibold">Bukti Domisili Fisik</span>
                </div>
                <div className="relative rounded-xl overflow-hidden border border-slate-200 aspect-16/9 bg-slate-900 max-h-48">
                  <img
                    src={selectedResidentDossier.housePhotoUrl || 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80'}
                    alt="Foto Rumah Warga"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 right-2 bg-slate-950/80 backdrop-blur-xs text-white text-[10px] p-1.5 rounded-lg">
                    Nomor Rumah Terverifikasi: <strong>{selectedResidentDossier.houseNumber || 'No. 18B'}</strong>
                  </div>
                </div>
              </div>

              {/* 4. Foto Selfie Memegang e-KTP */}
              <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-teal-600" />
                    5. Foto Selfie Memegang e-KTP
                  </span>
                  <span className="text-[10px] font-mono font-bold text-slate-600">
                    NIK: {selectedResidentDossier.nik || '327601xxxxxxxxxx'}
                  </span>
                </div>
                <div className="relative rounded-xl overflow-hidden border border-slate-200 aspect-4/3 bg-slate-900 max-h-52">
                  <img
                    src={selectedResidentDossier.ktpSelfieUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80'}
                    alt="Selfie KTP Warga"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 right-2 bg-slate-950/80 backdrop-blur-xs text-white text-[10px] p-1.5 rounded-lg flex items-center justify-between">
                    <span>e-KTP Asli &amp; Wajah Terbaca Jelas</span>
                    <span className="text-teal-300 font-bold">Valid</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Actions Footer */}
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelectedResidentDossier(null)}
                className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                Tutup
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleRejectResidentDossier(selectedResidentDossier.id)}
                  className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Tolak Verifikasi
                </button>
                <button
                  type="button"
                  onClick={() => handleApproveResidentDossier(selectedResidentDossier.id)}
                  className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  Setujui &amp; Verifikasi Valid
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
