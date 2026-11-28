import { FC, useState, FormEvent } from 'react';
import { 
  X, 
  Wrench, 
  Coffee, 
  Heart, 
  Leaf, 
  Package, 
  Laptop, 
  ShieldCheck, 
  Lock, 
  Upload, 
  AlertCircle, 
  Info, 
  CheckCircle2,
  Clock,
  Sparkles,
  MapPin
} from 'lucide-react';
import { TaskCategory, PricingType, TaskItem } from '../types';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newTask: Partial<TaskItem>) => void;
  currentUserName: string;
  currentUserAvatar: string;
  walletBalance: number;
}

const CATEGORIES: {
  id: TaskCategory;
  label: string;
  icon: typeof Wrench;
  desc: string;
  isCompanionship?: boolean;
  defaultPrice: number;
  samplePhotos: string[];
}[] = [
  {
    id: 'home_repair',
    label: 'Micro-Task Rumah',
    icon: Wrench,
    desc: 'Pasang paku, perbaikan genting ringan, ganti kran pipa air, pasang gorden',
    defaultPrice: 35000,
    samplePhotos: [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1516156008625-3a9d6067fab5?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 'companionship',
    label: 'Teman Ngopi / Ngobrol',
    icon: Coffee,
    desc: 'Teman diskusi santai, sharing buku/karir, teman ngopi pengurai burnout',
    isCompanionship: true,
    defaultPrice: 50000,
    samplePhotos: [
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 'elderly_care',
    label: 'Pendamping Lansia',
    icon: Heart,
    desc: 'Menemani jalan santai di taman publik terbuka, menemani kontrol puskesmas',
    isCompanionship: true,
    defaultPrice: 45000,
    samplePhotos: [
      'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 'garden_cleaning',
    label: 'Kebun & Lingkungan',
    icon: Leaf,
    desc: 'Cabut rumput liar, siram pekarangan, pangkas dahan kecil',
    defaultPrice: 50000,
    samplePhotos: [
      'https://images.unsplash.com/photo-1558904541-efa8c4a52d31?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 'heavy_lifting',
    label: 'Angkat & Pindah Ringan',
    icon: Package,
    desc: 'Angkat galon ke lantai 2, bawa tabung gas, bantu geser lemari',
    defaultPrice: 30000,
    samplePhotos: [
      'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80',
    ],
  },
  {
    id: 'gadget_help',
    label: 'Bantuan Gadget Ringan',
    icon: Laptop,
    desc: 'Bantu setting Smart TV, WiFi router, setting aplikasi HP untuk orang tua',
    defaultPrice: 40000,
    samplePhotos: [
      'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=600&q=80',
    ],
  },
];

export const CreateTaskModal: FC<CreateTaskModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  currentUserName,
  currentUserAvatar,
  walletBalance,
}) => {
  if (!isOpen) return null;

  const [category, setCategory] = useState<TaskCategory>('home_repair');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pricingType, setPricingType] = useState<PricingType>('fixed');
  const [budget, setBudget] = useState<number>(35000);
  const [estimatedHours, setEstimatedHours] = useState<number>(1);
  const [locationName, setLocationName] = useState('Area Radius Terpusat Google Maps (Sekitar Titik Radar)');
  const [scheduledTime, setScheduledTime] = useState('Hari ini, 16:30');
  const [photoUrl, setPhotoUrl] = useState<string>(
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80'
  );
  const [agreedPublicPlace, setAgreedPublicPlace] = useState(true);
  const [isExpertRequired, setIsExpertRequired] = useState(false);

  const selectedCategoryMeta = CATEGORIES.find((c) => c.id === category)!;
  const isCompanionship = selectedCategoryMeta.isCompanionship;

  // Escrow Calculations
  const calculatedBudget = pricingType === 'hourly' ? budget * estimatedHours : budget;
  const platformFee = Math.round(calculatedBudget * 0.1);
  const totalEscrowAmount = calculatedBudget + platformFee;

  const handleCategorySelect = (catId: TaskCategory) => {
    setCategory(catId);
    const meta = CATEGORIES.find((c) => c.id === catId)!;
    setBudget(meta.defaultPrice);
    if (meta.samplePhotos[0]) {
      setPhotoUrl(meta.samplePhotos[0]);
    }
    if (catId === 'companionship' || catId === 'elderly_care') {
      setPricingType('hourly');
      setLocationName('Kafe / Titik Temu Publik Terbuka');
      setIsExpertRequired(false);
    } else {
      setPricingType('fixed');
      setLocationName('Area Radius Terpusat Google Maps (Sekitar Titik Radar)');
      if (catId === 'home_repair') {
        setIsExpertRequired(true); // Genting / teknis
      } else {
        setIsExpertRequired(false);
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    onSubmit({
      title,
      description,
      category,
      categoryLabel: selectedCategoryMeta.label,
      pricingType,
      budget,
      estimatedHours: pricingType === 'hourly' ? estimatedHours : undefined,
      locationName,
      scheduledTime,
      photoUrl,
      isPublicPlaceRequired: !!isCompanionship,
      isExpertRequired,
      requiresInsideHouse: category === 'home_repair',
      minTrustScore: (category === 'home_repair' || category === 'elderly_care') ? 40 : (budget > 100000 ? 60 : undefined),
      escrowAmount: calculatedBudget,
      platformFee,
      distanceKm: 0.35, // Local hyper-local distance
      mapCoords: { x: Math.floor(35 + Math.random() * 30), y: Math.floor(35 + Math.random() * 30) },
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              Buat Permintaan Bantuan Baru
            </h2>
            <p className="text-xs text-slate-500">
              Micro-task & companionship ramah tetangga dengan perlindungan Escrow
            </p>
          </div>
          <button
            id="close-create-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* STEP 1: PILIH KATEGORI */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              1. Pilih Kategori Layanan
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                return (
                  <button
                    type="button"
                    key={cat.id}
                    id={`cat-select-${cat.id}`}
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 ring-2 ring-emerald-600/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {cat.isCompanionship && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                          Sosial
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-xs leading-tight">{cat.label}</div>
                      <div className="text-[10px] text-slate-500 mt-1 line-clamp-1">{cat.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CRITICAL SAFETY BANNER FOR COMPANIONSHIP */}
          {isCompanionship && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300/80 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950">
                <div className="font-bold text-amber-900 mb-0.5">
                  Protokol Keamanan Wajib Jasa Companionship:
                </div>
                <p className="leading-relaxed text-[11px] text-amber-900/90">
                  Untuk keamanan bersama dan mematuhi etika komunitas, sesi pertemuan <strong>Teman Ngobrol / Kawan Santai</strong> WAJIB diselenggarakan di <strong>tempat publik terbuka</strong> (seperti kafe, kedai kopi, food court, atau jogging track taman publik dalam radius Google Maps). Dilarang keras di ruang privat tertutup.
                </p>
                <label className="flex items-center gap-2 mt-2 font-semibold text-amber-950 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={agreedPublicPlace}
                    onChange={(e) => setAgreedPublicPlace(e.target.checked)}
                    className="rounded text-amber-600 focus:ring-amber-500"
                    required
                  />
                  <span>Saya paham & setuju bertemu di area publik terbuka</span>
                </label>
              </div>
            </div>
          )}

          {/* STEP 2: DETAIL DESKRIPSI & FOTO BUKTI */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                2. Judul Tugas / Bantuan
              </label>
              <input
                type="text"
                id="task-title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isCompanionship
                    ? 'Contoh: Teman Ngopi & Sharing Karir Santai di Kafe Melati'
                    : 'Contoh: Pasang 4 Paku Dinding Ruang Tamu untuk Pigura'
                }
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Deskripsi Detail Masalah / Sesi
              </label>
              <textarea
                id="task-desc-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Jelaskan kebutuhan Anda secara spesifik agar tetangga yang membantu paham skala pekerjaannya..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent leading-relaxed"
                required
              />
            </div>

            {/* Upload Foto Masalah (Mandatory feature from prompt) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Foto Preview Masalah / Lokasi Sesi
                </label>
                <span className="text-[11px] text-slate-500">Membantu mitra memperkirakan alat/skala</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 overflow-hidden bg-slate-50 shrink-0 relative flex items-center justify-center">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <Upload className="w-5 h-5 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 space-y-1.5">
                  <div className="text-[11px] text-slate-600">
                    Pilih contoh foto ilustrasi realistis atau gunakan link foto masalah:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCategoryMeta.samplePhotos.map((url, i) => (
                      <button
                        type="button"
                        key={i}
                        onClick={() => setPhotoUrl(url)}
                        className={`text-[10px] px-2 py-1 rounded-md border transition-all ${
                          photoUrl === url
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                        }`}
                      >
                        Contoh Foto #{i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STEP 3: MODEL PENETAPAN HARGA (HOURLY VS FIXED) */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-800">
                3. Model Penetapan Harga & Budget
              </label>
              <div className="flex rounded-lg bg-slate-200/80 p-0.5 text-xs font-medium">
                <button
                  type="button"
                  id="price-model-fixed"
                  onClick={() => setPricingType('fixed')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    pricingType === 'fixed'
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Per Tugas (Fixed)
                </button>
                <button
                  type="button"
                  id="price-model-hourly"
                  onClick={() => setPricingType('hourly')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    pricingType === 'hourly'
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tarif Per Jam
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {pricingType === 'hourly' ? 'Tarif Per Jam (Rp)' : 'Honor untuk Mitra (Rp)'}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-medium">Rp</span>
                  <input
                    type="number"
                    id="task-budget-input"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    step="5000"
                    min="15000"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500 font-semibold"
                  />
                </div>
              </div>

              {pricingType === 'hourly' ? (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Estimasi Durasi Sesi
                  </label>
                  <select
                    value={estimatedHours}
                    onChange={(e) => setEstimatedHours(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500 font-medium bg-white"
                  >
                    <option value={0.5}>30 Menit</option>
                    <option value={1}>1 Jam</option>
                    <option value={1.5}>1.5 Jam</option>
                    <option value={2}>2 Jam</option>
                    <option value={3}>3 Jam</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Jadwal Pelaksanaan
                  </label>
                  <input
                    type="text"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    placeholder="Contoh: Sore ini, 16:30"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
                  />
                </div>
              )}
            </div>

            {/* Lokasi Pertemuan */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                Lokasi / Titik Temu (Terpusat dari Radius Google Maps)
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder="Contoh: Jl. Sudirman / Area Sekitar Titik Radar Google Maps"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
                  required
                />
              </div>
            </div>

            {/* Opsi Keahlian Khusus */}
            {category === 'home_repair' && (
              <label className="flex items-center gap-2 pt-1 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isExpertRequired}
                  onChange={(e) => setIsExpertRequired(e.target.checked)}
                  className="rounded text-teal-600 focus:ring-teal-500"
                />
                <span>Hanya terima tawaran dari mitra ber-<strong>Badge Ahli Teknis</strong> (Sangat disarankan untuk genting/listrik)</span>
              </label>
            )}
          </div>

          {/* STEP 4: TRANSPARANSI ESCROW PAYMENT */}
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="flex items-center gap-2 mb-2 text-xs font-bold text-emerald-900">
              <Lock className="w-4 h-4 text-emerald-700" />
              Rincian Proteksi Rekening Escrow BantuTetangga
            </div>
            
            <div className="space-y-1.5 text-xs text-emerald-950">
              <div className="flex justify-between">
                <span>Honor Mitra Tetangga:</span>
                <span className="font-semibold">Rp {calculatedBudget.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-emerald-800">
                <span>Biaya Layanan &amp; Asuransi Platform (10%):</span>
                <span>Rp {platformFee.toLocaleString('id-ID')}</span>
              </div>
              <div className="border-t border-emerald-200/80 pt-1.5 flex justify-between font-bold text-sm text-emerald-900">
                <span>Total Diamankan di Escrow:</span>
                <span className="text-emerald-800">Rp {totalEscrowAmount.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="mt-2.5 pt-2 border-t border-emerald-200/60 flex items-start gap-1.5 text-[11px] text-emerald-800">
              <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                Uang Anda aman. Sistem menahan dana di rekening escrow dan <strong>baru diteruskan ke mitra setelah Anda memeriksa dan mengonfirmasi hasil pekerjaan</strong>.
              </span>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              id="submit-task-btn"
              className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2"
            >
              <Lock className="w-3.5 h-3.5" />
              Posting Tugas &amp; Siapkan Escrow
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
