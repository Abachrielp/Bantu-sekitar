import { TaskItem, UserProfile } from '../types';

export interface TrustScoreBreakdown {
  identityScore: number;       // Maks 25 poin
  taskScore: number;           // Maks 25 poin
  ratingScore: number;         // Maks 25 poin
  activityScore: number;       // Maks 15 poin
  negativePenalty: number;     // -20 poin per laporan negatif
  rtBonus: number;             // +10 poin bonus konfirmasi RT/RW
  totalScore: number;          // 0 - 100
  level: 1 | 2;                // Level 1: Akun Baru/Pengamat, Level 2: Terverifikasi
  tier: 'top' | 'trusted' | 'moderate' | 'basic';
  tierLabel: string;
  badges: string[];
  rules: {
    canEnterHouseAndElderly: boolean; // Trust Score >= 40
    canAcceptHighBudget: boolean;      // Trust Score >= 60 (budget > Rp 100.000)
    canPostTask: boolean;              // Level >= 2
    canAcceptTask: boolean;            // Level >= 2
  };
  details: {
    livenessScore: number;             // Maks 10
    ktpScore: number;                  // Maks 10
    phoneScore: number;                // Maks 5
    completedTasksCount: number;
    ratingValue: number;
    reviewCount: number;
    negativeReportsCount: number;
    hasRtConfirmation: boolean;
  };
}

/**
 * Menghitung Trust Score (Skor Kepercayaan) secara presisi dengan skala 0 - 100
 */
