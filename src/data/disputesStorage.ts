import { DisputeReport } from '../types';

const DISPUTES_STORAGE_KEY = 'bantu_tetangga_disputes_v1';

const now = Date.now();
const TWO_HOURS_AGO = now - (2 * 3600 * 1000);
const DEADLINE_46H_REMAINING = TWO_HOURS_AGO + (48 * 3600 * 1000);

const THREE_DAYS_AGO = now - (72 * 3600 * 1000);

export const INITIAL_DISPUTES: DisputeReport[] = [
  {
    id: 'dsp-001',
    taskId: 'task-1',
    taskTitle: 'Bantu Pasang 4 Paku Dinding & Gantung Pigura Foto',
    taskBudget: 35000,
    reporterId: 'user_dewi',
    reporterName: 'Bu Dewi Lestari',
    reporterAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    reporterRole: 'requester',
    reportedUserId: 'user_joko',
    reportedUserName: 'Mas Joko Riyadi',
    reportedUserAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    reportedUserRole: 'helper',
    category: 'unprofessional',
    categoryLabel: 'Tidak Profesional & Hasil Tidak Sesuai',
    stage: 'during_task',
    description: 'Pemasangan paku miring dan dinding tergores palu cukup dalam tanpa memberi tahu terlebih dahulu, lalu buru-buru minta konfirmasi pembayaran selesai tanpa merapikan debu semen.',
    createdAt: new Date(TWO_HOURS_AGO).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    createdAtTimestamp: TWO_HOURS_AGO,
    deadlineAt: new Date(DEADLINE_46H_REMAINING).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    deadlineTimestamp: DEADLINE_46H_REMAINING,
    status: 'open_mediation',
    priority: 'high',
    isChatFrozen: true,
    isLocationFrozen: true,
    frozenChatCount: 8,
    frozenLocationName: 'Jl. Mawar Indah No. 12 (Radius 0.4 km Google Maps)',
    frozenLocationCoords: { lat: -6.4025, lng: 106.8188 },
    evidences: [
      {
        id: 'ev-1',
        uploaderId: 'user_dewi',
        uploaderName: 'Bu Dewi Lestari',
        uploaderRole: 'reporter',
        fileUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
        description: 'Foto dinding tergores dan paku yang bengkok belum selesai dirapikan.',
        uploadedAt: 'Hari ini, 14:15',
      },
      {
        id: 'ev-2',
        uploaderId: 'user_joko',
        uploaderName: 'Mas Joko Riyadi',
        uploaderRole: 'reported',
        fileUrl: 'https://images.unsplash.com/photo-1582582494705-f8ce0b0c24f0?auto=format&fit=crop&w=600&q=80',
        description: 'Klarifikasi saya: Dinding bagian dalam memiliki bata berongga sehingga paku pertama meleset, saya berniat kembali membawa semen instan gratis untuk menambalnya tapi pemohon sudah marah.',
        uploadedAt: 'Hari ini, 15:02',
      },
    ],
    adminNotes: 'Mediasi sedang berlangsung. Kedua belah pihak kooperatif. Menunggu kesepakatan perbaikan dinding atau pemotongan honor untuk biaya cat tambal.',
  },
  {
    id: 'dsp-002',
    taskId: 'task-legacy-09',
    taskTitle: 'Bantu Pindahan Meja Belajar Kos',
    taskBudget: 40000,
    reporterId: 'user_arif',
    reporterName: 'Mas Arif Hidayat',
    reporterAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80',
    reporterRole: 'requester',
    reportedUserId: 'user_unknown_violator',
    reportedUserName: 'Bambang S. (Eks Mitra)',
    reportedUserAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    reportedUserRole: 'helper',
    category: 'fraud',
    categoryLabel: 'Penipuan / Meminta Uang Tunai di Luar Escrow',
    stage: 'before_task',
    description: 'Memaksa meminta uang DP transfer ke rekening pribadi sebelum datang, dan mengancam tidak akan hadir jika tidak ditransfer langsung di luar aplikasi.',
    createdAt: new Date(THREE_DAYS_AGO).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    createdAtTimestamp: THREE_DAYS_AGO,
    deadlineAt: new Date(THREE_DAYS_AGO + 48 * 3600 * 1000).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    deadlineTimestamp: THREE_DAYS_AGO + 48 * 3600 * 1000,
    status: 'sanction_applied',
    priority: 'urgent',
    isChatFrozen: true,
    isLocationFrozen: true,
    frozenChatCount: 12,
    evidences: [
      {
        id: 'ev-old-1',
        uploaderId: 'user_arif',
        uploaderName: 'Mas Arif Hidayat',
        uploaderRole: 'reporter',
        description: 'Tangkapan layar chat nomor rekening pribadi dan ancaman pembatalan sepihak.',
        uploadedAt: '3 hari lalu',
      },
    ],
    adminNotes: 'Terbukti melanggar aturan perlindungan escrow nasional.',
    mediationResolution: 'Dispute ditutup. Dana escrow 100% dikembalikan ke requester. Akun terlapor dijatuhi sanksi pembatasan fitur permanen.',
    appliedSanction: 'banned_permanent',
    sanctionReason: 'Pelanggaran berat: Memaksa transaksi non-escrow dan melakukan intimidasi ke warga.',
    resolvedAt: 'Kemarin, 11:00',
    adminHandlerName: 'Admin Koordinator Wilayah',
    escrowResolution: 'refund_to_requester',
  },
];

export function getStoredDisputes(): DisputeReport[] {
  if (typeof window === 'undefined') return INITIAL_DISPUTES;
  try {
    const raw = localStorage.getItem(DISPUTES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DISPUTES_STORAGE_KEY, JSON.stringify(INITIAL_DISPUTES));
      return INITIAL_DISPUTES;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to parse stored disputes:', err);
    return INITIAL_DISPUTES;
  }
}

export function saveAllDisputes(disputes: DisputeReport[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DISPUTES_STORAGE_KEY, JSON.stringify(disputes));
  } catch (err) {
    console.error('Failed to save disputes:', err);
  }
}

export function resetDisputesToDefault(): DisputeReport[] {
  if (typeof window !== 'undefined') {
    localStorage.setItem(DISPUTES_STORAGE_KEY, JSON.stringify(INITIAL_DISPUTES));
  }
  return INITIAL_DISPUTES;
}
