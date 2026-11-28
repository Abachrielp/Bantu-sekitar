import { FC } from 'react';
import { 
  X, 
  ShieldCheck, 
  Coffee, 
  AlertTriangle, 
  Lock, 
  Users, 
  CheckCircle2, 
  Scale
} from 'lucide-react';
import { SAFETY_COMMUNITY_GUIDELINES } from '../data/initialData';

interface CommunityGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommunityGuidelinesModal: FC<CommunityGuidelinesModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base">
                Panduan Komunitas &amp; Etika Lingkungan
              </h2>
              <p className="text-xs text-slate-500">
                Pilar rasa aman gotong royong dan silaturahmi tetangga
              </p>
            </div>
          </div>
          <button
            id="close-guidelines-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 text-slate-800 text-xs leading-relaxed">
          
          {/* Highlighted Warning for Companionship */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 space-y-1.5">
            <div className="font-bold text-sm text-amber-900 flex items-center gap-2">
              <Coffee className="w-4 h-4 text-amber-700" />
              Protokol Khusus Layanan Companionship (Teman Ngobrol)
            </div>
            <p className="text-[11px] text-amber-900/90 leading-relaxed">
              Jasa &ldquo;Teman Ngopi / Ngobrol&rdquo; dibuat murni untuk mengatasi epidemi kesepian dan burnout sosial. 
              <strong>WAJIB bertemu di tempat publik yang ramai dan terbuka</strong> (kafe, kedai kopi, food court, atau taman publik terbuka dalam radius Google Maps). Dilarang keras menyetujui pertemuan di ruang privat tertutup (kamar kost, hotel, apartemen tertutup).
            </p>
          </div>

          {/* Zero Tolerance Policy */}
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 space-y-1.5">
            <div className="font-bold text-sm text-rose-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              Kebijakan Tanpa Toleransi (Zero Tolerance)
            </div>
            <p className="text-[11px] text-rose-900/90 leading-relaxed">
              Segala bentuk pelecehan verbal, permintaan tindakan tidak etis / asusila, kekerasan, maupun diskriminasi SARA akan berakibat pada <strong>pemblokiran akun dan e-KTP permanen</strong> serta pelaporan data biometrik ke pihak kepolisian.
            </p>
          </div>

          {/* Core Guidelines List */}
          <div className="space-y-3 pt-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              5 Prinsip Utama BantuTetangga
            </h3>

            {SAFETY_COMMUNITY_GUIDELINES.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 mb-0.5">{item.title}</div>
                  <p className="text-[11px] text-slate-600">{item.description}</p>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
          <span className="text-emerald-700 font-medium flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Warga Kompak, Lingkungan Aman
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
          >
            Saya Mengerti &amp; Setuju
          </button>
        </div>

      </div>
    </div>
  );
};