export function calculateTrustScore(user: Partial<UserProfile> | null | undefined): TrustScoreBreakdown {
  if (!user || user.isGuest) {
    return {
      identityScore: 0,
      taskScore: 0,
      ratingScore: 0,
      activityScore: 0,
      negativePenalty: 0,
      rtBonus: 0,
      totalScore: 0,
      level: 1,
      tier: 'basic',
      tierLabel: 'Tamu / Belum Terdaftar',
      badges: ['Mode Pengunjung'],
      rules: {
        canEnterHouseAndElderly: false,
        canAcceptHighBudget: false,
        canPostTask: false,
        canAcceptTask: false,
      },
      details: {
        livenessScore: 0,
        ktpScore: 0,
        phoneScore: 0,
        completedTasksCount: 0,
        ratingValue: 0,
        reviewCount: 0,
        negativeReportsCount: 0,
        hasRtConfirmation: false,
      },
    };
  }

  // 1. Verifikasi Identitas (Maks 25 poin)
  // Wajah (liveness): 10 poin
  const hasLiveness = Boolean(
    user.livenessVerified || 
    user.verificationData?.livenessVerified
  );
  const livenessScore = hasLiveness ? 10 : 0;

  // e-KTP & Foto Selfie: 10 poin
  const hasKtp = Boolean(
    user.idVerified || 
    user.verificationData?.ktpSelfieVerified ||
    user.verificationData?.overallStatus === 'verified'
  );
  const ktpScore = hasKtp ? 10 : 0;

  // Nomor HP aktif: 5 poin
  const hasPhone = Boolean(
    user.phoneVerified || 
    user.verificationData?.phoneVerified ||
    (user.phone && user.phone.length > 8)
  );
  const phoneScore = hasPhone ? 5 : 0;

  const identityScore = Math.min(25, livenessScore + ktpScore + phoneScore);

  // 2. Jumlah Task Selesai Sukses (Maks 25 poin)
  // 2.5 poin per task sukses, maks 25 poin (10 tasks = 25 poin)
  const completedTasksCount = user.completedTasks || 0;
  const taskScore = Math.min(25, Math.round(completedTasksCount * 2.5));

  // 3. Rating Rata-rata dari Requester & Mitra (Maks 25 poin)
  const reviewCount = user.reviewCount || 0;
  const ratingValue = user.rating || 0;
  let ratingScore = 0;
  if (reviewCount === 0) {
    // Pengguna baru diberikan skor netral dasar 15 poin
    ratingScore = user.idVerified ? 15 : 10;
  } else {
    ratingScore = Math.min(25, Math.max(0, Math.round((ratingValue / 5) * 25)));
  }

  // 4. Lama Bergabung + Frekuensi Aktif (Maks 15 poin)
  let activityScore = 10;
  if (user.memberSince) {
    if (user.memberSince.includes('2024') || user.memberSince.includes('Januari 2025')) {
      activityScore = 15;
    } else if (user.memberSince.includes('2025')) {
      activityScore = 12;
    } else {
      activityScore = 8;
    }
  } else {
    activityScore = 5;
  }

  // 5. Jumlah Laporan Negatif (Sangat menurunkan skor: -20 poin per insiden)
  const negativeReportsCount = user.negativeReportsCount || 0;
  const negativePenalty = negativeReportsCount * 20;

  // 6. Konfirmasi dari Tetangga / RT (Bonus +10 poin)
  const hasRtConfirmation = Boolean(
    user.rtConfirmed || 
    user.badges?.some(b => b.toLowerCase().includes('rt') || b.toLowerCase().includes('rekomendasi'))
  );
  const rtBonus = hasRtConfirmation ? 10 : 0;

  // Total Score (0 - 100)
  const rawTotal = (identityScore + taskScore + ratingScore + activityScore + rtBonus) - negativePenalty;
  const totalScore = Math.max(0, Math.min(100, rawTotal));

  // Penentuan Level:
  // User baru / belum verifikasi e-KTP + selfie + HP = Level 1 (Hanya Bisa Lihat Task)
  // Setelah Level 2 terverifikasi (idVerified || overallStatus === 'verified' || identityScore >= 20) = Level 2
  const isLevel2 = Boolean(
    user.verificationLevel === 2 ||
    (user.idVerified && (hasLiveness || hasKtp)) ||
    user.verificationData?.overallStatus === 'verified'
  );
  const level: 1 | 2 = isLevel2 ? 2 : 1;

  // Tier Status
  let tier: 'top' | 'trusted' | 'moderate' | 'basic' = 'basic';
  let tierLabel = 'Akun Baru (Level 1)';

  if (totalScore >= 80) {
    tier = 'top';
    tierLabel = 'Tetangga Terpercaya ⭐';
  } else if (totalScore >= 60) {
    tier = 'trusted';
    tierLabel = 'Mitra Berpengalaman';
  } else if (totalScore >= 40) {
    tier = 'moderate';
    tierLabel = 'Warga Terdata Aktif';
  } else {
    tier = 'basic';
    tierLabel = isLevel2 ? 'Mitra Pemula' : 'Akun Baru (Pengamat)';
  }

  // Badges Khusus Otomatis
  const badgesSet = new Set<string>(user.badges || []);
  if (totalScore >= 80) {
    badgesSet.add('Tetangga Terpercaya');
  }
  if (completedTasksCount >= 10) {
    badgesSet.add('Mitra Berpengalaman');
  }
  if (level === 2) {
    badgesSet.add('Identitas Sah RT/RW');
  }
  if (ratingValue >= 4.8 && reviewCount >= 5) {
    badgesSet.add('Pekerja Bintang 5');
  }
  if (hasRtConfirmation) {
    badgesSet.add('Rekomendasi Pak RT');
  }

  // Aturan & Hak Akses
  const canPostTask = level === 2;
  const canAcceptTask = level === 2;
  const canEnterHouseAndElderly = totalScore >= 40;
  const canAcceptHighBudget = totalScore >= 60;

  return {
    identityScore,
    taskScore,
    ratingScore,
    activityScore,
    negativePenalty,
    rtBonus,
    totalScore,
    level,
    tier,
    tierLabel,
    badges: Array.from(badgesSet),
    rules: {
      canEnterHouseAndElderly,
      canAcceptHighBudget,
      canPostTask,
      canAcceptTask,
    },
    details: {
      livenessScore,
      ktpScore,
      phoneScore,
      completedTasksCount,
      ratingValue,
      reviewCount,
      negativeReportsCount,
      hasRtConfirmation,
    },
  };
}

