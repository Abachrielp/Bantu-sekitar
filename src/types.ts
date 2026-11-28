export type UserMode = 'requester' | 'helper';

export type TaskCategory = 
  | 'home_repair' 
  | 'companionship' 
  | 'elderly_care' 
  | 'garden_cleaning' 
  | 'heavy_lifting' 
  | 'gadget_help';

export type PricingType = 'fixed' | 'hourly';

export type TaskStatus = 
  | 'open' 
  | 'assigned' 
  | 'in_progress' 
  | 'pending_confirmation' 
  | 'completed' 
  | 'in_dispute'
  | 'cancelled';

export type EscrowStatus = 
  | 'none' 
  | 'held_in_escrow' 
  | 'pending_admin_release'
  | 'released' 
  | 'refunded'
  | 'frozen_in_dispute';

export type DisputeCategory = 
  | 'unprofessional'      // Tidak profesional: Terlambat, tidak sopan, hasil kerja asal-asalan
  | 'unsafe'             // Tidak aman: Membahayakan fisik, membawa orang lain tanpa izin
  | 'harassment'         // Pelecehan: Pelecehan verbal/fisik, intimidasi, chat tidak senonoh
  | 'fraud'              // Penipuan: Meminta pembayaran di luar escrow, data fiktif
  | 'breach_agreement'   // Ingkar janji: Batal sepihak, menolak kesepakatan
  | 'other';             // Lainnya

export type DisputeStage = 'before_task' | 'during_task' | 'after_task';

export type DisputeStatus = 
  | 'open_mediation'     // Mediasi aktif 48 jam
  | 'under_review'       // Dalam evaluasi admin
  | 'resolved'           // Terselesaikan secara damai
  | 'sanction_applied'   // Sanksi telah dijatuhkan
  | 'dismissed';         // Ditolak / tidak terbukti

export type SanctionLevel = 
  | 'none'
  | 'warning'             // Peringatan Resmi / Teguran Etika
  | 'feature_restricted'  // Pembatasan Fitur: tidak bisa posting/ambil task
  | 'suspended_temporary' // Suspend Sementara: Akun dibekukan 7 hari
  | 'banned_permanent';   // Banned Permanen: NIK & No HP diblokir selamanya

export interface EvidenceItem {
  id: string;
  uploaderId: string;
  uploaderName: string;
  uploaderRole: 'reporter' | 'reported' | 'admin';
  fileUrl?: string;
  description: string;
  uploadedAt: string;
}

export interface DisputeReport {
  id: string;
  taskId?: string;
  taskTitle: string;
  taskBudget?: number;
  reporterId: string;
  reporterName: string;
  reporterAvatar: string;
  reporterRole: 'requester' | 'helper' | 'neighbor';
  reportedUserId: string;
  reportedUserName: string;
  reportedUserAvatar: string;
  reportedUserRole: 'requester' | 'helper';
  category: DisputeCategory;
  categoryLabel: string;
  stage: DisputeStage; // Bisa dilaporkan kapan saja (sebelum, selama, sesudah)
  description: string;
  createdAt: string;
  createdAtTimestamp: number;
  deadlineAt: string; // 48 jam sejak laporan masuk
  deadlineTimestamp: number;
  status: DisputeStatus;
  priority: 'urgent' | 'high' | 'medium';
  isChatFrozen: boolean; // Chat dikunci tidak bisa dihapus
  isLocationFrozen: boolean; // Data lokasi dikunci
  frozenChatCount?: number;
  frozenLocationName?: string;
  frozenLocationCoords?: { lat: number; lng: number };
  evidences: EvidenceItem[]; // Kedua belah pihak bisa kirim bukti
  adminNotes?: string;
  mediationResolution?: string;
  appliedSanction?: SanctionLevel;
  sanctionReason?: string;
  resolvedAt?: string;
  adminHandlerName?: string;
  escrowResolution?: 'release_to_helper' | 'refund_to_requester' | 'split_50_50' | 'none';
}

