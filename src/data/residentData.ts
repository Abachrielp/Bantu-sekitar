import { RegisteredResident, UserProfile } from '../types';
import { CURRENT_USER, NEARBY_HELPERS } from './initialData';

export const GUEST_USER: UserProfile = {
  id: 'guest_visitor',
  name: 'Tamu Lingkungan',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  bio: 'Pengunjung belum terdaftar. Belum memiliki akses untuk memposting tugas atau membuka jasa.',
  role: 'neighbor',
  phoneVerified: false,
  idVerified: false,
  expertVerified: false,
  rating: 0,
  reviewCount: 0,
  completedTasks: 0,
  distanceKm: 0,
  skills: [],
  neighborhood: 'Pengunjung (Di Luar Radius Terdata)',
  memberSince: 'Belum Terdaftar',
  badges: ['Mode Pengunjung'],
  isGuest: true,
};

export const INITIAL_REGISTERED_RESIDENTS: RegisteredResident[] = [
  {
    ...CURRENT_USER,
    phone: '0812-9988-7711',
    nik: '3276010508920004',
    rtRw: 'Radius 0.2 km (Google Maps)',
    houseNumber: 'Titik Sentral GPS',
    registeredAt: '15 Jan 2025',
    userType: 'both',
    isGuest: false,
    bankAccount: {
      bankName: 'BCA (Bank Central Asia)',
      accountNumber: '5271-8890-21',
      accountHolder: 'Rian Pratama',
    },
  },
  {
    ...NEARBY_HELPERS[0], // Mas Joko Riyadi
    phone: '0813-8822-4411',
    nik: '3276011204880002',
    rtRw: 'Radius 0.3 km (Google Maps)',
    houseNumber: 'Zona Utara (300m)',
    registeredAt: '10 Des 2024',
    userType: 'helper',
    isGuest: false,
    bankAccount: {
      bankName: 'Bank Mandiri',
      accountNumber: '1370-0092-1823',
      accountHolder: 'Joko Riyadi',
    },
  },
  {
    ...NEARBY_HELPERS[1], // Siti Nurbaya
    phone: '0817-4455-6677',
    nik: '3276012409010003',
    rtRw: 'Radius 0.5 km (Google Maps)',
    houseNumber: 'Zona Timur (500m)',
    registeredAt: '02 Mar 2025',
    userType: 'both',
    isGuest: false,
    bankAccount: {
      bankName: 'BCA (Bank Central Asia)',
      accountNumber: '8820-4109-77',
      accountHolder: 'Siti Nurbaya',
    },
  },
  {
    ...NEARBY_HELPERS[2], // Dani Kurniawan
    phone: '0856-1122-3344',
    nik: '3276011802990001',
    rtRw: 'Radius 0.8 km (Google Maps)',
    houseNumber: 'Zona Selatan (800m)',
    registeredAt: '18 Feb 2025',
    userType: 'helper',
    isGuest: false,
    bankAccount: {
      bankName: 'BRI (Bank Rakyat Indonesia)',
      accountNumber: '0206-0103-9912',
      accountHolder: 'Dani Kurniawan',
    },
  },
  {
    ...NEARBY_HELPERS[3], // Pak Hendra Kusuma
    phone: '0811-2233-4455',
    nik: '3276010101600007',
    rtRw: 'Radius 1.2 km (Google Maps)',
    houseNumber: 'Zona Barat (1.2km)',
    registeredAt: '25 Nov 2024',
    userType: 'helper',
    isGuest: false,
    bankAccount: {
      bankName: 'BNI (Bank Negara Indonesia)',
      accountNumber: '0439-8120-44',
      accountHolder: 'Hendra Kusuma',
    },
  },
  {
    id: 'user_dewi',
    name: 'Bu Dewi Lestari',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    bio: 'Mitra Aktif di Radius 0.4 km Google Maps. Ibu rumah tangga yang senang berbagi kue & membutuhkan bantuan seputar instalasi rumah tangga.',
    role: 'neighbor',
    phoneVerified: true,
    idVerified: true,
    expertVerified: false,
    rating: 4.9,
    reviewCount: 12,
    completedTasks: 9,
    distanceKm: 0.2,
    skills: ['Membuat Kue & Masakan', 'Diskusi Resep', 'Pengurusan Acara'],
    neighborhood: 'Radius 0.4 km • Google Maps',
    memberSince: 'Februari 2025',
    badges: ['e-KTP Terverifikasi', 'Warga Aktif Radius Google Maps'],
    phone: '0812-3344-5566',
    nik: '3276014407850005',
    rtRw: 'Radius 0.4 km (Google Maps)',
    houseNumber: 'Zona Barat Daya (400m)',
    registeredAt: '05 Feb 2025',
    userType: 'requester',
    isGuest: false,
  },
];

