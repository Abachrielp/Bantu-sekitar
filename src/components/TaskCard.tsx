import { FC } from 'react';
import { 
  Wrench, 
  Coffee, 
  Heart, 
  Leaf, 
  Package, 
  Laptop, 
  MapPin, 
  ShieldCheck, 
  Lock, 
  Clock, 
  Users, 
  ArrowRight,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { TaskItem, TaskCategory, TaskAIRecommendation } from '../types';

interface TaskCardProps {
  task: TaskItem;
  userMode: 'requester' | 'helper';
  currentUserId: string;
  aiRecommendation?: TaskAIRecommendation;
  onSelect: (task: TaskItem) => void;
  onApplyQuick?: (task: TaskItem) => void;
}

export const TaskCard: FC<TaskCardProps> = ({
  task,
  userMode,
  currentUserId,
  aiRecommendation,
  onSelect,
}) => {
  const isOwner = task.requesterId === currentUserId;
  const isAssignedToMe = task.helperId === currentUserId;

  // Icon mapping by category
  const getCategoryIcon = (category: TaskCategory) => {
    switch (category) {
      case 'home_repair':
        return <Wrench className="w-3.5 h-3.5" />;
      case 'companionship':
        return <Coffee className="w-3.5 h-3.5" />;
      case 'elderly_care':
        return <Heart className="w-3.5 h-3.5" />;
      case 'garden_cleaning':
        return <Leaf className="w-3.5 h-3.5" />;
      case 'heavy_lifting':
        return <Package className="w-3.5 h-3.5" />;
      case 'gadget_help':
        return <Laptop className="w-3.5 h-3.5" />;
      default:
        return <HelpCircle className="w-3.5 h-3.5" />;
    }
  };

  // Badge colors
  const getCategoryStyle = (category: TaskCategory) => {
    if (category === 'companionship' || category === 'elderly_care') {
      return 'bg-amber-50 text-amber-900 border-amber-200/80';
    }
    return 'bg-emerald-50 text-emerald-900 border-emerald-200/80';
  };

  // Status mapping
  const getStatusBadge = () => {
    switch (task.status) {
      case 'open':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
            Mencari Bantuan ({task.applicants.length} Pelamar)
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            <Lock className="w-3 h-3 text-amber-600" />
            Sedang Dikerjakan (Escrow Aman)
          </span>
        );
      case 'in_dispute':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 animate-pulse">
            <ShieldAlert className="w-3 h-3 text-rose-600" />
            Mediasi Sengketa (48 Jam)
          </span>
        );
      case 'pending_confirmation':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
            <Clock className="w-3 h-3 text-purple-600" />
            Menunggu Verifikasi Requester
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3 h-3 text-emerald-600" />
            Selesai & Escrow Cair
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div
      id={`task-card-${task.id}`}
      onClick={() => onSelect(task)}
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-500/80 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between"
    >
      {/* Optional AI Match Ribbon */}
      {aiRecommendation && aiRecommendation.matchScore >= 75 && (
        <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white px-3.5 py-1.5 text-[11px] font-bold flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-emerald-300" />
            <span>{aiRecommendation.matchScore}% Rekomendasi AI</span>
            <span className="opacity-60">•</span>
            <span className="font-semibold text-emerald-200">{aiRecommendation.priorityTag}</span>
          </div>
          <span className="text-[10px] font-medium text-emerald-100 truncate max-w-[140px]">
            {aiRecommendation.matchedSkillOrCategory}
          </span>
        </div>
      )}

      {/* Top Banner: Category & Security Requirements */}
      <div className="p-4 sm:p-5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border ${getCategoryStyle(task.category)}`}>
              {getCategoryIcon(task.category)}
              {task.categoryLabel}
            </span>

            {/* Crucial Safety Tag for Companionship */}
            {task.isPublicPlaceRequired && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300">
                <ShieldCheck className="w-3 h-3 text-amber-700" />
                Wajib Area Publik
              </span>
            )}

            {/* High-risk verification tag */}
            {task.isExpertRequired && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-teal-100 text-teal-900 border border-teal-300">
                <Wrench className="w-3 h-3 text-teal-700" />
                Perlu Badge Ahli
              </span>
            )}

            {/* Trust Score < 40 rule indicator (Masuk Rumah atau Menemani Lansia) */}
            {(task.category === 'home_repair' || task.category === 'elderly_care' || task.requiresInsideHouse) && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-100 text-amber-950 border border-amber-300/80 shadow-2xs" title="Tugas masuk ke rumah / mendampingi lansia mensyaratkan Trust Score minimal 40">
                <ShieldCheck className="w-3 h-3 text-amber-700" />
                Min. Trust Score 40
              </span>
            )}

            {/* Trust Score < 60 rule indicator (Honor > Rp 100.000) */}
            {task.budget > 100000 && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-950 border border-indigo-300/80 shadow-2xs" title="Tugas bernilai tinggi mensyaratkan Trust Score minimal 60">
                <ShieldCheck className="w-3 h-3 text-indigo-700" />
                Min. Trust Score 60
              </span>
            )}
          </div>

          <div>{getStatusBadge()}</div>
        </div>

        {/* Title & Preview Image */}
        <div className="flex gap-3 items-start justify-between">
          <div className="flex-1">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base group-hover:text-emerald-700 transition-colors line-clamp-2 leading-snug">
              {task.title}
            </h3>
            <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          </div>

          {task.photoUrl && (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-slate-100 relative">
              <img
                src={task.photoUrl}
                alt={task.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-1 right-1 bg-slate-900/80 text-white text-[9px] px-1 rounded font-medium">
                Foto
              </span>
            </div>
          )}
        </div>

        {/* Hyper-Local Location & Distance Metric */}
        <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-1 font-semibold text-emerald-800">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{(task.distanceKm * 1000).toFixed(0)} meter</span>
            <span className="text-slate-400 font-normal">
              (~{Math.ceil(task.distanceKm * 12)} mnt jalan kaki)
            </span>
          </div>
          <span className="text-slate-300">•</span>
          <div className="truncate max-w-[200px] text-slate-600">
            {task.locationName}
          </div>
          <span className="text-slate-300">•</span>
          <div className="flex items-center gap-1 text-slate-500 text-[11px]">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>{task.scheduledTime}</span>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Price, Escrow Protection & Action */}
      <div className="bg-slate-50/90 px-4 sm:px-5 py-3 border-t border-slate-100 flex items-center justify-between gap-3">
        {/* Price & Escrow Note */}
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-base sm:text-lg font-bold text-slate-900">
              Rp {task.budget.toLocaleString('id-ID')}
            </span>
            {task.pricingType === 'hourly' && (
              <span className="text-xs text-slate-500 font-medium">/ jam</span>
            )}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
            <Lock className="w-3 h-3 text-emerald-600" />
            <span>Dijamin Rekening Escrow</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2">
          {isOwner ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-white border border-emerald-300 px-3 py-1.5 rounded-lg shadow-2xs group-hover:bg-emerald-600 group-hover:text-white transition-all">
              Kelola Tugas Anda
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          ) : userMode === 'helper' ? (
            <button
              id={`apply-task-btn-${task.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(task);
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 px-3.5 py-1.5 rounded-lg shadow-sm transition-all"
            >
              Ajukan Bantuan
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs group-hover:border-slate-300 transition-all">
              Lihat Rincian
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