export interface UserVerificationData {
  livenessVerified: boolean;
  livenessTimestamp?: string;
  livenessPhotoUrl?: string;
  livenessScore?: number;
  phoneVerified: boolean;
  phoneNumber?: string;
  addressVerified: boolean;
  rt?: string;
  rw?: string;
  rtRw?: string;
  houseNumber?: string;
  streetName?: string;
  fullAddress?: string;
  subdistrict?: string;
  district?: string;
  landmark?: string;
  ktpSelfieUrl?: string;
  ktpSelfieVerified: boolean;
  nik?: string;
  housePhotoUrl?: string;
  housePhotoVerified: boolean;
  overallStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  submittedAt?: string;
  verifiedAt?: string;
  notes?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  authProvider?: 'google' | 'phone' | 'guest';
  avatar: string;
  bio: string;
  role: 'neighbor' | 'pro_helper';
  phoneVerified: boolean;
  idVerified: boolean; // e-KTP & Selfie verified
  expertVerified: boolean; // Keahlian teknis khusus
  rating: number;
  reviewCount: number;
  completedTasks: number;
  distanceKm: number;
  hourlyRate?: number;
  skills: string[];
  neighborhood: string;
  coords?: { lat: number; lng: number }; // Actual GPS coordinates
  memberSince: string;
  badges: string[];
  emergencyContact?: string;
  phone?: string;
  nik?: string;
  rtRw?: string;
  houseNumber?: string;
  streetName?: string;
  fullAddress?: string;
  rt?: string;
  rw?: string;
  livenessVerified?: boolean;
  livenessPhotoUrl?: string;
  ktpSelfieUrl?: string;
  housePhotoUrl?: string;
  verificationData?: UserVerificationData;
  isGuest?: boolean;
  registeredAt?: string;
  userType?: 'requester' | 'helper' | 'both';
  verificationLevel?: 1 | 2; // Level 1: Akun Baru/Pengamat (Hanya Lihat), Level 2: Terverifikasi (Boleh Posting & Ambil)
  trustScore?: number; // Skala 0-100
  negativeReportsCount?: number; // Jumlah laporan negatif (sangat menurunkan skor: -20/laporan)
  rtConfirmed?: boolean; // Konfirmasi dari tetangga/RT (bonus +10 poin)
  daysActive?: number;
  accountStatus?: 'active' | 'warning' | 'restricted' | 'suspended' | 'banned';
  activeDisputesCount?: number;
  sanctionsHistory?: { id: string; level: SanctionLevel; reason: string; date: string; disputeId?: string }[];
  bankAccount?: UserBankAccount;
}

export interface RegisteredResident extends UserProfile {
  phone: string;
  nik?: string;
  rtRw: string;
  registeredAt: string;
  userType: 'requester' | 'helper' | 'both';
}

export interface TaskApplicant {
  helperId: string;
  helperName: string;
  helperAvatar: string;
  rating: number;
  reviewCount: number;
  offerPrice: number;
  message: string;
  verified: boolean;
  verificationLevel?: 1 | 2;
  trustScore?: number;
  expertBadge?: boolean;
  distanceKm: number;
  appliedAt: string;
}

export interface TaskReview {
  rating: number;
  comment: string;
  date: string;
  authorName: string;
  authorAvatar: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  categoryLabel: string;
  requesterId: string;
  requesterName: string;
  requesterAvatar: string;
  requesterRating: number;
  requesterVerified: boolean;
  requesterTrustScore?: number;
  minTrustScore?: number; // 40 untuk tugas masuk rumah / lansia, 60 untuk > Rp 100rb
  requiresInsideHouse?: boolean; // Masuk ke dalam rumah warga
  helperId?: string;
  helperName?: string;
  helperAvatar?: string;
  pricingType: PricingType;
  budget: number; // in IDR (Rupiah)
  estimatedHours?: number;
  locationName: string;
  distanceKm: number; // Simulated hyper-local distance
  mapCoords: { x: number; y: number }; // 0 to 100 percentage for radar map
  coords?: { lat: number; lng: number }; // Actual GPS coordinates
  createdAt: string;
  scheduledTime: string;
  status: TaskStatus;
  escrowStatus: EscrowStatus;
  escrowAmount: number;
  platformFee: number;
  photoUrl?: string;
  proofPhotoUrl?: string;
  isPublicPlaceRequired: boolean; // Critical for companionship
  isExpertRequired: boolean; // Critical for high-risk home repairs
  applicants: TaskApplicant[];
  requesterReview?: TaskReview;
  helperReview?: TaskReview;
  isDisputed?: boolean;
  disputeId?: string;
  isChatFrozen?: boolean;
  isLocationFrozen?: boolean;
  adminPayoutDate?: string;
  adminPayoutRef?: string;
  adminPayoutNotes?: string;
  helperBankAccount?: UserBankAccount;
}

export interface UserBankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface AdminBankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  qrisUrl?: string;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  taskId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isSafetyWarning?: boolean;
  isSystemAction?: boolean;
  isFrozen?: boolean;
}

export interface WalletTransaction {
  id: string;
  taskId?: string;
  taskTitle: string;
  type: 'top_up' | 'escrow_hold' | 'escrow_release' | 'withdrawal' | 'earning' | 'pembayaran' | 'penerimaan';
  amount: number;
  paymentAmount?: number; // Pembayaran (Debit / Keluar)
  receiptAmount?: number; // Penerimaan (Kredit / Masuk)
  balanceAfter?: number;  // Saldo berjalan setelah transaksi
  date: string;
  status: 'completed' | 'in_escrow' | 'pending_admin' | 'processing';
  note?: string;
  adminRef?: string;
}

export interface UserWallet {
  availableBalance: number;
  heldInEscrow: number;
  totalEarnings: number;
  totalPayments?: number;
  bankAccount?: UserBankAccount;
  transactions: WalletTransaction[];
}

export interface TaskAIRecommendation {
  taskId: string;
  matchScore: number;
  matchReason: string;
  matchedSkillOrCategory: string;
  priorityTag: string;
}

export interface AppSettings {
  appName: string;
  appSubtitle: string;
  neighborhoodName: string;
  rtRw: string;
  announcementText: string;
  showAnnouncement: boolean;
  themeColor: 'emerald' | 'blue' | 'indigo' | 'amber' | 'slate';
  maxDefaultRadiusKm: number;
  emergencyPhone: string;
  adminPin: string;
  adminBankAccount: AdminBankAccount;
}

