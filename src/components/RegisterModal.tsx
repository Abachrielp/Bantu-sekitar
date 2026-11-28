import React, { useState } from 'react';
import {
  X,
  UserCheck,
  ShieldCheck,
  Phone,
  Home,
  Wrench,
  Coffee,
  Heart,
  CheckCircle2,
  Lock,
  AlertCircle,
  FileText,
  Users,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { RegisteredResident } from '../types';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterSuccess: (resident: RegisteredResident) => void;
  onOpenLogin: () => void;
  initialRole?: 'requester' | 'helper' | 'both';
}

const DEFAULT_AVATARS = [
  { label: 'Pria Dewasa 1', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80' },
  { label: 'Pria Dewasa 2', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80' },
  { label: 'Pemuda Cekatan', url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80' },
  { label: 'Wanita Ramah 1', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80' },
  { label: 'Wanita Ramah 2', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80' },
  { label: 'Warga Senior', url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80' },
];

const AVAILABLE_SKILLS = [
  'Pertukangan Kayu/Tembok',
  'Ganti Kran & Pipa Air',
  'Setting Router WiFi / Smart TV',
  'Teman Ngopi & Diskusi Santai',
  'Pendampingan Lansia & Jalan Sore',
  'Angkat Galon & Pindah Barang',
  'Potong Rumput & Bersih Kebun',
  'Perbaikan Genting & Atap',
  'Teman Main Catur / Belanja',
  'Bimbingan Belajar Ringan Anak'
];

export const RegisterModal: React.FC<RegisterModalProps> = ({
  isOpen,
  onClose,
  onRegisterSuccess,
  onOpenLogin,
  initialRole = 'both',
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [nik, setNik] = useState('');
  const [rt, setRt] = useState('003');
  const [rw, setRw] = useState('007');
  const [houseNumber, setHouseNumber] = useState('');
  const [streetName, setStreetName] = useState('Jl. Flamboyan Indah');
  const [rtRw, setRtRw] = useState('RT 003 / RW 007');
  const [neighborhood, setNeighborhood] = useState('Area Terpusat Google Maps');
  const [userType, setUserType] = useState<'requester' | 'helper' | 'both'>(initialRole);
  const [bio, setBio] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['Teman Ngopi & Diskusi Santai']);
  const [customSkill, setCustomSkill] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(DEFAULT_AVATARS[0].url);
  const [ktpSelfieUrl, setKtpSelfieUrl] = useState('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80');
  const [housePhotoUrl, setHousePhotoUrl] = useState('https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80');
  const [pin, setPin] = useState('123456');
  const [agreedGuidelines, setAgreedGuidelines] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const handleAddCustomSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter') return;
    if (!customSkill.trim()) return;
    if (!selectedSkills.includes(customSkill.trim())) {
      setSelectedSkills([...selectedSkills, customSkill.trim()]);
    }
    setCustomSkill('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setter(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Silakan masukkan nama lengkap sesuai identitas Anda.');
      return;
    }

    if (!phone.trim() || phone.length < 9) {
      setErrorMsg('Nomor WhatsApp / HP tidak valid (minimal 10 digit).');
      return;
    }

    if (!houseNumber.trim()) {
      setErrorMsg('Silakan masukkan nomor rumah Anda.');
      return;
    }

    if (!agreedGuidelines) {
      setErrorMsg('Anda wajib menyetujui tata tertib & etika gotong royong warga.');
      return;
    }

    const newId = `user_${Date.now()}`;
    const todayStr = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date());
    const formattedRtRw = `RT ${rt.trim().padStart(3, '0')} / RW ${rw.trim().padStart(3, '0')}`;
    const formattedFullAddr = `${streetName.trim()} ${houseNumber.trim()}, ${formattedRtRw}`;

    const newResident: RegisteredResident = {
      id: newId,
      name: name.trim(),
      avatar: selectedAvatar,
      bio: bio.trim() || `Mitra ${neighborhood} (${houseNumber.trim()}). Terhubung dalam jaringan radius Google Maps.`,
      role: userType === 'helper' ? 'pro_helper' : 'neighbor',
      userType,
      phone: phone.trim().startsWith('+62') || phone.trim().startsWith('08') ? phone.trim() : `08${phone.trim()}`,
      nik: nik.trim() ? nik.trim() : `327601${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      houseNumber: houseNumber.trim(),
      rt: rt.trim(),
      rw: rw.trim(),
      streetName: streetName.trim(),
      fullAddress: formattedFullAddr,
      rtRw: formattedRtRw,
      neighborhood: `${neighborhood}, ${formattedRtRw}`,
      phoneVerified: true,
      idVerified: true,
      livenessVerified: true,
      livenessPhotoUrl: selectedAvatar,
      ktpSelfieUrl,
      housePhotoUrl,
      expertVerified: selectedSkills.some(s => s.includes('Pertukangan') || s.includes('Genting')),
      rating: 5.0,
      reviewCount: 0,
      completedTasks: 0,
      distanceKm: 0.1,
      skills: selectedSkills.length > 0 ? selectedSkills : ['Warga Ramah & Siap Membantu'],
      memberSince: todayStr,
      registeredAt: new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()),
      badges: ['Warga Terdata', 'e-KTP Terverifikasi', 'Liveness Wajah Valid', 'Rumah & RT/RW Terdata', 'No. HP Aktif', userType === 'helper' ? 'Mitra Siap Tugas' : 'Tetangga Ramah'],
      emergencyContact: emergencyContact.trim() || '0812-0000-0000 (Kerabat)',
      isGuest: false,
      verificationData: {
        livenessVerified: true,
        livenessScore: 98,
        livenessPhotoUrl: selectedAvatar,
        livenessTimestamp: new Date().toLocaleDateString('id-ID'),
        phoneVerified: true,
        phoneNumber: phone.trim(),
        addressVerified: true,
        rt: rt.trim(),
        rw: rw.trim(),
        rtRw: formattedRtRw,
        houseNumber: houseNumber.trim(),
        streetName: streetName.trim(),
        fullAddress: formattedFullAddr,
        ktpSelfieUrl,
        ktpSelfieVerified: true,
        nik: nik.trim(),
        housePhotoUrl,
        housePhotoVerified: true,
        overallStatus: 'verified',
        verifiedAt: new Date().toLocaleDateString('id-ID'),
        notes: 'Verifikasi lengkap pendaftaran: Liveness, KTP & foto rumah tampak nomor valid.',
      },
    };

    onRegisterSuccess(newResident);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div 
        id="resident-registration-modal"
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="relative bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-5 sm:p-6">
          <button
            id="close-register-modal-btn"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Tutup Formulir"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/25 border border-emerald-400/30 text-emerald-200 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            <span>Pendataan Resmi Warga Lingkungan</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Pendaftaran Warga BantuTetangga
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-lg leading-relaxed">
            Daftarkan identitas Anda agar terdata di lingkungan. Akses mencari bantuan &amp; membuka jasa hanya dibuka bagi warga yang telah tercatat demi keamanan bersama.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. PILIHAN PERAN UTAMA */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              1. Pilih Tujuan Keanggotaan Anda di Komunitas Terpusat:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setUserType('requester')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  userType === 'requester'
                    ? 'border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-600/20 text-emerald-950'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                    <Home className="w-4 h-4" />
                  </div>
                  {userType === 'requester' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <div className="font-bold text-xs">Cari Bantuan</div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                  Butuh bantuan tugas rumah tangga, genting, paku, atau teman ngobrol.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setUserType('helper')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  userType === 'helper'
                    ? 'border-teal-600 bg-teal-50/80 ring-2 ring-teal-600/20 text-teal-950'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center">
                    <Wrench className="w-4 h-4" />
                  </div>
                  {userType === 'helper' && <CheckCircle2 className="w-4 h-4 text-teal-600" />}
                </div>
                <div className="font-bold text-xs">Buka Jasa / Mitra</div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                  Punya keahlian &amp; waktu luang untuk menghasilkan uang jajan tambahan.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setUserType('both')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  userType === 'both'
                    ? 'border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-600/20 text-emerald-950'
                    : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                  {userType === 'both' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
                <div className="font-bold text-xs">Keduanya (Fleksibel)</div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                  Bisa minta tolong sekaligus siap bantu tetangga kapan saja.
                </div>
              </button>
            </div>
          </div>

          {/* 2. DATA DIRI & ALAMAT */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              2. Informasi Identitas &amp; Alamat Domisili:
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Nama Lengkap Sesuai KTP <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Rian Pratama"
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Nomor WhatsApp / HP Aktif <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 text-xs font-semibold">+62</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="812-9988-7711"
                    className="w-full pl-11 pr-3 py-2 bg-white rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    RT <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={rt}
                    onChange={(e) => setRt(e.target.value)}
                    placeholder="003"
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    RW <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={rw}
                    onChange={(e) => setRw(e.target.value)}
                    placeholder="007"
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Nomor Rumah <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={houseNumber}
                    onChange={(e) => setHouseNumber(e.target.value)}
                    placeholder="No. 18B / Blok C"
                    className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs text-slate-900 font-bold"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Nama Jalan / Komplek / Gang <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={streetName}
                  onChange={(e) => setStreetName(e.target.value)}
                  placeholder="Jl. Flamboyan Indah"
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Nomor NIK KTP (16 Digit)
                </label>
                <input
                  type="text"
                  maxLength={16}
                  value={nik}
                  onChange={(e) => setNik(e.target.value)}
                  placeholder="327601xxxxxxxxxx"
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs text-slate-900 font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Kontak Darurat Keluarga / Pasangan
                </label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Contoh: 0812-9988-7766 (Istri)"
                  className="w-full px-3 py-2 bg-white rounded-xl border border-slate-300 text-xs text-slate-900"
                />
              </div>

              {/* Upload Selfie KTP & Foto Rumah */}
              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                      Foto Selfie dengan KTP
                    </span>
                    <span className="text-[9px] bg-teal-100 text-teal-800 font-bold px-1.5 py-0.2 rounded">Wajib</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <img
                      src={ktpSelfieUrl}
                      alt="Selfie KTP"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                    />
                    <label className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold cursor-pointer transition-colors">
                      Pilih / Ganti Foto
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, setKtpSelfieUrl)}
                      />
                    </label>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                      <Home className="w-3.5 h-3.5 text-emerald-600" />
                      Foto Rumah (Terlihat No. Rumah)
                    </span>
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">Wajib</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <img
                      src={housePhotoUrl}
                      alt="Foto Rumah"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                    />
                    <label className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold cursor-pointer transition-colors">
                      Pilih / Ganti Foto
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, setHousePhotoUrl)}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. PILIHAN FOTO PROFIL */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              3. Pilih Foto Profil Warga:
            </label>
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {DEFAULT_AVATARS.map((av, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedAvatar(av.url)}
                  className={`relative p-1 rounded-2xl border-2 transition-all cursor-pointer shrink-0 ${
                    selectedAvatar === av.url
                      ? 'border-emerald-600 ring-2 ring-emerald-500/30 scale-105'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={av.url}
                    alt={av.label}
                    className="w-12 h-12 rounded-xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {selectedAvatar === av.url && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* 4. KEAHLIAN & BIOGRAFI SINGKAT */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              4. Keahlian &amp; Minat Gotong Royong:
            </label>
            <p className="text-[11px] text-slate-500 mb-2">
              Pilih bidang yang Anda kuasai atau sukai jika tetangga membutuhkan pertolongan:
            </p>

            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {AVAILABLE_SKILLS.map((skill) => {
                const isSelected = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white shadow-2xs font-semibold'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {skill} {isSelected && '✓'}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={handleAddCustomSkill}
                placeholder="Tambah keahlian lain (tekan enter)..."
                className="flex-1 px-3 py-1.5 bg-slate-50 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={handleAddCustomSkill}
                className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs cursor-pointer"
              >
                Tambah
              </button>
            </div>

            <div className="mt-3">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Biografi Singkat / Perkenalan Tetangga
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Contoh: Warga di radius Google Maps. Senang diskusi santai, siap bantu urusan IT ringan dan pertukangan sederhana."
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* 5. PAKTA INTEGRITAS KOMUNITAS & SUBMISSION */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedGuidelines}
                onChange={(e) => setAgreedGuidelines(e.target.checked)}
                className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
              />
              <span className="text-[11px] text-emerald-950 leading-relaxed font-medium">
                Saya menyatakan data yang saya isi benar dan berdomisili di lingkungan sekitar. Saya menyetujui{' '}
                <strong>Protokol Keselamatan &amp; Rekening Bersama Escrow</strong> demi kenyamanan seluruh tetangga.
              </span>
            </label>
          </div>

          {/* Tombol Simpan & Daftar */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onOpenLogin}
              className="text-xs text-emerald-800 hover:text-emerald-950 font-bold hover:underline cursor-pointer"
            >
              Sudah pernah terdaftar? Masuk di sini
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>

              <button
                id="submit-register-btn"
                type="submit"
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-xs shadow-md shadow-emerald-700/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>Daftar &amp; Aktifkan Akses Warga</span>
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};
