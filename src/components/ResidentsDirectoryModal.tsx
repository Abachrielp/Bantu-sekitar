import React, { useState } from 'react';
import {
  X,
  Users,
  ShieldCheck,
  Search,
  MapPin,
  Phone,
  Calendar,
  CheckCircle2,
  Wrench,
  Home,
  UserPlus,
  LogIn
} from 'lucide-react';
import { RegisteredResident, UserProfile } from '../types';
import { getStoredResidents } from '../data/residentData';
import { calculateTrustScore } from '../utils/trustScore';

interface ResidentsDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  residents?: RegisteredResident[];
  currentUser?: UserProfile;
  onSelectUserToLogin?: (resident: RegisteredResident) => void;
  onSelectResident?: (resident: RegisteredResident) => void;
  onOpenRegister: () => void;
}

export const ResidentsDirectoryModal: React.FC<ResidentsDirectoryModalProps> = ({
  isOpen,
  onClose,
  residents,
  currentUser,
  onSelectUserToLogin,
  onSelectResident,
  onOpenRegister,
}) => {
  if (!isOpen) return null;

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'requester' | 'helper' | 'both'>('all');

  // Safely fallback to stored residents if not passed via props
  const residentList: RegisteredResident[] = (residents && Array.isArray(residents) && residents.length > 0) 
    ? residents 
    : getStoredResidents();

  const filteredResidents = (residentList || []).filter((r) => {
    const matchesSearch =
      (r.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.neighborhood || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.skills || []).some((s) => (s || '').toLowerCase().includes(search.toLowerCase()));

    if (!matchesSearch) return false;
    if (filterType === 'all') return true;
    return r.userType === filterType;
  });

  const totalHelpers = (residentList || []).filter((r) => r.userType === 'helper' || r.userType === 'both').length;
  const totalRequesters = (residentList || []).filter((r) => r.userType === 'requester' || r.userType === 'both').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div 
        id="residents-directory-modal"
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-5 sm:p-6 relative">
          <button
            id="close-directory-modal-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Tutup Direktori"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>Transparansi &amp; Akuntabilitas Lingkungan</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-300" />
            Direktori Pengguna Jaringan Radius Google Maps
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-xl leading-relaxed">
            Seluruh pengguna di platform BantuTetangga wajib terdata demi ketenangan dan keamanan bersama. Berikut daftar warga yang telah memiliki akses aktif.
          </p>

          {/* Quick Stats Summary */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4 pt-3 border-t border-emerald-700/60 text-center">
            <div className="bg-white/10 rounded-xl p-2 sm:p-2.5 backdrop-blur-xs">
              <div className="text-base sm:text-xl font-black text-white">{residentList.length}</div>
              <div className="text-[10px] sm:text-xs text-emerald-200 font-medium">Warga Terdata</div>
            </div>
            <div className="bg-white/10 rounded-xl p-2 sm:p-2.5 backdrop-blur-xs">
              <div className="text-base sm:text-xl font-black text-teal-200">{totalHelpers}</div>
              <div className="text-[10px] sm:text-xs text-teal-200 font-medium">Mitra Penolong</div>
            </div>
            <div className="bg-white/10 rounded-xl p-2 sm:p-2.5 backdrop-blur-xs">
              <div className="text-base sm:text-xl font-black text-emerald-300">100%</div>
              <div className="text-[10px] sm:text-xs text-emerald-200 font-medium">e-KTP Terverifikasi</div>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, keahlian, atau titik lokasi..."
              className="w-full pl-9 pr-3 py-1.5 bg-white rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterType === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Semua ({residentList.length})
            </button>
            <button
              onClick={() => setFilterType('helper')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterType === 'helper'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Mitra Penolong
            </button>
            <button
              onClick={() => setFilterType('requester')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                filterType === 'requester'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              Pencari Bantuan
            </button>
          </div>
        </div>

        {/* Residents List */}
        <div className="p-4 sm:p-6 max-h-[50vh] overflow-y-auto space-y-3">
          {filteredResidents.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              Tidak ada warga terdaftar yang sesuai dengan kata kunci pencarian.
            </div>
          ) : (
            filteredResidents.map((resident) => {
              const isCurrent = !!currentUser?.id && currentUser.id === resident.id;
              return (
                <div
                  key={resident.id}
                  id={`resident-card-${resident.id}`}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img
                        src={resident.avatar}
                        alt={resident.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                      {resident.idVerified && (
                        <span className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-0.5 rounded-full shadow-xs">
                          <CheckCircle2 className="w-3 h-3" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-900 text-sm">{resident.name}</span>
                        {(() => {
                          const rTrust = calculateTrustScore(resident);
                          return (
                            <>
                              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold border ${rTrust.level === 2 ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300'}`}>
                                Lvl {rTrust.level}
                              </span>
                              <span className="px-1.5 py-0.2 rounded-md bg-emerald-100/90 text-emerald-900 text-[10px] font-black border border-emerald-300 flex items-center gap-0.5" title="Skor Kepercayaan">
                                <ShieldCheck className="w-3 h-3 text-emerald-600 inline" />
                                <span>Skor {rTrust.totalScore}</span>
                              </span>
                            </>
                          );
                        })()}
                        {isCurrent && (
                          <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold border border-emerald-300">
                            Akun Anda Saat Ini
                          </span>
                        )}
                        <span className={`px-2 py-0.2 rounded-full text-[10px] font-bold border ${
                          resident.userType === 'helper'
                            ? 'bg-teal-50 text-teal-800 border-teal-200'
                            : resident.userType === 'requester'
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}>
                          {resident.userType === 'helper'
                            ? 'Mitra Penolong'
                            : resident.userType === 'requester'
                            ? 'Pencari Bantuan'
                            : 'Warga Fleksibel'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-slate-500 text-[11px] mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>{resident.houseNumber || resident.neighborhood}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{resident.phone || '0812-xxxx-xxxx'}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>Terdata: {resident.registeredAt || resident.memberSince}</span>
                        </span>
                      </div>

                      {/* Skills Tags */}
                      {resident.skills && resident.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {resident.skills.slice(0, 3).map((skill, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                          {resident.skills.length > 3 && (
                            <span className="text-[10px] text-slate-400 self-center">
                              +{resident.skills.length - 3} lainnya
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Switch to this user button (helpful for testing) */}
                  <div className="shrink-0 flex sm:flex-col items-end justify-center gap-1">
                    {!isCurrent ? (
                      <button
                        onClick={() => {
                          const callback = onSelectUserToLogin || onSelectResident;
                          if (callback) callback(resident);
                          onClose();
                        }}
                        className="w-full sm:w-auto px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-800 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 border border-slate-200 cursor-pointer active:scale-95"
                        title={`Masuk sebagai ${resident.name}`}
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Ganti ke Akun Ini</span>
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Aktif
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 text-center sm:text-left">
            Data dilindungi enkripsi aman &amp; hanya diperuntukkan bagi koordinasi jangkauan radius Google Maps.
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenRegister();
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Daftarkan Warga Baru</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
