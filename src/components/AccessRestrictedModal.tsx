import React from 'react';
import {
  X,
  Lock,
  ShieldCheck,
  UserPlus,
  LogIn,
  Users,
  Compass,
  Wrench,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

interface AccessRestrictedModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionType: 'create_task' | 'open_service' | 'apply_task' | 'wallet_escrow' | 'chat';
  onOpenRegister: () => void;
  onOpenLogin: () => void;
  onOpenDirectory: () => void;
}

export const AccessRestrictedModal: React.FC<AccessRestrictedModalProps> = ({
  isOpen,
  onClose,
  actionType,
  onOpenRegister,
  onOpenLogin,
  onOpenDirectory,
}) => {
  if (!isOpen) return null;

  const getActionDetails = () => {
    switch (actionType) {
      case 'create_task':
        return {
          title: 'Akses Mencari Bantuan Terkunci',
          badge: 'Khusus Warga Terdaftar',
          icon: Compass,
          desc: 'Untuk memposting tugas rumah atau meminta bantuan teman ngobrol santai, Anda harus mendaftar sebagai warga terverifikasi dalam jaringan radius Google Maps.',
          reason: 'Menghindari postingan fiktif dan memastikan seluruh requester dapat dipertanggungjawabkan melalui nomor kontak & verifikasi lokasi GPS nyata.',
        };
      case 'open_service':
        return {
          title: 'Akses Buka Jasa & Menolong Terkunci',
          badge: 'Wajib Terdata Sebagai Mitra',
          icon: Wrench,
          desc: 'Untuk membuka jasa, menerima tugas gotong royong, dan mendapatkan penghasilan dari tetangga, Anda wajib terdata dalam direktori warga.',
          reason: 'Setiap mitra penolong wajib terverifikasi identitasnya demi kenyamanan dan keselamatan warga yang menerima bantuan di rumah.',
        };
      case 'apply_task':
        return {
          title: 'Daftar Terlebih Dahulu Untuk Membantu',
          badge: 'Akses Pelamar Terkunci',
          icon: Wrench,
          desc: 'Anda belum terdaftar sebagai warga di platform BantuTetangga. Hanya warga terdata yang diperbolehkan melamar tugas ini.',
          reason: 'Dana escrow requester dilindungi dengan jaminan akuntabilitas mitra penolong beridentitas jelas di lingkungan.',
        };
      case 'wallet_escrow':
        return {
          title: 'Dompet Escrow Memerlukan Akun Terdata',
          badge: 'Rekening Bersama Aman',
          icon: Lock,
          desc: 'Fitur dompet dan pencairan saldo rekening bersama hanya dapat diakses oleh warga yang telah terdaftar resmi.',
          reason: 'Perlindungan keuangan dan audit transaksi gotong royong mensyaratkan akun beridentitas jelas.',
        };
      case 'chat':
        return {
          title: 'Komunikasi Chat Khusus Warga Terdaftar',
          badge: 'Privasi & Etika Komunitas',
          icon: ShieldCheck,
          desc: 'Pesan langsung antar warga hanya dapat dikirim jika Anda telah terdaftar dalam komunitas.',
          reason: 'Mencegah spam, pelecehan, dan menjaga etika interaksi rukun tetangga.',
        };
    }
  };

  const details = getActionDetails();
  const IconComponent = details.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="access-restricted-dialog"
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Header with decorative lock */}
        <div className="bg-gradient-to-br from-amber-600 via-amber-700 to-slate-900 text-white p-5 sm:p-6 text-center relative overflow-hidden">
          <button
            id="close-restricted-modal-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shadow-inner">
            <Lock className="w-7 h-7 text-amber-200" />
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-amber-100 text-[11px] font-bold uppercase tracking-wider mb-2">
            <AlertTriangle className="w-3 h-3 text-amber-300" />
            {details.badge}
          </span>

          <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
            {details.title}
          </h2>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {details.desc}
          </p>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 text-xs leading-relaxed flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800 font-semibold block mb-0.5">Mengapa Harus Terdata?</strong>
              {details.reason}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 space-y-2.5">
            <button
              id="restricted-register-btn"
              onClick={() => {
                onClose();
                onOpenRegister();
              }}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-700/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Daftar Warga Sekarang (Gratis &amp; Cepat)</span>
            </button>

            <button
              id="restricted-login-btn"
              onClick={() => {
                onClose();
                onOpenLogin();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
            >
              <LogIn className="w-4 h-4 text-slate-600" />
              <span>Sudah Terdaftar? Masuk / Pilih Akun</span>
            </button>

            <button
              id="restricted-directory-btn"
              onClick={() => {
                onClose();
                onOpenDirectory();
              }}
              className="w-full py-2 text-center text-xs font-semibold text-emerald-700 hover:underline flex items-center justify-center gap-1 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Lihat Buku Data Warga Terdaftar Lingkungan</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