const STORAGE_KEY_RESIDENTS = 'bantutetangga_registered_residents';
const STORAGE_KEY_CURRENT_USER = 'bantutetangga_current_user_profile';

export function getStoredResidents(): RegisteredResident[] {
  if (typeof window === 'undefined') return INITIAL_REGISTERED_RESIDENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RESIDENTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_RESIDENTS, JSON.stringify(INITIAL_REGISTERED_RESIDENTS));
      return INITIAL_REGISTERED_RESIDENTS;
    }
    const parsed: RegisteredResident[] = JSON.parse(raw);
    // Auto-migrate any old RT/RW strings to centralized Google Maps radius
    const hasOldData = parsed.some((r) => r.rtRw === 'RT 04 / RW 07' || r.neighborhood?.includes('Komplek'));
    if (hasOldData) {
      const migrated = parsed.map((r) => ({
        ...r,
        rtRw: r.rtRw === 'RT 04 / RW 07' ? `Radius ${(r.distanceKm || 0.3)} km (Google Maps)` : r.rtRw,
        neighborhood: r.neighborhood?.includes('Komplek') 
          ? `Radius ${(r.distanceKm || 0.3)} km • Google Maps`
          : r.neighborhood,
      }));
      localStorage.setItem(STORAGE_KEY_RESIDENTS, JSON.stringify(migrated));
      return migrated;
    }
    return parsed;
  } catch {
    return INITIAL_REGISTERED_RESIDENTS;
  }
}

export function saveNewResident(resident: RegisteredResident): void {
  if (typeof window === 'undefined') return;
  try {
    const list = getStoredResidents();
    const filtered = list.filter((r) => r.id !== resident.id && r.phone !== resident.phone);
    const updated = [resident, ...filtered];
    localStorage.setItem(STORAGE_KEY_RESIDENTS, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to save resident to localStorage', err);
  }
}

export function saveAllResidents(residents: RegisteredResident[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_RESIDENTS, JSON.stringify(residents));
  } catch (err) {
    console.error('Failed to save all residents', err);
  }
}

export function updateResident(resident: RegisteredResident): void {
  if (typeof window === 'undefined') return;
  try {
    const list = getStoredResidents();
    const updated = list.map((r) => (r.id === resident.id ? resident : r));
    localStorage.setItem(STORAGE_KEY_RESIDENTS, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to update resident', err);
  }
}

export function deleteResident(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const list = getStoredResidents();
    const updated = list.filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEY_RESIDENTS, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to delete resident', err);
  }
}

export function resetResidentsToDefault(): RegisteredResident[] {
  if (typeof window === 'undefined') return INITIAL_REGISTERED_RESIDENTS;
  try {
    localStorage.setItem(STORAGE_KEY_RESIDENTS, JSON.stringify(INITIAL_REGISTERED_RESIDENTS));
  } catch (err) {
    console.error('Failed to reset residents', err);
  }
  return INITIAL_REGISTERED_RESIDENTS;
}

export const INITIAL_RESIDENTS = INITIAL_REGISTERED_RESIDENTS;

export function getStoredCurrentUser(): UserProfile {
  if (typeof window === 'undefined') return CURRENT_USER;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    if (!raw) {
      // Default to CURRENT_USER or GUEST_USER
      return CURRENT_USER;
    }
    const parsed: UserProfile = JSON.parse(raw);
    if (parsed.neighborhood?.includes('Komplek') || parsed.rtRw === 'RT 04 / RW 07') {
      const migrated: UserProfile = {
        ...parsed,
        neighborhood: 'Radius Terpusat Google Maps (Titik GPS Aktif)',
        rtRw: 'Radius 0.2 km (Google Maps)',
        bio: parsed.bio?.includes('Komplek')
          ? 'Mitra Aktif di Radius Terpusat Google Maps. Suka bantu urusan IT ringan, teman ngopi santai & butuh bantuan pertukangan rumah sesekali.'
          : parsed.bio,
      };
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(migrated));
      return migrated;
    }
    return parsed;
  } catch {
    return CURRENT_USER;
  }
}

export function saveStoredCurrentUser(user: UserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
  } catch (err) {
    console.error('Failed to save current user to localStorage', err);
  }
}
