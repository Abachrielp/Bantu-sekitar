import React, { FC } from 'react';
import { 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  ArrowRight, 
  Lock, 
  MapPin, 
  Clock, 
  Wrench, 
  Coffee, 
  Heart, 
  Leaf, 
  Package, 
  Laptop, 
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  Award
} from 'lucide-react';
import { TaskItem, UserProfile, TaskCategory, TaskAIRecommendation } from '../types';

interface RecommendedTasksSectionProps {
  recommendedList: Array<{ task: TaskItem; rec: TaskAIRecommendation }>;
  currentUser: UserProfile;
  overallSummary: string;
  isLoading: boolean;
  isRefreshing: boolean;
  source: string;
  onRefresh: () => void;
  onSelectTask: (task: TaskItem) => void;
}

export const RecommendedTasksSection: FC<RecommendedTasksSectionProps> = ({
  recommendedList,
  currentUser,
  overallSummary,
  isLoading,
  isRefreshing,
  source,
  onRefresh,
  onSelectTask,
}) => {
  // Category icon helper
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

  return (
    <section 
      id="recommended-for-you-section" 
      aria-label="Tugas yang Direkomendasikan AI"
      className="mb-8 rounded-3xl bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white p-5 sm:p-7 shadow-xl shadow-emerald-950/20 border border-emerald-500/30 relative overflow-hidden"
    >
      {/* Decorative ambient gradients */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-20 w-60 h-60 rounded-full bg-teal-500/10 blur-2xl pointer-events-none" />

      {/* Header Bar */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-emerald-800/40">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
              <span>AI Matchmaking</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800/80 text-slate-300 text-[11px] font-medium border border-slate-700/80">
              <BrainCircuit className="w-3 h-3 text-teal-400" />
              <span>
                {source.includes('gemini-3.1-flash-lite')
                  ? 'Gemini 3.1 Flash-Lite'
                  : source.includes('gemini')
                  ? 'Gemini 3.8 Flash'
                  : 'Analisis Pintar'}
              </span>
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Direkomendasikan Khusus Untuk Anda</span>
            <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
              {recommendedList.length} Tugas Cocok
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 max-w-2xl leading-relaxed">
            {overallSummary || 
              `Diprioritaskan otomatis berdasarkan profil keahlian (${currentUser.skills.slice(0, 2).join(', ')}) serta riwayat tugas sukses Anda.`}
          </p>
        </div>

        {/* Action button: Refresh AI recommendations */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            id="refresh-ai-recommendations-btn"
            onClick={onRefresh}
            disabled={isRefreshing || isLoading}
            className="px-3.5 py-2 bg-emerald-600/80 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl border border-emerald-400/40 transition-all flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50 active:scale-95"
            title="Analisis ulang tugas dengan AI Gemini"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-200' : ''}`} />
            <span>{isRefreshing ? 'Menganalisis...' : 'Segarkan Rekomendasi'}</span>
          </button>
        </div>
      </div>

      {/* Profiling Basis Pills (Transparency: What is the AI using?) */}
      <div className="relative z-10 pt-3 pb-4 flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-emerald-200/70 text-[11px] font-medium flex items-center gap-1 mr-1">
          <Award className="w-3 h-3 text-emerald-400" />
          Dasar Pencocokan:
        </span>
        {currentUser.skills.map((skill, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-900/60 text-emerald-200 text-[11px] font-medium border border-emerald-700/60"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            Keahlian: {skill}
          </span>
        ))}
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-teal-900/50 text-teal-200 text-[11px] font-medium border border-teal-700/60">
          <TrendingUp className="w-3 h-3 text-teal-300" />
          Riwayat Sukses Komunitas
        </span>
      </div>

      {/* Recommended Task Cards Slider / Grid */}
      <div className="relative z-10">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-slate-800/60 rounded-2xl p-5 border border-slate-700/60 animate-pulse space-y-3"
              >
                <div className="flex justify-between items-center">
                  <div className="w-24 h-4 bg-slate-700 rounded"></div>
                  <div className="w-16 h-4 bg-slate-700 rounded"></div>
                </div>
                <div className="w-3/4 h-5 bg-slate-700 rounded"></div>
                <div className="w-full h-12 bg-slate-700/60 rounded-xl"></div>
                <div className="w-1/2 h-4 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : recommendedList.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-800/40 border border-emerald-800/30 text-center space-y-2">
            <Sparkles className="w-8 h-8 text-emerald-400 mx-auto opacity-60" />
            <p className="text-sm font-semibold text-slate-200">
              Belum ada tugas terbuka yang sangat cocok saat ini.
            </p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Periksa kembali nanti saat tetangga memposting tugas baru, atau jelajahi semua daftar tugas di bawah.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedList.slice(0, 3).map(({ task, rec }) => (
              <div
                key={task.id}
                id={`recommended-task-${task.id}`}
                onClick={() => onSelectTask(task)}
                className="group bg-slate-800/80 hover:bg-slate-800 rounded-2xl border border-emerald-500/40 hover:border-emerald-400 shadow-md hover:shadow-xl transition-all duration-200 flex flex-col justify-between cursor-pointer p-4 sm:p-5 relative overflow-hidden"
              >
                {/* Top Match Score & Priority Tag */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    {/* Match Score Badge */}
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-black">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      <span>{rec.matchScore}% Cocok</span>
                    </div>

                    {/* Priority Tag */}
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-200 border border-teal-400/30">
                      {rec.priorityTag}
                    </span>
                  </div>

                  {/* Task Category & Title */}
                  <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-semibold mb-1">
                    {getCategoryIcon(task.category)}
                    <span>{task.categoryLabel}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-400 font-normal">
                      {(task.distanceKm * 1000).toFixed(0)}m dari Anda
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-2 leading-snug">
                    {task.title}
                  </h3>

                  {/* AI Reasoning Callout Box */}
                  <div className="mt-3 p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/30 text-xs text-emerald-100/95 space-y-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>Alasan AI:</span>
                    </div>
                    <p className="text-[11px] leading-relaxed line-clamp-2">
                      {rec.matchReason}
                    </p>
                  </div>
                </div>

                {/* Bottom Card Footer: Budget & Action */}
                <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs text-slate-400 block">Imbalan Jasa</span>
                    <div className="text-base font-black text-emerald-300">
                      Rp {task.budget.toLocaleString('id-ID')}
                      {task.pricingType === 'hourly' && (
                        <span className="text-xs font-normal text-slate-400"> /jam</span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTask(task);
                    }}
                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition-all flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                  >
                    <span>Lihat &amp; Bantu</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
