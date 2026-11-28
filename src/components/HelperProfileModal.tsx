import { FC } from 'react';
import { 
  X, 
  ShieldCheck, 
  Star, 
  MapPin, 
  CheckCircle2, 
  Wrench, 
  HeartHandshake, 
  Clock, 
  MessageCircle,
  Award,
  ChevronRight,
  Sparkles,
  Lock,
  AlertTriangle
} from 'lucide-react';
import { UserProfile } from '../types';
import { calculateTrustScore } from '../utils/trustScore';

interface HelperProfileModalProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onStartChat?: (userName: string) => void;
  onOpenTrustScore?: (user: UserProfile) => void;
}

export const HelperProfileModal: FC<HelperProfileModalProps> = ({
  user,
  isOpen,
  onClose,
  onStartChat,
  onOpenTrustScore,
}) => {
  if (!isOpen || !user) return null;

  const trust = calculateTrustScore(user);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto">
        
        {/* Cover Header */}
        <div className="h-24 bg-gradient-to-r from-emerald-600 via-teal-700 to-slate-900 relative p-4 flex items-start justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 text-white backdrop-blur-xs border border-white/20 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-amber-300" />
            Profil Warga • Level {trust.level}
          </span>
          <button
            id="close-profile-modal"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Card Main */}
        <div className="px-6 pb-6 pt-0 -mt-10 space-y-4 overflow-y-auto flex-1 text-slate-800">
          
          <div className="flex items-end justify-between">
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
                referrerPolicy="no-referrer"
              />
              {user.idVerified && (
                <span className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-1 rounded-full shadow" title="e-KTP & Liveness Terverifikasi">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            <div className="text-right">
              <div className="flex items-center gap-1 justify-end font-bold text-amber-600 text-sm">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{user.rating}</span>
                <span className="text-slate-400 font-normal text-xs">({user.reviewCount} ulasan)</span>
              </div>
              <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                {user.completedTasks} Tugas Selesai
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">{user.name}</h2>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${trust.level === 2 ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-800 border border-amber-300'}`}>
                Level {trust.level} {trust.level === 2 ? 'Terverifikasi' : 'Pengamat'}
              </span>
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>{user.neighborhood}</span>
              <span>•</span>
              <span className="text-emerald-700 font-medium">Radius {user.distanceKm} km</span>
            </div>
          </div>

          {/* PROMINENT TRUST SCORE SYSTEM CARD (User Request Feature) */}
          <div 
            onClick={() => onOpenTrustScore?.(user)}
            className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50 border border-emerald-200/90 shadow-2xs hover:border-emerald-400 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-xs group-hover:scale-105 transition-transform">
                  {trust.totalScore}
                </div>
                <div>
                  <div className="font-extrabold text-xs text-slate-900 flex items-center gap-1">
                    <span>Trust Score: {trust.totalScore}/100</span>
                    {trust.totalScore >= 80 && <Sparkles className="w-3.5 h-3.5 text-amber-500" />}
                  </div>
                  <div className="text-[11px] font-bold text-emerald-700">
                    {trust.tierLabel}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 group-hover:text-emerald-800">
                <span>Rincian</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-200/80 rounded-full h-2 overflow-hidden mb-2">
              <div
                className={`h-full rounded-full transition-all duration-700 ${trust.totalScore >= 80 ? 'bg-emerald-500' : trust.totalScore >= 60 ? 'bg-teal-500' : trust.totalScore >= 40 ? 'bg-amber-500' : 'bg-rose-500'}`}
                style={{ width: `${trust.totalScore}%` }}
              />
            </div>

            {/* Quick privileges indicators */}
            <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-600 pt-1">
              <span className={`flex items-center gap-1 ${trust.rules.canEnterHouseAndElderly ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                {trust.rules.canEnterHouseAndElderly ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Lock className="w-3 h-3 text-slate-400" />}
                Masuk Rumah &amp; Lansia (≥40)
              </span>
              <span className={`flex items-center gap-1 ${trust.rules.canAcceptHighBudget ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                {trust.rules.canAcceptHighBudget ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Lock className="w-3 h-3 text-slate-400" />}
                Tugas &gt; Rp 100rb (≥60)
              </span>
            </div>
          </div>

          {/* Badges List */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>Badge Reputasi:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {trust.badges.map((badge, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-slate-800 border border-amber-200/90 flex items-center gap-1"
                >
                  <Award className="w-3 h-3 text-amber-600" />
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Bio */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
            {user.bio}
          </div>

          {/* Skills & Services */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              Keahlian &amp; Bantuan yang Ditawarkan:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {user.skills.map((skill, i) => (
                <span
                  key={i}
                  className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Hourly Rate & Trust Meta */}
          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between text-xs text-emerald-950">
            <div>
              <span className="text-[11px] text-emerald-800 block">Tarif Referensi:</span>
              <span className="font-bold text-sm text-slate-900">
                {user.hourlyRate ? `Rp ${user.hourlyRate.toLocaleString('id-ID')} / jam` : 'Kesepakatan Ramah'}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-emerald-800 block">Bergabung Sejak:</span>
              <span className="font-medium text-slate-700">{user.memberSince}</span>
            </div>
          </div>

          {/* Action */}
          {onStartChat && (
            <button
              id="profile-start-chat-btn"
              onClick={() => {
                onStartChat(user.name);
                onClose();
              }}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              Mulai Chat Pribadi dengan {user.name.split(' ')[0]}
            </button>
          )}

        </div>
      </div>
    </div>
  );
};
