import { AppSettings } from '../types';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  appName: 'BantuSekitar',
  appSubtitle: 'Micro-Task & Teman Ngobrol Terdekat',
  neighborhoodName: 'Pusat Radar Google Maps',
  rtRw: 'Radius 1 - 5 km Terpusat',
  announcementText: 'Jaringan Komunitas Terpusat Google Maps Aktif • Siaga 24 Jam Berbasis GPS Aktual',
  showAnnouncement: true,
  themeColor: 'emerald',
  maxDefaultRadiusKm: 3.0,
  emergencyPhone: '0811-9988-1122',
  adminPin: '1234',
  adminBankAccount: {
    bankName: 'BCA (Bank Central Asia)',
    accountNumber: '8830-1928-4011',
    accountHolder: 'Admin Koordinator Wilayah (Rekening Escrow Terpusat)',
    notes: 'Rekening resmi penampung dana escrow sebelum diteruskan oleh admin ke mitra',
  },
};

const STORAGE_KEY_SETTINGS = 'bantutetangga_app_settings';

export function getStoredAppSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_APP_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(DEFAULT_APP_SETTINGS));
      return DEFAULT_APP_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    const appName = parsed.appName === 'BantuTetangga' ? 'BantuSekitar' : (parsed.appName || 'BantuSekitar');
    // Auto-migrate old local RT/RW defaults to centralized Google Maps radius
    if (parsed.neighborhoodName === 'Komplek Melati Indah' || parsed.rtRw === 'RT 04 / RW 07' || parsed.appName === 'BantuTetangga') {
      const migrated = {
        ...DEFAULT_APP_SETTINGS,
        ...parsed,
        appName,
        neighborhoodName: DEFAULT_APP_SETTINGS.neighborhoodName,
        rtRw: DEFAULT_APP_SETTINGS.rtRw,
        announcementText: DEFAULT_APP_SETTINGS.announcementText,
      };
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(migrated));
      return migrated;
    }
    return { 
      ...DEFAULT_APP_SETTINGS, 
      ...parsed,
      appName,
      adminBankAccount: parsed.adminBankAccount || DEFAULT_APP_SETTINGS.adminBankAccount 
    };
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function saveStoredAppSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}
