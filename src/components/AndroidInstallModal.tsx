import React, { useState } from 'react';
import { 
  Smartphone, 
  Download, 
  CheckCircle2, 
  Share2, 
  Copy, 
  ExternalLink, 
  X, 
  ShieldCheck, 
  Zap, 
  Wifi, 
  Bell,
  MoreVertical,
  QrCode
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AndroidInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidInstallModal: React.FC<AndroidInstallModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isAndroid, isIOS, install } = usePWAInstall();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'quick' | 'guide' | 'qr'>('quick');

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleNativeInstall = async () => {
    const success = await install();
    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        id="android-install-modal"
        className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 text-white p-4 sm:p-5 relative">
          <button
            id="close-android-modal-btn"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white p-1.5 shadow-md flex items-center justify-center shrink-0">
              <img 
                src="/pwa-192x192.png" 
                alt="BantuTetangga App Icon" 
                className="w-full h-full rounded-xl object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Instal Aplikasi Android
                </h3>
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/30 text-emerald-200 text-[10px] font-bold border border-emerald-400/30">
                  WebAPK PWA
                </span>
              </div>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                BantuTetangga - Layanan Gotong Royong &amp; Teman Ngobrol
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 mt-4 bg-black/20 p-1 rounded-xl">
            <button
              id="tab-install-quick"
              onClick={() => setActiveTab('quick')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all text-center ${
                activeTab === 'quick' 
                  ? 'bg-white text-emerald-950 shadow-xs' 
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              Pasang Cepat
            </button>
            <button
              id="tab-install-guide"
              onClick={() => setActiveTab('guide')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all text-center ${
                activeTab === 'guide' 
                  ? 'bg-white text-emerald-950 shadow-xs' 
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              Panduan Manual
            </button>
            <button
              id="tab-install-qr"
              onClick={() => setActiveTab('qr')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all text-center ${
                activeTab === 'qr' 
                  ? 'bg-white text-emerald-950 shadow-xs' 
                  : 'text-emerald-100 hover:text-white'
              }`}
            >
              Buka di HP (QR)
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-slate-700">
          
          {/* TAB 1: QUICK INSTALL */}
          {activeTab === 'quick' && (
            <div className="space-y-4">
              {/* Status Notice */}
              {isInstalled ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div className="text-xs">
                    <strong className="text-emerald-900 block font-bold">Aplikasi Telah Terpasang!</strong>
                    Anda sedang menjalankan BantuTetangga dalam mode aplikasi mandiri (*standalone*).
                  </div>
                </div>
              ) : isInstallable ? (
                <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-center space-y-3">
                  <div className="inline-flex p-3 rounded-full bg-emerald-100 text-emerald-800">
                    <Download className="w-6 h-6 animate-bounce" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">
                      Siap Dipasang ke HP Android Anda
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto">
                      Klik tombol di bawah untuk menambahkan BantuTetangga langsung ke daftar aplikasi &amp; layar utama ponsel Anda.
                    </p>
                  </div>
                  <button
                    id="direct-pwa-install-btn"
                    onClick={handleNativeInstall}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-sm shadow-md shadow-emerald-700/25 flex items-center justify-center gap-2 cursor-pointer active:scale-98 transition-all"
                  >
                    <Smartphone className="w-4 h-4" />
                    Pasang Sekarang di Android (1-Klik)
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div className="text-xs">
                      <h4 className="font-bold text-slate-900 text-sm">
                        Instalasi Android Resmi via Browser
                      </h4>
                      <p className="text-slate-600 mt-1">
                        Aplikasi ini menggunakan teknologi <strong>Progressive Web App (PWA WebAPK)</strong> resmi dari Google. Tanpa perlu download APK manual yang berisiko, aplikasi langsung dipasang dengan aman melalui browser Chrome/Edge ponsel Anda.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 flex flex-col sm:flex-row gap-2">
                    <button
                      id="copy-link-install-btn"
                      onClick={handleCopyLink}
                      className="flex-1 py-2 px-3 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copied ? 'Tautan Berhasil Disalin!' : 'Salin Tautan Aplikasi'}
                    </button>
                    <button
                      id="view-guide-btn"
                      onClick={() => setActiveTab('guide')}
                      className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Lihat 3 Langkah Pasang</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Keunggulan Versi Android */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
                  Keunggulan Versi Aplikasi Android:
                </h4>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2">
                    <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div className="text-[11px]">
                      <strong className="block text-slate-900 font-bold">Ringan &amp; Instan</strong>
                      Ukuran hanya ~2MB, hemat RAM &amp; memori HP.
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="text-[11px]">
                      <strong className="block text-slate-900 font-bold">Aman &amp; Terverifikasi</strong>
                      Bebas virus malware APK pihak ketiga.
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2">
                    <Wifi className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <div className="text-[11px]">
                      <strong className="block text-slate-900 font-bold">Bisa Akses Offline</strong>
                      Cache offline otomatis untuk data penting.
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2">
                    <Bell className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div className="text-[11px]">
                      <strong className="block text-slate-900 font-bold">Layar Penuh Standalone</strong>
                      Tanpa address bar browser, mirip aplikasi native Play Store.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANUAL GUIDE (Chrome Android, Samsung, iOS) */}
          {activeTab === 'guide' && (
            <div className="space-y-3.5">
              <div className="text-xs text-slate-600">
                Ikuti petunjuk praktis sesuai peramban (browser) di smartphone Anda:
              </div>

              {/* Chrome / Edge / Android Browser */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">1</span>
                  <span>Google Chrome / Samsung Internet (Android)</span>
                </div>
                <div className="space-y-2 text-xs text-slate-600 pl-7">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-800">A.</span>
                    <span>Buka halaman ini di <strong>Google Chrome</strong> pada HP Android Anda.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-800">B.</span>
                    <span>
                      Ketuk tombol <strong>Menu Titik Tiga (<MoreVertical className="w-3.5 h-3.5 inline text-slate-800" />)</strong> di pojok kanan atas browser.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-800">C.</span>
                    <span>
                      Pilih menu <strong className="text-emerald-800 font-bold">"Instal Aplikasi"</strong> atau <strong className="text-emerald-800 font-bold">"Tambahkan ke Layar Utama"</strong>.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-800">D.</span>
                    <span>Ketuk <strong>Instal</strong>. Ikon BantuTetangga langsung hadir di launcher HP Anda!</span>
                  </div>
                </div>
              </div>

              {/* iOS Safari Guide (if accessing from iPhone) */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <span className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center text-[10px]">2</span>
                  <span>Safari (Khusus iPhone / iPad iOS)</span>
                </div>
                <div className="space-y-2 text-xs text-slate-600 pl-7">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-800">A.</span>
                    <span>
                      Ketuk tombol <strong>Bagikan (Share <Share2 className="w-3.5 h-3.5 inline text-slate-800" />)</strong> di bilah navigasi bawah Safari.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-800">B.</span>
                    <span>
                      Gulir ke bawah dan ketuk <strong>"Tambah ke Layar Utama" (Add to Home Screen)</strong>.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-slate-800">C.</span>
                    <span>Ketuk <strong>Tambah</strong> di pojok kanan atas. Selesai!</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: QR CODE & SHARE LINK */}
          {activeTab === 'qr' && (
            <div className="text-center space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 inline-block mx-auto">
                {/* SVG QR Code Illustration */}
                <div className="w-44 h-44 bg-white p-3 rounded-lg shadow-sm border border-slate-200 flex flex-col items-center justify-center relative">
                  <QrCode className="w-36 h-36 text-slate-800" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md">
                      <Smartphone className="w-4 h-4" />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 font-medium">
                  Arahkan kamera HP Android Anda ke layar
                </p>
              </div>

              <div className="space-y-2 max-w-sm mx-auto">
                <div className="text-xs font-semibold text-slate-700">
                  Atau buka tautan langsung di browser ponsel:
                </div>
                <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                  <input
                    type="text"
                    readOnly
                    value={currentUrl}
                    className="bg-transparent flex-1 text-slate-600 outline-none text-[11px] truncate select-all"
                  />
                  <button
                    id="copy-qr-url-btn"
                    onClick={handleCopyLink}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] shrink-0 hover:bg-emerald-700 transition cursor-pointer"
                  >
                    {copied ? 'Tersalin!' : 'Salin'}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Resmi &amp; Bebas Iklan Spam</span>
          </div>
          <button
            id="close-modal-bottom-btn"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 font-semibold text-slate-700 transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
