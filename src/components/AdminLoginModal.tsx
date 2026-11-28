import React, { useState } from 'react';
import { ShieldCheck, X, KeyRound, ArrowRight, ShieldAlert, Eye, EyeOff, RotateCcw } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  correctPin: string;
  onSuccess: () => void;
  onResetToDefaultPin?: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  correctPin,
  onSuccess,
  onResetToDefaultPin,
}) => {
  if (!isOpen) return null;

  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const isDefaultPassword = (correctPin || '').trim() === '1234';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === correctPin.trim()) {
      setError(false);
      setPin('');
      setResetMessage(null);
      onSuccess();
    } else {
      setError(true);
    }
  };

  const handleQuickUnlock = () => {
    setPin(correctPin);
    setError(false);
    onSuccess();
  };

  const handleResetPassword = () => {
    if (onResetToDefaultPin) {
      onResetToDefaultPin();
      setPin('1234');
      setError(false);
      setResetMessage('Password telah di-reset ke password standar: 1234');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="admin-login-modal"
        className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 overflow-hidden"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-3 border border-amber-200 shadow-xs">
            <ShieldCheck className="w-7 h-7" />
          </div>

          <h3 className="text-lg font-black text-slate-900 tracking-tight">
            Akses Administrator & Koordinator Wilayah
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
            Masukkan Password / PIN Administrator untuk mengubah identitas aplikasi, data warga, tugas, atau mengganti password standar.
          </p>

          <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700">
            <span>Status:</span>
            {isDefaultPassword ? (
              <span className="text-amber-700 font-bold">Password Standar Demo (1234)</span>
            ) : (
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Password Kustom Aktif (Dirahasiakan)
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Password / PIN Administrator
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                maxLength={32}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError(false);
                  setResetMessage(null);
                }}
                placeholder="Masukkan Password / PIN..."
                autoFocus
                className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-center tracking-wider text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <div className="mt-1.5 p-2 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-700 font-medium flex items-start gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <div>
                  <p className="font-bold">Password salah!</p>
                  <p className="text-[10px] text-rose-600 mt-0.5">
                    {isDefaultPassword 
                      ? 'Password standar adalah "1234". Anda dapat menggantinya setelah login di menu Admin.'
                      : 'Password tidak sesuai. Silakan masukkan password rahasia Administrator Anda.'}
                  </p>
                </div>
              </div>
            )}

            {resetMessage && (
              <p className="text-[11px] text-emerald-700 font-semibold mt-1.5 p-2 bg-emerald-50 rounded-lg border border-emerald-200 text-center">
                {resetMessage}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <span>Buka Panel Administrator</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {isDefaultPassword ? (
              <button
                type="button"
                onClick={handleQuickUnlock}
                className="w-full py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Masuk Cepat (Password Standar: 1234)</span>
              </button>
            ) : (
              onResetToDefaultPin && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset password Administrator kembali ke password standar "1234"?')) {
                      handleResetPassword();
                    }
                  }}
                  className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Lupa Password? Reset ke Standar (1234)</span>
                </button>
              )
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
