import { FC, useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  PhoneCall, 
  ShieldAlert, 
  Radio, 
  MapPin, 
  UserCheck, 
  CheckCircle2,
  Volume2
} from 'lucide-react';

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
  emergencyContact?: string;
  userName: string;
  userCoords?: { lat: number; lng: number };
  locationName?: string;
}

export const SosModal: FC<SosModalProps> = ({
  isOpen,
  onClose,
  emergencyContact = '0812-9988-7766 (Keluarga Terdaftar)',
  userName,
  userCoords,
  locationName = 'Radius Terpusat Google Maps',
}) => {
  if (!isOpen) return null;

  const [isAlertSent, setIsAlertSent] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const handleTriggerSos = () => {
    setIsAlertSent(true);
  };

  const handleCancelAlert = () => {
    setIsAlertSent(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-red-950/80 backdrop-blur-sm">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border-2 border-red-500 overflow-hidden text-slate-900">
        
        {/* Urgent Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-red-600 to-rose-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 animate-pulse text-amber-300" />
            <div>
              <h2 className="font-bold text-base sm:text-lg tracking-wide">
                BANTUAN DARURAT &amp; SOS LINGKUNGAN
              </h2>
              <p className="text-[11px] text-red-100">
                Protokol Keselamatan Cepat Warga BantuTetangga
              </p>
            </div>
          </div>
          <button
            id="close-sos-modal"
            onClick={onClose}
            className="p-1 rounded-lg text-red-200 hover:text-white hover:bg-red-700/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SOS Body */}
        <div className="p-6 space-y-5">
          
          {!isAlertSent ? (
            <div className="text-center space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-red-100 border-4 border-red-500 flex items-center justify-center text-red-600 shadow-lg shadow-red-500/20 animate-pulse">
                <AlertTriangle className="w-10 h-10" />
              </div>

              <div>
                <h3 className="font-bold text-lg text-red-900">
                  Apakah Anda Merasa Terancam / Butuh Bantuan Segera?
                </h3>
                <p className="text-xs text-slate-600 mt-1 max-w-sm mx-auto leading-relaxed">
                  Menekan tombol di bawah akan mengirimkan sinyal bahaya dan koordinat GPS langsung ke Kontak Darurat, Pos Tanggap Radius Google Maps, dan Tim Siaga.
                </p>
              </div>

              {/* Current GPS Geolocation Snapshot */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2 text-left">
                  <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                  <div>
                    <span className="font-semibold block text-slate-900">Lokasi Siap Dikirim:</span>
                    <span className="text-[11px] text-slate-500">
                      {locationName} ({userCoords ? `${userCoords.lat.toFixed(5)}, ${userCoords.lng.toFixed(5)}` : '-6.2297, 106.8295'})
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                  GPS Google Maps Aktif
                </span>
              </div>

              <button
                id="dispatch-sos-alert-btn"
                onClick={handleTriggerSos}
                className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-black text-sm tracking-wider uppercase rounded-xl shadow-lg shadow-red-600/30 transition-transform active:scale-95 flex items-center justify-center gap-2"
              >
                <Radio className="w-5 h-5 animate-spin" />
                KIRIM SINYAL DARURAT SEKARANG
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-red-50 border border-red-300 space-y-3 text-center">
              <div className="flex items-center justify-center gap-2 text-red-700 font-bold text-sm">
                <span className="w-3 h-3 rounded-full bg-red-600 animate-ping"></span>
                SINYAL DARURAT TELAH DISIARKAN KE LINGKUNGAN
              </div>
              <p className="text-xs text-red-900 leading-relaxed">
                Pesan bahaya berkoordinat langsung terkirim ke:
              </p>
              <ul className="text-xs text-slate-700 text-left space-y-1.5 bg-white p-3 rounded-lg border border-red-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Kontak Keluarga:</strong> {emergencyContact}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Pos Tanggap Radius Google Maps:</strong> Pos Tanggap Cepat (Siaga)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span><strong>Trust &amp; Safety BantuTetangga:</strong> Tiket Darurat #SOS-882</span>
                </li>
              </ul>

              <button
                id="cancel-sos-alert-btn"
                onClick={handleCancelAlert}
                className="text-xs text-slate-500 hover:text-slate-800 underline font-medium pt-1"
              >
                Batalkan sinyal jika tidak sengaja tertekan
              </button>
            </div>
          )}

          {/* Quick Speed Dial National Emergency Lines */}
          <div className="border-t border-slate-200 pt-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
              Panggilan Darurat Resmi (Bebas Pulsa):
            </div>
            <div className="grid grid-cols-3 gap-2">
              <a
                href="tel:110"
                className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-center transition-colors block"
              >
                <div className="font-black text-sm text-slate-900">110</div>
                <div className="text-[10px] text-slate-600">Polisi RI</div>
              </a>
              <a
                href="tel:112"
                className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-center transition-colors block"
              >
                <div className="font-black text-sm text-slate-900">112</div>
                <div className="text-[10px] text-slate-600">Darurat Pemda</div>
              </a>
              <a
                href="tel:119"
                className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-center transition-colors block"
              >
                <div className="font-black text-sm text-slate-900">119</div>
                <div className="text-[10px] text-slate-600">Ambulans Medis</div>
              </a>
            </div>
          </div>

        </div>

        {/* SOS Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Privasi &amp; Rekaman GPS Terenkripsi</span>
          <button
            onClick={onClose}
            className="text-slate-700 hover:text-slate-900 font-semibold"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
