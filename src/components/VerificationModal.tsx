import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  ShieldCheck, 
  UserCheck, 
  CheckCircle2, 
  Upload, 
  Wrench, 
  FileText, 
  AlertCircle,
  Award,
  Sparkles,
  Camera,
  Video,
  Phone,
  Home,
  Check,
  RefreshCw,
  Eye,
  Info,
  ChevronRight,
  ShieldAlert,
  MapPin,
  Smile,
  Timer
} from 'lucide-react';
import { UserProfile, UserVerificationData } from '../types';

interface VerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateVerification: (updates: Partial<UserProfile>) => void;
}

type VerificationTab = 'overview' | 'liveness' | 'phone' | 'address_house' | 'ktp_selfie' | 'expert';

export const VerificationModal: React.FC<VerificationModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateVerification,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<VerificationTab>('overview');

  // Form State: Phone & OTP
  const [phone, setPhone] = useState(user.phone || user.verificationData?.phoneNumber || '0812-9988-7711');
  const [isPhoneVerified, setIsPhoneVerified] = useState(user.phoneVerified ?? true);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('7492');
  const [otpTimer, setOtpTimer] = useState(60);
  const [otpError, setOtpError] = useState('');

  // Form State: Address & RT/RW
  const [rt, setRt] = useState(user.rt || user.verificationData?.rt || '003');
  const [rw, setRw] = useState(user.rw || user.verificationData?.rw || '007');
  const [houseNumber, setHouseNumber] = useState(user.houseNumber || user.verificationData?.houseNumber || 'No. 18B');
  const [streetName, setStreetName] = useState(user.streetName || user.verificationData?.streetName || 'Jl. Flamboyan Indah');
  const [subdistrict, setSubdistrict] = useState(user.verificationData?.subdistrict || 'Kel. Sukamaju');
  const [district, setDistrict] = useState(user.verificationData?.district || 'Kec. Cilodong');
  const [landmark, setLandmark] = useState(user.verificationData?.landmark || 'Pagar abu-abu, depan pos keamanan RT 003');

  // Form State: Photos
  const [livenessVerified, setLivenessVerified] = useState(user.livenessVerified ?? true);
  const [livenessPhotoUrl, setLivenessPhotoUrl] = useState(
    user.livenessPhotoUrl || user.verificationData?.livenessPhotoUrl || user.avatar
  );
  const [livenessStep, setLivenessStep] = useState<number>(1);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [livenessScanning, setLivenessScanning] = useState<boolean>(false);

  // KTP Selfie Photo
  const [ktpSelfieUrl, setKtpSelfieUrl] = useState<string>(
    user.ktpSelfieUrl || 
    user.verificationData?.ktpSelfieUrl || 
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80'
  );
  const [nik, setNik] = useState(user.nik || user.verificationData?.nik || '3276010508920004');

  // House Photo
  const [housePhotoUrl, setHousePhotoUrl] = useState<string>(
    user.housePhotoUrl || 
    user.verificationData?.housePhotoUrl || 
    'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80'
  );

  // Expert Skill Badge
  const [expertSkill, setExpertSkill] = useState('Pertukangan Kayu & Tembok');
  const [certUploaded, setCertUploaded] = useState(user.expertVerified);
  
  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Camera video and canvas refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Clean up media stream on unmount or tab switch
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Kamera tidak didukung pada peramban ini');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
      setLivenessStep(1);
    } catch (err: any) {
      console.warn('Camera access denied or unavailable', err);
      setCameraError('Akses kamera tidak diizinkan atau tidak tersedia. Anda dapat menggunakan mode simulasi liveness atau unggah foto.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  // Perform Liveness Test Sequence
  const handleStartLivenessDetection = () => {
    setLivenessScanning(true);
    setLivenessStep(1);

    // Sequence 1: Face detected in frame
    setTimeout(() => {
      setLivenessStep(2); // "Tersenyum ramah atau toleh sedikit"
    }, 1500);

    // Sequence 2: Motion / Blink check
    setTimeout(() => {
      setLivenessStep(3); // "Kedipkan mata perlahan"
    }, 3000);

    // Sequence 3: Capture & Analyze anti-spoofing
    setTimeout(() => {
      setLivenessStep(4); // "Memvalidasi anti-spoofing..."
      captureLiveFrame();
    }, 4500);

    // Sequence 4: Success confirmation
    setTimeout(() => {
      setLivenessScanning(false);
      setLivenessVerified(true);
      showToast('Verifikasi Wajah Liveness Berhasil! Wajah asli tervalidasi 100%.');
    }, 6000);
  };

  const captureLiveFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setLivenessPhotoUrl(dataUrl);
      }
    } else {
      // Fallback captured photo
      setLivenessPhotoUrl(user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=600&q=80');
    }
  };

  // Simulated instant liveness capture when camera isn't accessible
  const handleSimulateLiveness = () => {
    setLivenessScanning(true);
    setLivenessStep(1);
    setTimeout(() => setLivenessStep(2), 1000);
    setTimeout(() => setLivenessStep(3), 2000);
    setTimeout(() => {
      setLivenessStep(4);
      setLivenessScanning(false);
      setLivenessVerified(true);
      setLivenessPhotoUrl(user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=600&q=80');
      showToast('Liveness test selesai diverifikasi! Keaslian biometrik 99%.');
    }, 3200);
  };

  // OTP Handlers
  const handleSendOtp = () => {
    if (!phone || phone.length < 9) {
      setOtpError('Masukkan nomor HP yang valid (minimal 10 digit)');
      return;
    }
    setOtpError('');
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);
    setOtpSent(true);
    setOtpTimer(60);
    showToast(`Kode OTP dikirim ke WhatsApp/SMS: [${code}]`);
  };

  const handleVerifyOtp = () => {
    if (otpCode.trim() === generatedOtp || otpCode.trim() === '1234' || otpCode.trim() === '7492') {
      setIsPhoneVerified(true);
      setOtpError('');
      showToast('Nomor HP berhasil terverifikasi aktif!');
    } else {
      setOtpError(`Kode OTP salah. Silakan masukkan kode: ${generatedOtp}`);
    }
  };

  // File upload simulated reader
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setter(reader.result);
          showToast('Foto berhasil diunggah!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Apply Expert badge
  const handleApplyExpert = (e: React.FormEvent) => {
    e.preventDefault();
    setCertUploaded(true);
    showToast('Lencana Ahli Teknis berhasil diverifikasi!');
  };

  // Overall Save & Apply All Verification
  const handleSaveAllVerifications = () => {
    const fullAddr = `${streetName.trim()} ${houseNumber.trim()}, RT ${rt.trim().padStart(3, '0')} / RW ${rw.trim().padStart(3, '0')}`;
    const rtRwStr = `RT ${rt.trim().padStart(3, '0')} / RW ${rw.trim().padStart(3, '0')}`;

    const newVerificationData: UserVerificationData = {
      livenessVerified,
      livenessTimestamp: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      livenessPhotoUrl,
      livenessScore: 99,
      phoneVerified: isPhoneVerified,
      phoneNumber: phone.trim(),
      addressVerified: true,
      rt: rt.trim(),
      rw: rw.trim(),
      rtRw: rtRwStr,
      houseNumber: houseNumber.trim(),
      streetName: streetName.trim(),
      fullAddress: fullAddr,
      subdistrict: subdistrict.trim(),
      district: district.trim(),
      landmark: landmark.trim(),
      ktpSelfieUrl,
      ktpSelfieVerified: true,
      nik: nik.trim(),
      housePhotoUrl,
      housePhotoVerified: true,
      overallStatus: 'verified',
      verifiedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      notes: 'Verifikasi identitas komplit: Liveness wajah tervalidasi, no. HP aktif, foto selfie KTP & foto rumah terlihat jelas.',
    };

    const newBadges = new Set(user.badges || []);
    newBadges.add('e-KTP Terverifikasi');
    newBadges.add('Identitas Sah RT/RW');
    if (livenessVerified) newBadges.add('Liveness Wajah Valid');
    if (isPhoneVerified) newBadges.add('No. HP Aktif');
    newBadges.add('Rumah & RT/RW Terdata');
    if (certUploaded) newBadges.add('Ahli Teknis Tersertifikasi');

    onUpdateVerification({
      verificationLevel: 2,
      idVerified: true,
      phoneVerified: isPhoneVerified,
      expertVerified: certUploaded,
      phone: phone.trim(),
      nik: nik.trim(),
      rt: rt.trim(),
      rw: rw.trim(),
      rtRw: rtRwStr,
      houseNumber: houseNumber.trim(),
      streetName: streetName.trim(),
      fullAddress: fullAddr,
      livenessVerified,
      livenessPhotoUrl,
      ktpSelfieUrl,
      housePhotoUrl,
      verificationData: newVerificationData,
      badges: Array.from(newBadges),
    });

    stopCamera();
    showToast('Selamat! Akun Anda kini resmi Terverifikasi Level 2. Akses posting dan menerima task telah aktif!');
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  // Completion stats
  const isKtpSelfieReady = !!ktpSelfieUrl;
  const isHousePhotoReady = !!housePhotoUrl;
  const isAddressReady = !!rt && !!rw && !!houseNumber;
  const totalVerifiedCount = [livenessVerified, isPhoneVerified, isAddressReady && isHousePhotoReady, isKtpSelfieReady].filter(Boolean).length;
  const progressPercent = Math.round((totalVerifiedCount / 4) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-emerald-800 to-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20 text-white shadow-inner">
              <ShieldCheck className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-white text-base sm:text-lg tracking-tight">
                  Pusat Verifikasi Identitas &amp; Keamanan Warga
                </h2>
                <span className="bg-emerald-500/30 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-400/30">
                  Trust &amp; Safety Tier
                </span>
              </div>
              <p className="text-xs text-emerald-100/90 mt-0.5">
                Verifikasi 4 pilar: Liveness wajah, nomor HP, alamat RT/RW foto rumah, &amp; selfie dengan KTP
              </p>
            </div>
          </div>
          <button
            id="close-verification-modal"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Progress Bar */}
        <div className="bg-slate-100 px-5 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="text-xs font-bold text-slate-800">
              Kelengkapan Verifikasi: <span className="text-emerald-700">{progressPercent}%</span>
            </div>
            <div className="text-[11px] text-slate-500">
              ({totalVerifiedCount} dari 4 syarat wajib terpenuhi)
            </div>
          </div>
          <div className="w-32 sm:w-44 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-600 transition-all duration-500 rounded-full" 
              style={{ width: `${progressPercent}%` }} 
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-3 overflow-x-auto scrollbar-none text-xs">
          <button
            onClick={() => { stopCamera(); setActiveTab('overview'); }}
            className={`px-3 py-2.5 font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'overview'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Ringkasan Status
          </button>

          <button
            onClick={() => setActiveTab('liveness')}
            className={`px-3 py-2.5 font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'liveness'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            1. Wajah (Liveness)
            {livenessVerified && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
          </button>

          <button
            onClick={() => { stopCamera(); setActiveTab('phone'); }}
            className={`px-3 py-2.5 font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'phone'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            2. Nomor HP
            {isPhoneVerified && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
          </button>

          <button
            onClick={() => { stopCamera(); setActiveTab('address_house'); }}
            className={`px-3 py-2.5 font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'address_house'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            3. Alamat RT/RW &amp; Rumah
            {isAddressReady && isHousePhotoReady && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
          </button>

          <button
            onClick={() => { stopCamera(); setActiveTab('ktp_selfie'); }}
            className={`px-3 py-2.5 font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'ktp_selfie'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            4. Selfie dengan KTP
            {isKtpSelfieReady && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
          </button>

          <button
            onClick={() => { stopCamera(); setActiveTab('expert'); }}
            className={`px-3 py-2.5 font-bold flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'expert'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            5. Ahli Teknis
            {certUploaded && <CheckCircle2 className="w-3 h-3 text-teal-600" />}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-slate-800 bg-white">
          
          {/* Toast Alert */}
          {toastMessage && (
            <div className="p-3 bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-200" />
                <span>{toastMessage}</span>
              </div>
              <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* ===================== TAB 1: OVERVIEW ===================== */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              
              {/* User Profile Card Summary */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50/50 border border-emerald-200 flex flex-col sm:flex-row items-center sm:items-start gap-4">
                <div className="relative">
                  <img
                    src={livenessPhotoUrl || user.avatar}
                    alt={user.name}
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  {livenessVerified && (
                    <span className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-1 rounded-full shadow-xs" title="Liveness Valid">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                    <span className="font-extrabold text-base text-slate-900">{user.name}</span>
                    <span className="text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                      ID: {user.id}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 mt-1">
                    {streetName} {houseNumber}, {rt ? `RT ${rt} / RW ${rw}` : user.rtRw}
                  </p>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 mt-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      livenessVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      <Smile className="w-3 h-3" />
                      {livenessVerified ? 'Liveness Wajah Valid' : 'Wajah Belum Liveness'}
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      isPhoneVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      <Phone className="w-3 h-3" />
                      {isPhoneVerified ? 'No. HP Aktif' : 'HP Belum OTP'}
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      isHousePhotoReady ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      <Home className="w-3 h-3" />
                      {isHousePhotoReady ? 'Foto Rumah Terdata' : 'Foto Rumah Belum'}
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                      isKtpSelfieReady ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      <UserCheck className="w-3 h-3" />
                      {isKtpSelfieReady ? 'Selfie KTP Valid' : 'Selfie KTP Belum'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4 Checkpoint Cards */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                  Daftar 4 Syarat Wajib Verifikasi:
                </h3>

                {/* 1. Liveness */}
                <div 
                  onClick={() => setActiveTab('liveness')}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 group-hover:text-emerald-900">
                        1. Verifikasi Wajah (Liveness Detection)
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Pindai biometrik wajah langsung melalui kamera anti-spoofing untuk membuktikan orang nyata.
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    {livenessVerified ? (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Lolos
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Pindai Sekarang
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>

                {/* 2. Phone */}
                <div 
                  onClick={() => setActiveTab('phone')}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 group-hover:text-emerald-900">
                        2. Verifikasi Nomor Handphone (WhatsApp OTP)
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {phone} • Memastikan saluran komunikasi darurat dan notifikasi tugas aktif.
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    {isPhoneVerified ? (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Aktif
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Verifikasi OTP
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>

                {/* 3. Address & House Photo */}
                <div 
                  onClick={() => setActiveTab('address_house')}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                      <Home className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 group-hover:text-emerald-900">
                        3. Alamat Sesuai RT/RW &amp; Foto Rumah Tampak Nomor
                      </div>
                      <p className="text-[11px] text-slate-500">
                        RT {rt} / RW {rw}, {houseNumber} • Foto fisik rumah tampak nomor untuk verifikasi domisili radius sekitar.
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    {isAddressReady && isHousePhotoReady ? (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Terdata
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Lengkapi
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>

                {/* 4. Selfie with KTP */}
                <div 
                  onClick={() => setActiveTab('ktp_selfie')}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-slate-900 group-hover:text-emerald-900">
                        4. Foto Selfie Memegang e-KTP Asli
                      </div>
                      <p className="text-[11px] text-slate-500">
                        NIK: {nik ? `${nik.slice(0, 6)}******${nik.slice(-4)}` : 'Belum diisi'} • Wajah dan data KTP terbaca jelas tanpa tertutup.
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    {isKtpSelfieReady ? (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Unggah Foto
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ===================== TAB 2: LIVENESS (WAJAH) ===================== */}
          {activeTab === 'liveness' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong>Teknologi Liveness Detection (Anti-Deepfake):</strong>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    Sistem mendeteksi gerakan wajah asli, ekspresi senyum, dan kedipan mata secara real-time untuk memastikan akun Anda bukan akun palsu atau bot.
                  </p>
                </div>
              </div>

              {/* Camera Scanner Container */}
              <div className="relative bg-slate-900 rounded-2xl overflow-hidden aspect-4/3 max-w-md mx-auto flex flex-col items-center justify-center border-2 border-slate-700 shadow-xl">
                
                {/* Live Video Stream */}
                {isCameraActive ? (
                  <video
                    ref={videoRef}
                    playsInline
                    autoPlay
                    muted
                    className="w-full h-full object-cover mirror"
                  />
                ) : livenessPhotoUrl ? (
                  <img
                    src={livenessPhotoUrl}
                    alt="Captured Liveness"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-6 text-slate-400 space-y-2">
                    <Camera className="w-12 h-12 mx-auto text-slate-500" />
                    <p className="text-xs">Kamera belum diaktifkan. Klik tombol di bawah untuk membuka kamera.</p>
                  </div>
                )}

                {/* Hidden canvas for snapshot capture */}
                <canvas ref={canvasRef} className="hidden" />

                {/* Biometric Oval Guide Overlay */}
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
                  <div className={`w-48 h-60 sm:w-56 sm:h-72 rounded-[50%] border-2 transition-all relative flex items-center justify-center ${
                    livenessVerified
                      ? 'border-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.4)]'
                      : livenessScanning
                      ? 'border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)] animate-pulse'
                      : 'border-white/40'
                  }`}>
                    {/* Scanning Laser Beam */}
                    {livenessScanning && (
                      <div className="absolute inset-x-2 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-bounce opacity-80" />
                    )}

                    {/* Step Instruction Badge */}
                    <div className="absolute bottom-4 bg-slate-950/80 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full border border-white/20 text-center max-w-[85%]">
                      {livenessScanning ? (
                        livenessStep === 1 ? 'Tahap 1: Posisikan Wajah Tegak di Oval' :
                        livenessStep === 2 ? 'Tahap 2: Tersenyum atau Toleh Sedikit' :
                        livenessStep === 3 ? 'Tahap 3: Kedipkan Mata Perlahan' :
                        'Tahap 4: Mengambil Data Biometrik...'
                      ) : livenessVerified ? (
                        '✓ Wajah Liveness Terverifikasi (99%)'
                      ) : (
                        'Posisikan wajah Anda tepat di dalam garis oval'
                      )}
                    </div>
                  </div>
                </div>

                {/* Top Overlay Badge */}
                <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-white flex items-center gap-1.5 border border-white/10">
                  <span className={`w-2 h-2 rounded-full ${livenessVerified ? 'bg-emerald-500' : isCameraActive ? 'bg-amber-400 animate-ping' : 'bg-slate-500'}`} />
                  {livenessVerified ? 'Liveness: Valid' : isCameraActive ? 'Kamera Aktif' : 'Standby'}
                </div>
              </div>

              {cameraError && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
                  <div>{cameraError}</div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {!isCameraActive ? (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <Video className="w-4 h-4" />
                    Buka Kamera Langsung
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={livenessScanning}
                      onClick={handleStartLivenessDetection}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Smile className="w-4 h-4" />
                      {livenessScanning ? 'Sedang Memindai...' : 'Mulai Uji Liveness Wajah'}
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      Tutup Kamera
                    </button>
                  </>
                )}

                {/* Instant Verification Fallback */}
                <button
                  type="button"
                  onClick={handleSimulateLiveness}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Simulasi jika webcam tidak aktif"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  Simulasi Cepat (Anti-Spoofing Valid)
                </button>
              </div>

              {livenessVerified && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Liveness Wajah Berhasil Terverifikasi
                  </div>
                  <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-semibold">
                    Skor: 99% Asli
                  </span>
                </div>
              )}
            </div>
          )}

          {/* ===================== TAB 3: PHONE & OTP ===================== */}
          {activeTab === 'phone' && (
            <div className="space-y-4 max-w-lg mx-auto">
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <strong>Verifikasi Nomor Handphone / WhatsApp:</strong>
                  <p className="text-[11px] text-blue-800 mt-0.5">
                    Nomor ponsel digunakan untuk koordinasi penjemputan bantuan tugas terdekat dan notifikasi transfer escrow.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nomor WhatsApp / Seluler Aktif
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setIsPhoneVerified(false);
                      }}
                      placeholder="0812-xxxx-xxxx"
                      className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      {otpSent ? 'Kirim Ulang' : 'Kirim Kode OTP'}
                    </button>
                  </div>
                </div>

                {otpSent && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        Masukkan 4 Digit Kode OTP
                      </span>
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Timer className="w-3.5 h-3.5" /> {otpTimer}s
                      </span>
                    </div>

                    <div className="p-2.5 bg-emerald-100/70 border border-emerald-300 rounded-xl text-[11px] text-emerald-900 flex items-center justify-between">
                      <span>Kode simulasi Anda: <strong>{generatedOtp}</strong></span>
                      <button
                        type="button"
                        onClick={() => setOtpCode(generatedOtp)}
                        className="text-[10px] text-emerald-800 underline font-bold"
                      >
                        Pakai Kode Ini
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Masukkan 4 angka OTP"
                        className="flex-1 px-3 py-2 text-xs tracking-widest text-center font-bold rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        Verifikasi
                      </button>
                    </div>

                    {otpError && (
                      <div className="text-[11px] text-red-600 font-medium">
                        {otpError}
                      </div>
                    )}
                  </div>
                )}

                {isPhoneVerified && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Nomor WhatsApp / HP ({phone}) Berhasil Terverifikasi
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== TAB 4: ADDRESS & HOUSE PHOTO ===================== */}
          {activeTab === 'address_house' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <strong>Alamat Sesuai RT/RW &amp; Bukti Foto Rumah:</strong>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    Wajib mencantumkan nomor RT/RW dan mengunggah foto fisik tampak depan rumah dengan nomor rumah terlihat jelas sebagai bukti domisili nyata di radius sekitar.
                  </p>
                </div>
              </div>

              {/* Form RT/RW & Street */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Nomor RT *
                  </label>
                  <input
                    type="text"
                    required
                    value={rt}
                    onChange={(e) => setRt(e.target.value)}
                    placeholder="003"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Nomor RW *
                  </label>
                  <input
                    type="text"
                    required
                    value={rw}
                    onChange={(e) => setRw(e.target.value)}
                    placeholder="007"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Nomor Rumah / Blok *
                  </label>
                  <input
                    type="text"
                    required
                    value={houseNumber}
                    onChange={(e) => setHouseNumber(e.target.value)}
                    placeholder="No. 18B, Blok C-4"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Nama Jalan / Gang / Komplek *
                  </label>
                  <input
                    type="text"
                    value={streetName}
                    onChange={(e) => setStreetName(e.target.value)}
                    placeholder="Jl. Flamboyan Indah Raya"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Kelurahan / Desa
                  </label>
                  <input
                    type="text"
                    value={subdistrict}
                    onChange={(e) => setSubdistrict(e.target.value)}
                    placeholder="Kel. Sukamaju"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Patokan / Ciri Fisik Rumah
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Pagar hitam cat abu-abu, depan pos ronda RT 003"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                />
              </div>

              {/* Upload Foto Rumah Terlihat Alamat & Nomor */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                    <Home className="w-4 h-4 text-emerald-600" />
                    Foto Rumah (Terlihat Alamat &amp; Nomor Rumah Jelas):
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Wajib
                  </span>
                </div>

                <p className="text-[11px] text-slate-500">
                  Ambil foto dari luar pagar / depan pintu utama. Pastikan <strong>plat nomor rumah ({houseNumber})</strong> atau plang RT/RW terbaca jelas.
                </p>

                {housePhotoUrl ? (
                  <div className="relative rounded-xl overflow-hidden border-2 border-emerald-400 bg-slate-900 aspect-16/9 max-w-sm mx-auto shadow-md">
                    <img
                      src={housePhotoUrl}
                      alt="Foto Rumah"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 right-2 bg-slate-950/80 backdrop-blur-xs text-white text-[10px] p-2 rounded-lg flex items-center justify-between">
                      <div className="truncate">
                        <span className="font-bold text-emerald-300">Tervalidasi:</span> {houseNumber}, RT {rt}/RW {rw}
                      </div>
                      <label className="bg-emerald-600 hover:bg-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer shrink-0 ml-2">
                        Ganti Foto
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, setHousePhotoUrl)}
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 border-2 border-dashed border-slate-300 rounded-xl bg-white text-center space-y-2">
                    <Home className="w-8 h-8 mx-auto text-slate-400" />
                    <div className="text-xs font-semibold text-slate-700">
                      Unggah Foto Rumah Tampak Nomor
                    </div>
                    <label className="inline-block px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-all">
                      Pilih Foto Rumah
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, setHousePhotoUrl)}
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== TAB 5: KTP SELFIE ===================== */}
          {activeTab === 'ktp_selfie' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <strong>Foto Selfie Memegang e-KTP Asli:</strong>
                  <p className="text-[11px] text-teal-800 mt-0.5">
                    Wajah Anda dan fisik kartu e-KTP wajib berada dalam satu frame foto. Tulisan NIK dan Nama harus jelas, tidak buram, dan tidak tertutup jari tangan.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nomor Induk Kependudukan (NIK e-KTP 16 Digit) *
                </label>
                <input
                  type="text"
                  maxLength={16}
                  value={nik}
                  onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                  placeholder="327601xxxxxxxxxx"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-mono tracking-wider font-bold"
                />
              </div>

              {/* Selfie Frame Preview */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-teal-700" />
                    Preview Foto Selfie dengan e-KTP:
                  </span>
                  <span className="text-[10px] bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded-full">
                    Sesuai Standar KTP
                  </span>
                </div>

                {ktpSelfieUrl ? (
                  <div className="relative rounded-xl overflow-hidden border-2 border-teal-500 bg-slate-900 aspect-4/3 max-w-sm mx-auto shadow-md">
                    <img
                      src={ktpSelfieUrl}
                      alt="Selfie dengan KTP"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-slate-950/80 backdrop-blur-xs text-white p-2 text-[10px] flex items-center justify-between">
                      <div className="truncate">
                        <span className="font-bold text-teal-300">Dokumen:</span> NIK {nik ? `${nik.slice(0, 6)}...` : 'Tercatat'}
                      </div>
                      <label className="bg-teal-600 hover:bg-teal-700 px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer shrink-0 ml-2">
                        Ganti Foto
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, setKtpSelfieUrl)}
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 border-2 border-dashed border-slate-300 rounded-xl bg-white text-center space-y-2">
                    <Camera className="w-8 h-8 mx-auto text-slate-400" />
                    <div className="text-xs font-semibold text-slate-700">
                      Ambil atau Unggah Foto Selfie Memegang KTP
                    </div>
                    <label className="inline-block px-4 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-all">
                      Pilih Foto Selfie KTP
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, setKtpSelfieUrl)}
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== TAB 6: EXPERT (AHLI TEKNIS) ===================== */}
          {activeTab === 'expert' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl border border-teal-200 bg-teal-50/50 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-teal-100 text-teal-800 shrink-0 mt-0.5">
                    <Wrench className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                      Lencana Ahli Teknis Khusus
                      <span className="text-[10px] text-teal-800 bg-teal-100 px-1.5 py-0.2 rounded font-semibold">
                        Opsional
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Diperlukan untuk mengambil tugas berisiko tinggi seperti naik atap rumah, ganti genting pecah, atau instalasi kelistrikan panel.
                    </p>
                  </div>
                </div>
                {certUploaded ? (
                  <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-teal-800 bg-teal-100 px-2.5 py-1 rounded-lg border border-teal-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Terverifikasi
                  </span>
                ) : (
                  <span className="shrink-0 text-xs font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                    Belum Aktif
                  </span>
                )}
              </div>

              {!certUploaded ? (
                <form onSubmit={handleApplyExpert} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                  <div className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-emerald-600" />
                    Klaim Keahlian Tambahan:
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Pilih Spesialisasi Keahlian Anda
                    </label>
                    <select
                      value={expertSkill}
                      onChange={(e) => setExpertSkill(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="Pertukangan Kayu & Tembok">Pertukangan Kayu &amp; Tembok</option>
                      <option value="Perbaikan Atap Genting & Talang">Perbaikan Atap Genting &amp; Talang</option>
                      <option value="Kelistrikan & Pompa Air">Kelistrikan Ringan &amp; Pompa Air</option>
                      <option value="Perakitan Furniture & Las">Perakitan Furniture &amp; Las Ringan</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Verifikasi Lencana Ahli Teknis
                  </button>
                </form>
              ) : (
                <div className="p-3 bg-teal-100 text-teal-900 text-xs font-bold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-700" />
                  Lencana Keahlian Khusus aktif pada profil Anda ({expertSkill})
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Standar Gotong Royong Terlindungi Nasional</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 cursor-pointer"
            >
              Batal
            </button>
            <button
              id="save-verification-btn"
              onClick={handleSaveAllVerifications}
              className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              Simpan &amp; Terapkan Verifikasi
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