/**
 * Memvalidasi apakah user boleh memposting task baru
 */
export function checkCanPostTask(user: UserProfile | null | undefined): {
  allowed: boolean;
  reason?: string;
  currentLevel: 1 | 2;
} {
  if (!user || user.isGuest) {
    return {
      allowed: false,
      reason: 'Silakan daftar atau masuk terlebih dahulu untuk memposting tugas gotong royong.',
      currentLevel: 1,
    };
  }

  const trust = calculateTrustScore(user);
  if (trust.level < 2) {
    return {
      allowed: false,
      reason: 'User baru hanya bisa lihat task. Baru setelah Level 2 terverifikasi (wajah liveness, no HP, e-KTP, dan alamat RT/RW), Anda boleh memposting atau menerima task.',
      currentLevel: 1,
    };
  }

  return {
    allowed: true,
    currentLevel: 2,
  };
}

/**
 * Memvalidasi apakah helper boleh menerima / mengambil task tertentu
 * Sesuai aturan:
 * - User baru (Level 1) hanya bisa lihat task. Baru setelah Level 2 terverifikasi boleh menerima task.
 * - Trust Score < 40 -> tidak bisa menerima task yang masuk rumah atau menemani lansia.
 * - Trust Score < 60 -> tidak bisa menerima task di atas Rp100.000.
 */
export function checkCanAcceptTask(
  user: UserProfile | null | undefined, 
  task: TaskItem
): {
  allowed: boolean;
  reason?: string;
  ruleViolated?: 'level_1' | 'score_below_40_home_or_elderly' | 'score_below_60_high_budget';
  trustScore: number;
  currentLevel: 1 | 2;
} {
  if (!user || user.isGuest) {
    return {
      allowed: false,
      reason: 'Pendaftaran dan verifikasi warga diperlukan sebelum mengajukan tawaran bantuan.',
      ruleViolated: 'level_1',
      trustScore: 0,
      currentLevel: 1,
    };
  }

  const trust = calculateTrustScore(user);

  // Aturan 1: Level 2 Terverifikasi
  if (trust.level < 2) {
    return {
      allowed: false,
      reason: 'User baru hanya bisa melihat task. Baru setelah Level 2 terverifikasi, Anda boleh memposting atau menerima tawaran task.',
      ruleViolated: 'level_1',
      trustScore: trust.totalScore,
      currentLevel: 1,
    };
  }

  // Aturan 2: Trust Score < 40 -> Masuk Rumah atau Menemani Lansia
  const isInsideHouseOrElderly = 
    task.category === 'elderly_care' || 
    task.category === 'home_repair' || 
    task.requiresInsideHouse === true ||
    (!task.isPublicPlaceRequired && task.category !== 'gadget_help' && task.category !== 'garden_cleaning');

  if (trust.totalScore < 40 && isInsideHouseOrElderly) {
    return {
      allowed: false,
      reason: `Trust Score Anda (${trust.totalScore}/100) belum mencukupi. Tugas yang masuk ke dalam rumah atau menemani lansia membutuhkan Trust Score minimal 40 demi kenyamanan dan keselamatan warga.`,
      ruleViolated: 'score_below_40_home_or_elderly',
      trustScore: trust.totalScore,
      currentLevel: 2,
    };
  }

  // Aturan 3: Trust Score < 60 -> Task di atas Rp 100.000
  if (task.budget > 100000 && trust.totalScore < 60) {
    return {
      allowed: false,
      reason: `Trust Score Anda (${trust.totalScore}/100) belum mencukupi. Tugas dengan imbalan di atas Rp 100.000 membutuhkan Trust Score minimal 60. Selesaikan beberapa tugas awal untuk meningkatkan reputasi Anda.`,
      ruleViolated: 'score_below_60_high_budget',
      trustScore: trust.totalScore,
      currentLevel: 2,
    };
  }

  return {
    allowed: true,
    trustScore: trust.totalScore,
    currentLevel: 2,
  };
}
