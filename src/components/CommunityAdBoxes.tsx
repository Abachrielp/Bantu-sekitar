import React, { useState } from 'react';
import {
  Megaphone,
  Sparkles,
  MapPin,
  Star,
  CheckCircle2,
  MessageCircle,
  Tag,
  Info
} from 'lucide-react';

export const CommunityAdBoxes: React.FC = () => {
  const [adToast, setAdToast] = useState<string | null>(null);

  const handleAdClick = (businessName: string) => {
    setAdToast(`Membuka kontak UMKM warga: ${businessName}. Pengurus RT telah memverifikasi lapak ini.`);
    setTimeout(() => setAdToast(null), 3500);
  };

  return (
    <section 
      id="community-ad-slots-container" 
      aria-label="Papan Iklan UMKM & Sponsor Warga Lingkungan"
      className="mb-8 space-y-3"
    >
      {/* Header Label */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-700 border border-amber-300/60">
            <Megaphone className="w-4 h-4 text-amber-600" />
          </span>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>Ruang Iklan Warga &amp; UMKM Lingkungan</span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-extrabold border border-amber-300">
                2 Kotak Iklan Aktif
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Dukungan pemberdayaan usaha lokal warga dalam radius rukun tetangga terverifikasi
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-slate-400 font-semibold">
          <Info className="w-3 h-3 text-slate-400" />
          Iklan Terkurasi RT/RW
        </span>
      </div>

      {adToast && (
        <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-950 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{adToast}</span>
        </div>
      )}

      {/* The 2 Ad Boxes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* KOTAK IKLAN 1 */}
        <div
          id="ad-slot-1"
          className="group relative rounded-3xl bg-gradient-to-br from-amber-50 via-white to-orange-50/50 border border-amber-200/90 hover:border-amber-400 shadow-xs hover:shadow-md transition-all overflow-hidden p-4 sm:p-5 flex flex-col justify-between"
        >
          {/* Top Floating Badge */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500 text-white font-black text-[10px] tracking-wide shadow-xs uppercase">
              <Sparkles className="w-3 h-3" />
              Kotak Iklan #1
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md border border-amber-200">
              <Tag className="w-2.5 h-2.5" />
              Diskon Tetangga 15%
            </span>
          </div>

          <div className="flex gap-3 sm:gap-4 items-start">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-amber-200 shadow-2xs relative">
              <img
                src="https://images.unsplash.com/photo-1545173168-9f1947eebb7f?auto=format&fit=crop&w=400&q=80"
                alt="Laundry Berkah Melati"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1 rounded font-bold">
                UMKM RT 03
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-amber-900 transition-colors line-clamp-1">
                Berkah Laundry Kiloan &amp; Setrika Uap
              </h4>
              <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                Cuci bersih, wangi parfum premium, dan higienis. Layanan kilat 4 jam siap antar jemput bebas ongkir untuk warga sekitar.
              </p>
              
              <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px] text-slate-500">
                <span className="flex items-center gap-0.5 text-amber-700 font-bold">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  4.9 (42 Warga)
                </span>
                <span>•</span>
                <span className="flex items-center gap-0.5 text-slate-600">
                  <MapPin className="w-3 h-3 text-emerald-600" />
                  Jl. Mawar No. 14 (~350m)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-amber-200/60 flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-amber-900">
              Mulai Rp 7.000 / kg
            </span>

            <button
              type="button"
              id="cta-ad-slot-1"
              onClick={() => handleAdClick("Berkah Laundry Kiloan & Setrika Uap")}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-extrabold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Hubungi Lapak Warga</span>
            </button>
          </div>
        </div>

        {/* KOTAK IKLAN 2 */}
        <div
          id="ad-slot-2"
          className="group relative rounded-3xl bg-gradient-to-br from-teal-50 via-white to-emerald-50/50 border border-teal-200/90 hover:border-teal-400 shadow-xs hover:shadow-md transition-all overflow-hidden p-4 sm:p-5 flex flex-col justify-between"
        >
          {/* Top Floating Badge */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-600 text-white font-black text-[10px] tracking-wide shadow-xs uppercase">
              <Sparkles className="w-3 h-3" />
              Kotak Iklan #2
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-800 bg-teal-100/80 px-2 py-0.5 rounded-md border border-teal-200">
              <Tag className="w-2.5 h-2.5" />
              Bebas Ongkir Antar Rumah
            </span>
          </div>

          <div className="flex gap-3 sm:gap-4 items-start">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-teal-200 shadow-2xs relative">
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=400&q=80"
                alt="Dapur Katering Bu Retno"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1 rounded font-bold">
                UMKM RT 05
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-teal-900 transition-colors line-clamp-1">
                Katering Rumahan Sehat 'Dapur Bu Retno'
              </h4>
              <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                Menu makan siang &amp; malam sehat bergizi, tanpa MSG berlebih. Sangat cocok untuk keluarga sibuk, anak kos, dan lansia.
              </p>
              
              <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px] text-slate-500">
                <span className="flex items-center gap-0.5 text-teal-700 font-bold">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  5.0 (68 Pesanan)
                </span>
                <span>•</span>
                <span className="flex items-center gap-0.5 text-slate-600">
                  <MapPin className="w-3 h-3 text-emerald-600" />
                  Jl. Flamboyan No. 8 (~400m)
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-teal-200/60 flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-teal-900">
              Paket Mulai Rp 18.000 / porsi
            </span>

            <button
              type="button"
              id="cta-ad-slot-2"
              onClick={() => handleAdClick("Katering Rumahan Sehat 'Dapur Bu Retno'")}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-extrabold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Lihat Menu &amp; Pesan</span>
            </button>
          </div>
        </div>

      </div>

      {/* Footer Info / Inquiry Link for Local Residents */}
      <div className="text-center pt-1">
        <span className="text-[11px] text-slate-500">
          Punya usaha rumahan di lingkungan ini?{' '}
          <span className="text-emerald-700 font-bold underline cursor-pointer hover:text-emerald-800">
            Hubungi Pengurus RT / Admin untuk pasang iklan warga
          </span>
        </span>
      </div>
    </section>
  );
};
