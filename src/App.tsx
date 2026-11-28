import { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Compass, 
  Wrench, 
  Coffee, 
  Heart, 
  Leaf, 
  Package, 
  Laptop, 
  ShieldCheck, 
  Lock, 
  Clock, 
  Users, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle,
  Sparkles,
  ArrowRight,
  Info,
  Calendar,
  Smartphone,
  Shield,
  Award
} from 'lucide-react';

import { 
  UserMode, 
  TaskItem, 
  UserProfile, 
  UserWallet, 
  TaskCategory,
  AppSettings,
  RegisteredResident,
  UserBankAccount,
  WalletTransaction
} from './types';

import { 
  CURRENT_USER, 
  INITIAL_TASKS, 
  NEARBY_HELPERS, 
  INITIAL_WALLET 
} from './data/initialData';
import { 
  getStoredCurrentUser, 
  saveStoredCurrentUser, 
  GUEST_USER, 
  getStoredResidents,
  saveAllResidents,
  resetResidentsToDefault
} from './data/residentData';
import {
  getStoredAppSettings,
  saveStoredAppSettings,
  DEFAULT_APP_SETTINGS
} from './data/settingsData';
import {
  getStoredTasks,
  saveAllTasks,
  getStoredHelpers,
  saveAllHelpers,
  resetTasksToDefault,
  resetHelpersToDefault
} from './data/tasksStorage';

import { Navbar } from './components/Navbar';
import { CommunityAdBoxes } from './components/CommunityAdBoxes';
import { TaskCard } from './components/TaskCard';
import { CreateTaskModal } from './components/CreateTaskModal';
import { TaskDetailModal } from './components/TaskDetailModal';
import { ChatModal } from './components/ChatModal';
import { SosModal } from './components/SosModal';
import { WalletEscrowModal } from './components/WalletEscrowModal';
import { VerificationModal } from './components/VerificationModal';
import { CommunityGuidelinesModal } from './components/CommunityGuidelinesModal';
import { HelperProfileModal } from './components/HelperProfileModal';
import { AndroidInstallModal } from './components/AndroidInstallModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RecommendedTasksSection } from './components/RecommendedTasksSection';
import { RegisterModal } from './components/RegisterModal';
import { LoginModal } from './components/LoginModal';
import { AccessRestrictedModal } from './components/AccessRestrictedModal';
import { ResidentsDirectoryModal } from './components/ResidentsDirectoryModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { TrustScoreModal } from './components/TrustScoreModal';
import { LevelVerificationGateModal } from './components/LevelVerificationGateModal';
import { ReportDisputeModal } from './components/ReportDisputeModal';
import { DisputeDetailModal } from './components/DisputeDetailModal';
import { getStoredDisputes, saveAllDisputes } from './data/disputesStorage';
import { DisputeReport, EvidenceItem, SanctionLevel } from './types';
import { calculateTrustScore, checkCanPostTask, checkCanAcceptTask } from './utils/trustScore';
import { useAIRecommendations } from './hooks/useAIRecommendations';
import { useDeviceLocation } from './hooks/useDeviceLocation';
import {
  initializeCloudDatabase,
  subscribeToCloudTasks,
  subscribeToCloudResidents,
  subscribeToCloudDisputes,
  syncTaskToCloud,
  syncResidentToCloud,
  syncDisputeToCloud,
} from './services/firestoreSync';
import { testFirestoreConnection } from './firebase';

export default function App() {
  // Device Geolocation Hook
  const deviceLocation = useDeviceLocation();
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [isCloudConnected, setIsCloudConnected] = useState(false);

  useEffect(() => {
    const handleQuota = () => setIsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Application Settings & Visual Customization State
  const [settings, setSettings] = useState<AppSettings>(() => getStoredAppSettings());

  // Core Dual Profile Mode (Requester vs Helper)
  const [currentMode, setCurrentMode] = useState<UserMode>('requester');
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => getStoredCurrentUser());
  const [wallet, setWallet] = useState<UserWallet>(INITIAL_WALLET);
  const [tasks, setTasks] = useState<TaskItem[]>(() => getStoredTasks());
  const [helpers, setHelpers] = useState<UserProfile[]>(() => getStoredHelpers());
  const [residents, setResidents] = useState<RegisteredResident[]>(() => getStoredResidents());

  // Administrator Access State
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);
  const [isAdminDashboardModalOpen, setIsAdminDashboardModalOpen] = useState(false);

  // Authentication & Registration Modal State
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAccessRestrictedModalOpen, setIsAccessRestrictedModalOpen] = useState(false);
  const [restrictedActionAttempted, setRestrictedActionAttempted] = useState<
    'create_task' | 'open_service' | 'apply_task' | 'wallet_escrow' | 'chat'
  >('create_task');
  const [isDirectoryModalOpen, setIsDirectoryModalOpen] = useState(false);

  // AI Task Recommendations based on current user profile skills & past categories
  const {
    recommendationsMap,
    recommendedTasks,
    overallSummary: aiOverallSummary,
    isLoading: isAILoading,
    isRefreshing: isAIRefreshing,
    source: aiSource,
    refreshRecommendations,
  } = useAIRecommendations(currentUser, tasks, wallet);

  // Filters
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(3);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'my_tasks'>('all');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [selectedHelper, setSelectedHelper] = useState<UserProfile | null>(null);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [isGuidelinesModalOpen, setIsGuidelinesModalOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isLevelGateModalOpen, setIsLevelGateModalOpen] = useState(false);
  const [levelGateActionAttempted, setLevelGateActionAttempted] = useState<'post_task' | 'accept_task'>('post_task');
  const [isTrustScoreModalOpen, setIsTrustScoreModalOpen] = useState(false);
  const [selectedTrustScoreUser, setSelectedTrustScoreUser] = useState<UserProfile | null>(null);

  // Dispute & 48-Hour Mediation System States
  const [disputes, setDisputes] = useState<DisputeReport[]>(() => getStoredDisputes());
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportTaskTarget, setReportTaskTarget] = useState<TaskItem | null>(null);
  const [reportUserTarget, setReportUserTarget] = useState<{ id: string; name: string; avatar: string; role?: 'requester' | 'helper' } | null>(null);
  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(null);
  const [isDisputeDetailModalOpen, setIsDisputeDetailModalOpen] = useState(false);

  useEffect(() => {
    saveAllDisputes(disputes);
  }, [disputes]);

  // Cloud Database Firestore Multi-User Real-Time Synchronization
  useEffect(() => {
    let unsubscribeTasks: (() => void) | null = null;
    let unsubscribeResidents: (() => void) | null = null;
    let unsubscribeDisputes: (() => void) | null = null;

    testFirestoreConnection().then((connected) => {
      setIsCloudConnected(connected);
      if (connected) {
        initializeCloudDatabase();

        unsubscribeTasks = subscribeToCloudTasks((cloudTasks) => {
          if (cloudTasks && cloudTasks.length > 0) {
            setTasks(cloudTasks);
            saveAllTasks(cloudTasks);
          }
        });

        unsubscribeResidents = subscribeToCloudResidents((cloudResidents) => {
          if (cloudResidents && cloudResidents.length > 0) {
            setResidents(cloudResidents);
            saveAllResidents(cloudResidents);
          }
        });

        unsubscribeDisputes = subscribeToCloudDisputes((cloudDisputes) => {
          if (cloudDisputes && cloudDisputes.length > 0) {
            setDisputes(cloudDisputes);
            saveAllDisputes(cloudDisputes);
          }
        });
      }
    });

    return () => {
      unsubscribeTasks?.();
      unsubscribeResidents?.();
      unsubscribeDisputes?.();
    };
  }, []);

  // Trust score memo for current user
  const currentUserTrust = useMemo(() => calculateTrustScore(currentUser), [currentUser]);

  // Android Launcher & PWA Shortcut listener (?mode=helper, ?action=sos)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const modeParam = params.get('mode');
      if (modeParam === 'helper' || modeParam === 'requester') {
        setCurrentMode(modeParam);
      }
      const actionParam = params.get('action');
      if (actionParam === 'sos') {
        setIsSosModalOpen(true);
      }
    }
  }, []);

  // Chat State
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [chatTaskId, setChatTaskId] = useState('');
  const [chatCounterpartName, setChatCounterpartName] = useState('');

  // Category items definition
  const CATEGORY_TABS: { id: string; label: string; icon: typeof Wrench }[] = [
    { id: 'all', label: 'Semua Kategori', icon: Filter },
    { id: 'ai_recommended', label: 'Rekomendasi AI ✨', icon: Sparkles },
    { id: 'home_repair', label: 'Micro-Task Rumah', icon: Wrench },
    { id: 'companionship', label: 'Teman Ngopi / Ngobrol', icon: Coffee },
    { id: 'elderly_care', label: 'Pendamping Lansia', icon: Heart },
    { id: 'garden_cleaning', label: 'Kebun & Halaman', icon: Leaf },
    { id: 'heavy_lifting', label: 'Angkat & Pindah', icon: Package },
    { id: 'gadget_help', label: 'Bantuan Gadget', icon: Laptop },
  ];

  // Filter tasks based on search, radius, category, AI recommendations, and mode
  const filteredTasks = useMemo(() => {
    let result = tasks.filter((t) => {
      // Radius filter
      if (t.distanceKm > maxRadiusKm) return false;

      // Category filter with AI recommendation awareness
      if (activeCategory === 'ai_recommended') {
        const rec = recommendationsMap[t.id];
        if (!rec || rec.matchScore < 70) return false;
      } else if (activeCategory !== 'all' && t.category !== activeCategory) {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = t.title.toLowerCase().includes(query);
        const matchDesc = t.description.toLowerCase().includes(query);
        const matchLoc = t.locationName.toLowerCase().includes(query);
        if (!matchTitle && !matchDesc && !matchLoc) return false;
      }

      // My Tasks tab in Requester mode
      if (currentMode === 'requester' && activeTab === 'my_tasks') {
        return t.requesterId === currentUser.id;
      }

      return true;
    });

    // When filtering by AI recommended tab, sort strictly by matchScore descending
    if (activeCategory === 'ai_recommended') {
      result = [...result].sort((a, b) => {
        const scoreA = recommendationsMap[a.id]?.matchScore || 0;
        const scoreB = recommendationsMap[b.id]?.matchScore || 0;
        return scoreB - scoreA;
      });
    }

    return result;
  }, [tasks, maxRadiusKm, activeCategory, searchQuery, currentMode, activeTab, currentUser.id, recommendationsMap]);

  // Auth & Access Gate Handlers
  const handleToggleMode = (mode: UserMode) => {
    if (mode === 'helper' && currentUser.isGuest) {
      setRestrictedActionAttempted('open_service');
      setIsAccessRestrictedModalOpen(true);
      return;
    }
    setCurrentMode(mode);
  };

  const handleOpenCreateTask = () => {
    if (currentUser.isGuest) {
      setRestrictedActionAttempted('create_task');
      setIsAccessRestrictedModalOpen(true);
      return;
    }
    const postCheck = checkCanPostTask(currentUser);
    if (!postCheck.allowed) {
      setLevelGateActionAttempted('post_task');
      setIsLevelGateModalOpen(true);
      return;
    }
    setIsCreateModalOpen(true);
  };

  const handleOpenWallet = () => {
    if (currentUser.isGuest) {
      setRestrictedActionAttempted('wallet_escrow');
      setIsAccessRestrictedModalOpen(true);
      return;
    }
    setIsWalletModalOpen(true);
  };

  const handleOpenVerification = () => {
    if (currentUser.isGuest) {
      setRestrictedActionAttempted('open_service');
      setIsAccessRestrictedModalOpen(true);
      return;
    }
    setIsVerificationModalOpen(true);
  };

  const handleRegisterSuccess = (newUser: UserProfile) => {
    setCurrentUser(newUser);
    saveStoredCurrentUser(newUser);
    const asResident: RegisteredResident = {
      ...newUser,
      phone: newUser.phone || '',
      rtRw: newUser.rtRw || 'Radius 0.2 km (Google Maps)',
      registeredAt: newUser.registeredAt || 'Baru saja',
      userType: newUser.userType || 'both',
    };
    syncResidentToCloud(asResident).catch((e) => console.warn('Cloud sync new resident notice:', e));
    setIsRegisterModalOpen(false);
    setIsAccessRestrictedModalOpen(false);
  };

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    saveStoredCurrentUser(user);
    setIsLoginModalOpen(false);
    setIsAccessRestrictedModalOpen(false);
  };

  const handleLogoutToGuest = () => {
    setCurrentUser(GUEST_USER);
    saveStoredCurrentUser(GUEST_USER);
    setCurrentMode('requester');
  };

  // Auto-persist tasks, helpers, and residents on update
  useEffect(() => {
    saveAllTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveAllHelpers(helpers);
  }, [helpers]);

  useEffect(() => {
    saveAllResidents(residents);
  }, [residents]);

  // Administrator Handlers
  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveStoredAppSettings(newSettings);
  };

  const handleUpdateResidents = (newResidents: RegisteredResident[]) => {
    setResidents(newResidents);
    saveAllResidents(newResidents);
  };

  const handleUpdateTasks = (newTasks: TaskItem[]) => {
    setTasks(newTasks);
    saveAllTasks(newTasks);
  };

  const handleUpdateHelpers = (newHelpers: UserProfile[]) => {
    setHelpers(newHelpers);
    saveAllHelpers(newHelpers);
  };

  const handleResetAllData = () => {
    const defaultSettings = DEFAULT_APP_SETTINGS;
    const defaultResidents = resetResidentsToDefault();
    const defaultTasks = resetTasksToDefault();
    const defaultHelpers = resetHelpersToDefault();

    setSettings(defaultSettings);
    saveStoredAppSettings(defaultSettings);
    setResidents(defaultResidents);
    setTasks(defaultTasks);
    setHelpers(defaultHelpers);
  };

  const handleImpersonateResident = (resident: RegisteredResident) => {
    setCurrentUser(resident);
    saveStoredCurrentUser(resident);
  };

  // Theme Gradient Memo
  const themeGradient = useMemo(() => {
    switch (settings.themeColor) {
      case 'blue':
        return 'from-blue-900 via-indigo-900 to-slate-900';
      case 'indigo':
        return 'from-indigo-950 via-purple-950 to-slate-900';
      case 'amber':
        return 'from-amber-950 via-stone-900 to-slate-950';
      case 'slate':
        return 'from-slate-900 via-slate-800 to-zinc-950';
      case 'emerald':
      default:
        return 'from-emerald-800 via-teal-800 to-slate-900';
    }
  }, [settings.themeColor]);

  // Handler: Create new Task
  const handleCreateTask = (newTaskData: Partial<TaskItem>) => {
    if (currentUser.isGuest) {
      setRestrictedActionAttempted('create_task');
      setIsAccessRestrictedModalOpen(true);
      return;
    }

    const taskId = `task-${Date.now()}`;
    const budget = newTaskData.budget || 35000;
    const platformFee = newTaskData.platformFee || Math.round(budget * 0.1);
    const totalHeld = budget + platformFee;

    const fullTask: TaskItem = {
      id: taskId,
      title: newTaskData.title || 'Tugas Baru',
      description: newTaskData.description || '',
      category: newTaskData.category as TaskCategory,
      categoryLabel: newTaskData.categoryLabel || 'Micro-Task',
      requesterId: currentUser.id,
      requesterName: currentUser.name,
      requesterAvatar: currentUser.avatar,
      requesterRating: currentUser.rating,
      requesterVerified: currentUser.idVerified,
      pricingType: newTaskData.pricingType || 'fixed',
      budget,
      estimatedHours: newTaskData.estimatedHours,
      locationName: newTaskData.locationName || 'Area Radius Terpusat Google Maps',
      distanceKm: newTaskData.distanceKm || 0.3,
      mapCoords: newTaskData.mapCoords || { x: 50, y: 50 },
      coords: newTaskData.coords || deviceLocation.coords,
      createdAt: 'Baru saja',
      scheduledTime: newTaskData.scheduledTime || 'Hari ini',
      status: 'open',
      escrowStatus: 'none',
      escrowAmount: budget,
      platformFee,
      photoUrl: newTaskData.photoUrl,
      isPublicPlaceRequired: !!newTaskData.isPublicPlaceRequired,
      isExpertRequired: !!newTaskData.isExpertRequired,
      applicants: [],
    };

    setTasks((prev) => [fullTask, ...prev]);
    setSelectedTask(fullTask);
    syncTaskToCloud(fullTask).catch((e) => console.warn('Cloud sync task notice:', e));
  };

  // Handler: Assign Helper to Task & Lock Escrow
  const handleAssignHelper = (taskId: string, applicantHelperId: string) => {
    const applicant = tasks
      .find((t) => t.id === taskId)
      ?.applicants.find((a) => a.helperId === applicantHelperId);

    if (!applicant) return;

    // Helper bank account from registered residents
    const registeredHelper = residents.find((r) => r.id === applicantHelperId);
    const helperBank = registeredHelper?.bankAccount || {
      bankName: 'Bank Mandiri',
      accountNumber: '1370-0092-1823',
      accountHolder: applicant.helperName,
    };

    const targetTitle = tasks.find((t) => t.id === taskId)?.title || 'Pekerjaan Mikro';

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            status: 'in_progress',
            escrowStatus: 'held_in_escrow',
            helperId: applicant.helperId,
            helperName: applicant.helperName,
            helperAvatar: applicant.helperAvatar,
            helperBankAccount: helperBank,
          };
        }
        return t;
      })
    );

    const selTask = tasks.find((t) => t.id === taskId);
    if (selTask) {
      syncTaskToCloud({
        ...selTask,
        status: 'in_progress',
        escrowStatus: 'held_in_escrow',
        helperId: applicant.helperId,
        helperName: applicant.helperName,
        helperAvatar: applicant.helperAvatar,
        helperBankAccount: helperBank,
      }).catch((e) => console.warn('Cloud sync select applicant notice:', e));
    }

    // Update wallet held in escrow and detailed debit mutation
    const nowStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    setWallet((prev) => {
      const newBalance = Math.max(0, prev.availableBalance - applicant.offerPrice);
      return {
        ...prev,
        availableBalance: newBalance,
        heldInEscrow: prev.heldInEscrow + applicant.offerPrice,
        totalPayments: (prev.totalPayments || 0) + applicant.offerPrice,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            taskId,
            taskTitle: `Pembayaran Escrow: ${targetTitle}`,
            type: 'pembayaran',
            amount: applicant.offerPrice,
            paymentAmount: applicant.offerPrice,
            receiptAmount: 0,
            balanceAfter: newBalance,
            date: nowStr,
            status: 'in_escrow',
            note: `Dana diamankan di Rekening Escrow Admin (${settings.adminBankAccount?.bankName || 'BCA'} ${settings.adminBankAccount?.accountNumber || '8830-1928-4011'}) untuk mitra ${applicant.helperName}`,
            adminRef: `ESCROW-ADM-${Date.now().toString().slice(-5)}`,
          },
          ...prev.transactions,
        ],
      };
    });

    // Update selectedTask modal view if open
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask((prev) =>
        prev
          ? {
              ...prev,
              status: 'in_progress',
              escrowStatus: 'held_in_escrow',
              helperId: applicant.helperId,
              helperName: applicant.helperName,
              helperAvatar: applicant.helperAvatar,
              helperBankAccount: helperBank,
            }
          : null
      );
    }
  };

  // Handler: Helper applies to task
  const handleHelperApply = (taskId: string, offerPrice: number, message: string) => {
    if (currentUser.isGuest) {
      setRestrictedActionAttempted('apply_task');
      setIsAccessRestrictedModalOpen(true);
      return;
    }

    const targetTask = tasks.find((t) => t.id === taskId);
    if (targetTask) {
      const acceptCheck = checkCanAcceptTask(currentUser, targetTask);
      if (!acceptCheck.allowed) {
        if (acceptCheck.ruleViolated === 'level_1') {
          setLevelGateActionAttempted('accept_task');
          setIsLevelGateModalOpen(true);
          return;
        }
        return;
      }
    }

    const helperTrust = calculateTrustScore(currentUser);

    const newApplicant = {
      helperId: currentUser.id,
      helperName: currentUser.name,
      helperAvatar: currentUser.avatar,
      rating: currentUser.rating,
      reviewCount: currentUser.reviewCount,
      offerPrice,
      message,
      verified: currentUser.idVerified,
      verificationLevel: helperTrust.level,
      trustScore: helperTrust.totalScore,
      expertBadge: currentUser.expertVerified,
      distanceKm: 0.3,
      appliedAt: 'Baru saja',
    };

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            applicants: [...t.applicants, newApplicant],
          };
        }
        return t;
      })
    );

    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask((prev) =>
        prev
          ? {
              ...prev,
              applicants: [...prev.applicants, newApplicant],
            }
          : null
      );
    }

    const tTarget = tasks.find((t) => t.id === taskId);
    if (tTarget) {
      syncTaskToCloud({
        ...tTarget,
        applicants: [...tTarget.applicants, newApplicant],
      }).catch((e) => console.warn('Cloud sync applicant notice:', e));
    }
  };

  // Handler: Helper finishes task and uploads proof
  const handleCompleteByHelper = (taskId: string, proofUrl: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            status: 'pending_confirmation',
            proofPhotoUrl: proofUrl,
          };
        }
        return t;
      })
    );

    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask((prev) =>
        prev
          ? {
              ...prev,
              status: 'pending_confirmation',
              proofPhotoUrl: proofUrl,
            }
          : null
      );
    }

    const compTask = tasks.find((t) => t.id === taskId);
    if (compTask) {
      syncTaskToCloud({
        ...compTask,
        status: 'pending_confirmation',
        proofPhotoUrl: proofUrl,
      }).catch((e) => console.warn('Cloud sync proof notice:', e));
    }
  };

  // Handler: Requester confirms done -> moves escrow to pending_admin_release
  const handleReleaseEscrow = (taskId: string, rating: number, comment: string) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    const nowStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const updatedTask: TaskItem = {
      ...targetTask,
      escrowStatus: 'pending_admin_release',
      requesterReview: {
        rating,
        comment,
        date: nowStr,
        authorName: currentUser.name,
        authorAvatar: currentUser.avatar,
      },
      helperReview: {
        rating: 5,
        comment: 'Terima kasih banyak, sangat ramah! Menunggu Admin Koordinator mentransfer honor dari rekening escrow.',
        date: nowStr,
        authorName: targetTask.helperName || 'Mitra',
        authorAvatar: targetTask.helperAvatar || currentUser.avatar,
      },
    };

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? updatedTask : t))
    );

    // Update wallet transactions to note pending admin payout
    setWallet((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) =>
        tx.taskId === taskId
          ? {
              ...tx,
              status: 'pending_admin' as const,
              note: `Pekerjaan telah disetujui pemohon. Menunggu Rekening Admin mentransfer honor ke rekening mitra ${targetTask.helperName || ''}`,
            }
          : tx
      ),
    }));

    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask(updatedTask);
    }

    syncTaskToCloud(updatedTask).catch((e) => console.warn('Cloud sync release escrow notice:', e));
  };

  // Handler: Admin Koordinator executes payout to helper's bank account
  const handleAdminReleasePayout = (taskId: string, refNumber: string, notes?: string) => {
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask) return;

    const payoutTime = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const completedTask: TaskItem = {
      ...targetTask,
      status: 'completed',
      escrowStatus: 'released',
      adminPayoutDate: payoutTime,
      adminPayoutRef: refNumber,
      adminPayoutNotes: notes || 'Pembayaran diteruskan dari Rekening Admin',
    };

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? completedTask : t))
    );

    syncTaskToCloud(completedTask).catch((e) => console.warn('Cloud sync admin payout notice:', e));

    const isCurrentHelper = targetTask.helperId === currentUser.id;
    const isCurrentRequester = targetTask.requesterId === currentUser.id;

    setWallet((prev) => {
      const newAvailable = isCurrentHelper
        ? prev.availableBalance + targetTask.budget
        : prev.availableBalance;
      const newHeld = isCurrentRequester
        ? Math.max(0, prev.heldInEscrow - targetTask.escrowAmount)
        : prev.heldInEscrow;
      const newEarnings = isCurrentHelper
        ? prev.totalEarnings + targetTask.budget
        : prev.totalEarnings;

      const helperTx: WalletTransaction = {
        id: `tx-${Date.now()}`,
        taskId,
        taskTitle: `Penerimaan Honor: ${targetTask.title}`,
        type: 'penerimaan',
        amount: targetTask.budget,
        paymentAmount: 0,
        receiptAmount: targetTask.budget,
        balanceAfter: newAvailable,
        date: payoutTime,
        status: 'completed',
        adminRef: refNumber,
        note: `Honor pekerjaan berhasil ditransfer oleh Admin Koordinator ke rekening Anda (${targetTask.helperBankAccount?.bankName || 'Bank'} ${targetTask.helperBankAccount?.accountNumber || ''})`,
      };

      const updatedExisting = prev.transactions.map((tx) =>
        tx.taskId === taskId
          ? {
              ...tx,
              status: 'completed' as const,
              adminRef: refNumber,
              note: `Pembayaran honor sukses diteruskan oleh Admin ke rekening mitra ${targetTask.helperName || ''}`,
            }
          : tx
      );

      return {
        ...prev,
        availableBalance: newAvailable,
        heldInEscrow: newHeld,
        totalEarnings: newEarnings,
        transactions: isCurrentHelper ? [helperTx, ...updatedExisting] : updatedExisting,
      };
    });

    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask(completedTask);
    }
  };

  // Handler: Update User's personal bank account
  const handleUpdateUserBankAccount = (bankAccount: UserBankAccount) => {
    setWallet((prev) => ({
      ...prev,
      bankAccount,
    }));
    setCurrentUser((prev) => ({
      ...prev,
      bankAccount,
    }));
    setResidents((prev) =>
      prev.map((r) => (r.id === currentUser.id ? { ...r, bankAccount } : r))
    );
  };

  // Handler: Wallet Top-Up
  const handleTopUp = (amount: number) => {
    const nowStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    setWallet((prev) => {
      const newBalance = prev.availableBalance + amount;
      return {
        ...prev,
        availableBalance: newBalance,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            taskTitle: 'Top-Up Saldo Akun (Setor ke Rekening Admin)',
            type: 'top_up',
            amount,
            paymentAmount: 0,
            receiptAmount: amount,
            balanceAfter: newBalance,
            date: nowStr,
            status: 'completed',
            note: 'Saldo siap digunakan untuk mendanai escrow tugas di rekening admin',
            adminRef: `TOPUP-${Date.now().toString().slice(-6)}`,
          },
          ...prev.transactions,
        ],
      };
    });
  };

  // Handler: Open in-app chat
  const handleOpenChat = (taskId: string, counterpartName: string) => {
    if (currentUser.isGuest) {
      setRestrictedActionAttempted('chat');
      setIsAccessRestrictedModalOpen(true);
      return;
    }
    setChatTaskId(taskId);
    setChatCounterpartName(counterpartName);
    setIsChatModalOpen(true);
  };

  // Handler: Open dispute report modal (Bisa dilaporkan kapan saja: sebelum, selama, atau sesudah task)
  const handleOpenReportDispute = (
    task?: TaskItem | null,
    targetUser?: { id: string; name: string; avatar: string; role?: 'requester' | 'helper' } | null
  ) => {
    if (currentUser.isGuest) {
      setRestrictedActionAttempted('open_service');
      setIsAccessRestrictedModalOpen(true);
      return;
    }
    setReportTaskTarget(task || null);
    setReportUserTarget(targetUser || null);
    setIsReportModalOpen(true);
  };

  // Handler: Submit new dispute report (Kunci chat & lokasi, notifikasi prioritas admin, SLA 48 jam)
  const handleSubmitDisputeReport = (newReportData: Partial<DisputeReport>) => {
    const reportId = `dsp-${Date.now()}`;
    const nowTime = Date.now();
    const deadlineTime = nowTime + 48 * 3600 * 1000;

    const fullReport: DisputeReport = {
      id: reportId,
      taskId: newReportData.taskId,
      taskTitle: newReportData.taskTitle || 'Laporan Pengguna',
      taskBudget: newReportData.taskBudget || 0,
      reporterId: currentUser.id,
      reporterName: currentUser.name,
      reporterAvatar: currentUser.avatar,
      reporterRole: newReportData.reporterRole || (currentMode === 'requester' ? 'requester' : 'helper'),
      reportedUserId: newReportData.reportedUserId || 'user_target',
      reportedUserName: newReportData.reportedUserName || 'Pihak Terlapor',
      reportedUserAvatar: newReportData.reportedUserAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      reportedUserRole: newReportData.reportedUserRole || (currentMode === 'requester' ? 'helper' : 'requester'),
      category: newReportData.category || 'unprofessional',
      categoryLabel: newReportData.categoryLabel || 'Laporan Insiden',
      stage: newReportData.stage || 'during_task',
      description: newReportData.description || '',
      createdAt: new Date(nowTime).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
      createdAtTimestamp: nowTime,
      deadlineAt: new Date(deadlineTime).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
      deadlineTimestamp: deadlineTime,
      status: 'open_mediation',
      priority: newReportData.priority || 'high',
      isChatFrozen: true,
      isLocationFrozen: true,
      frozenChatCount: 10,
      frozenLocationName: newReportData.frozenLocationName || (reportTaskTarget?.locationName || 'Radius Google Maps Terpusat'),
      evidences: newReportData.evidences || [],
    };

    setDisputes((prev) => [fullReport, ...prev]);
    syncDisputeToCloud(fullReport).catch((e) => console.warn('Cloud sync dispute notice:', e));

    // Freeze task data if attached
    if (newReportData.taskId) {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === newReportData.taskId) {
            return {
              ...t,
              isDisputed: true,
              disputeId: reportId,
              status: 'in_dispute',
              escrowStatus: 'frozen_in_dispute',
            };
          }
          return t;
        })
      );

      if (reportTaskTarget) {
        syncTaskToCloud({
          ...reportTaskTarget,
          isDisputed: true,
          disputeId: reportId,
          status: 'in_dispute',
          escrowStatus: 'frozen_in_dispute',
        }).catch((e) => console.warn('Cloud sync dispute freeze notice:', e));
      }

      if (selectedTask && selectedTask.id === newReportData.taskId) {
        setSelectedTask((prev) =>
          prev
            ? {
                ...prev,
                isDisputed: true,
                disputeId: reportId,
                status: 'in_dispute',
                escrowStatus: 'frozen_in_dispute',
              }
            : null
        );
      }
    }
  };

  // Handler: Add evidence to dispute (Kedua belah pihak bisa kirim bukti)
  const handleAddDisputeEvidence = (
    disputeId: string,
    evidence: Omit<EvidenceItem, 'id' | 'uploadedAt'>
  ) => {
    const newEvItem: EvidenceItem = {
      id: `ev-${Date.now()}`,
      ...evidence,
      uploadedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    setDisputes((prev) =>
      prev.map((d) => {
        if (d.id === disputeId) {
          return {
            ...d,
            evidences: [...(d.evidences || []), newEvItem],
          };
        }
        return d;
      })
    );

    const targetD = disputes.find((d) => d.id === disputeId);
    if (targetD) {
      syncDisputeToCloud({
        ...targetD,
        evidences: [...(targetD.evidences || []), newEvItem],
      }).catch((e) => console.warn('Cloud sync evidence notice:', e));
    }
  };

  // Handler: Resolve dispute by Admin (Sanksi bertingkat: peringatan -> pembatasan fitur -> suspend -> banned)
  const handleResolveDisputeByAdmin = (
    disputeId: string,
    sanction: SanctionLevel,
    resolutionNotes: string,
    escrowDecision: 'release_to_helper' | 'refund_to_requester' | 'split_50_50' | 'none',
    sanctionReason: string
  ) => {
    const targetDispute = disputes.find((d) => d.id === disputeId);
    if (!targetDispute) return;

    const resolvedDispute: DisputeReport = {
      ...targetDispute,
      status: 'sanction_applied',
      appliedSanction: sanction,
      sanctionReason,
      mediationResolution: resolutionNotes,
      escrowResolution: escrowDecision,
      resolvedAt: new Date().toLocaleString('id-ID'),
      adminHandlerName: 'Admin Koordinator Wilayah',
    };

    // 1. Update dispute record
    setDisputes((prev) =>
      prev.map((d) => {
        if (d.id === disputeId) {
          return resolvedDispute;
        }
        return d;
      })
    );
    syncDisputeToCloud(resolvedDispute).catch((e) => console.warn('Cloud sync resolve dispute notice:', e));

    // 2. Apply tiered sanctions to reported resident
    const reportedId = targetDispute.reportedUserId;
    const accountStatusMap: Record<SanctionLevel, 'active' | 'warning' | 'restricted' | 'suspended' | 'banned'> = {
      none: 'active',
      warning: 'warning',
      feature_restricted: 'restricted',
      suspended_temporary: 'suspended',
      banned_permanent: 'banned',
    };

    const newSanctionHistoryItem = {
      id: `sanc-${Date.now()}`,
      level: sanction,
      reason: sanctionReason,
      date: new Date().toLocaleDateString('id-ID'),
      disputeId,
    };

    setResidents((prev) =>
      prev.map((r) => {
        if (r.id === reportedId) {
          return {
            ...r,
            negativeReportsCount: (r.negativeReportsCount || 0) + 1,
            accountStatus: accountStatusMap[sanction] || 'warning',
            sanctionsHistory: [...(r.sanctionsHistory || []), newSanctionHistoryItem],
          };
        }
        return r;
      })
    );

    const targetRes = residents.find((r) => r.id === reportedId);
    if (targetRes) {
      syncResidentToCloud({
        ...targetRes,
        negativeReportsCount: (targetRes.negativeReportsCount || 0) + 1,
        accountStatus: accountStatusMap[sanction] || 'warning',
        sanctionsHistory: [...(targetRes.sanctionsHistory || []), newSanctionHistoryItem],
      }).catch((e) => console.warn('Cloud sync sanction resident notice:', e));
    }

    setHelpers((prev) =>
      prev.map((h) => {
        if (h.id === reportedId) {
          return {
            ...h,
            negativeReportsCount: (h.negativeReportsCount || 0) + 1,
            accountStatus: accountStatusMap[sanction] || 'warning',
            sanctionsHistory: [...(h.sanctionsHistory || []), newSanctionHistoryItem],
          };
        }
        return h;
      })
    );

    // If current user is the reported user, update currentUser state as well
    if (currentUser.id === reportedId) {
      setCurrentUser((prev) => ({
        ...prev,
        negativeReportsCount: (prev.negativeReportsCount || 0) + 1,
        accountStatus: accountStatusMap[sanction] || 'warning',
        sanctionsHistory: [...(prev.sanctionsHistory || []), newSanctionHistoryItem],
      }));
    }

    // 3. Handle escrow on task
    if (targetDispute.taskId) {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id === targetDispute.taskId) {
            return {
              ...t,
              status: escrowDecision === 'refund_to_requester' ? 'cancelled' : 'completed',
              escrowStatus: escrowDecision === 'refund_to_requester' ? 'refunded' : 'released',
            };
          }
          return t;
        })
      );

      const disputedT = tasks.find((t) => t.id === targetDispute.taskId);
      if (disputedT) {
        syncTaskToCloud({
          ...disputedT,
          status: escrowDecision === 'refund_to_requester' ? 'cancelled' : 'completed',
          escrowStatus: escrowDecision === 'refund_to_requester' ? 'refunded' : 'released',
        }).catch((e) => console.warn('Cloud sync dispute task resolution notice:', e));
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col antialiased selection:bg-emerald-100 selection:text-emerald-900 w-full max-w-full overflow-x-hidden">
      
      {/* Quota Exceeded Sticky Notice Banner */}
      {isQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Navbar with Mode Switcher & Safety Indicators */}
      <Navbar
        currentMode={currentMode}
        onToggleMode={handleToggleMode}
        currentUser={currentUser}
        wallet={wallet}
        settings={settings}
        isCloudConnected={isCloudConnected}
        onLogoutToGuest={handleLogoutToGuest}
        onOpenSos={() => setIsSosModalOpen(true)}
        onOpenWallet={handleOpenWallet}
        onOpenVerification={handleOpenVerification}
        onOpenTrustScore={() => {
          setSelectedTrustScoreUser(currentUser);
          setIsTrustScoreModalOpen(true);
        }}
        onOpenGuidelines={() => setIsGuidelinesModalOpen(true)}
        onOpenInstallApp={() => setIsInstallModalOpen(true)}
        onOpenRegister={() => setIsRegisterModalOpen(true)}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onOpenDirectory={() => setIsDirectoryModalOpen(true)}
        onOpenAdmin={() => setIsAdminLoginModalOpen(true)}
        activeFilterCount={0}
        activeDisputesCount={disputes.filter((d) => d.status === 'open_mediation' || d.status === 'under_review').length}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-8">
        
        {/* HERO / WELCOME BANNER (Dynamically adapting to current mode & settings theme) */}
        <div className={`mb-6 p-5 sm:p-6 rounded-3xl bg-gradient-to-r ${themeGradient} text-white shadow-lg shadow-emerald-950/10 relative overflow-hidden transition-all duration-300`}>
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {currentMode === 'requester' 
                  ? `${settings.appName} • Cari Bantuan Terdekat (${settings.rtRw})` 
                  : `${settings.appName} • Buka Jasa / Siap Membantu (${settings.neighborhoodName})`}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white leading-tight">
              {currentMode === 'requester' ? (
                <>
                  <span className="block">Pekerjaan Sepele Rumah &amp; Teman Ngobrol Santai.</span>
                  <span className="block text-emerald-300 mt-1">Dibantu Tetangga Sekitar.</span>
                </>
              ) : (
                <>
                  <span className="block">Bantu Tetangga Terdekat,</span>
                  <span className="block text-teal-300 mt-1">Dapatkan Penghasilan &amp; Relasi Hangat.</span>
                </>
              )}
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/90 mt-2 leading-relaxed">
              {currentMode === 'requester' ? (
                'Atasi burnout dan kerepotan harian Anda: dari pasang paku, genting bocor, cabut rumput, hingga teman ngopi santai di kafe publik. Pembayaran 100% aman ditahan di Rekening Bersama Escrow sampai pekerjaan selesai.'
              ) : (
                'Manfaatkan waktu luang & keahlian Anda untuk membantu warga di radius 1–5 km. Tanpa potongan rumit, terlindungi verifikasi e-KTP dua arah dan pencairan dana escrow langsung cair.'
              )}
            </p>

            {/* Mode Specific Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 mt-4 pt-1">
              {currentMode === 'requester' ? (
                <button
                  id="hero-create-task-btn"
                  onClick={handleOpenCreateTask}
                  className="px-4 sm:px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  Buat Permintaan Bantuan
                </button>
              ) : (
                <button
                  id="hero-view-verification-btn"
                  onClick={handleOpenVerification}
                  className="px-4 sm:px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Verifikasi Wajah, No HP &amp; KTP
                </button>
              )}

              {/* Tombol Cepat Pendaftaran jika mode pengunjung */}
              {currentUser.isGuest ? (
                <button
                  id="hero-register-btn"
                  onClick={() => setIsRegisterModalOpen(true)}
                  className="px-3.5 sm:px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Lock className="w-4 h-4" />
                  <span>Daftar Warga (Buka Akses)</span>
                </button>
              ) : (
                <>
                  <button
                    id="hero-trust-score-btn"
                    onClick={() => {
                      setSelectedTrustScoreUser(currentUser);
                      setIsTrustScoreModalOpen(true);
                    }}
                    className="px-3.5 sm:px-4 py-2.5 bg-emerald-500/20 hover:bg-emerald-500/35 text-white font-extrabold text-xs sm:text-sm rounded-xl backdrop-blur-xs border border-emerald-400/40 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-2xs"
                    title="Lihat rincian Trust Score & Status Aturan Keamanan"
                  >
                    <Award className="w-4 h-4 text-amber-300" />
                    <span>Trust Score: {currentUserTrust.totalScore}/100</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${currentUserTrust.level === 2 ? 'bg-emerald-400/30 text-emerald-200' : 'bg-amber-400/30 text-amber-200'}`}>
                      Lvl {currentUserTrust.level}
                    </span>
                  </button>

                  <button
                    id="hero-switch-account-btn"
                    onClick={() => setIsLoginModalOpen(true)}
                    className="px-3 sm:px-3.5 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm rounded-xl backdrop-blur-xs border border-white/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                    title="Ganti akun warga atau keluar ke mode tamu"
                  >
                    <Users className="w-4 h-4 text-emerald-300" />
                    <span>Akun: {currentUser.name.split(' ')[0]}</span>
                  </button>
                </>
              )}

              {/* Tombol Koordinator / Admin */}
              <button
                id="hero-admin-btn"
                onClick={() => setIsAdminLoginModalOpen(true)}
                className="px-3.5 sm:px-4 py-2.5 bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 font-bold text-xs sm:text-sm rounded-xl backdrop-blur-xs border border-amber-400/40 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shadow-sm"
                title="Buka Menu Administrator & Koordinator Wilayah"
              >
                <Shield className="w-4 h-4 text-amber-300" />
                <span>Panel Koordinator Wilayah</span>
              </button>

              <button
                id="hero-install-app-btn"
                onClick={() => setIsInstallModalOpen(true)}
                className="px-3.5 sm:px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm rounded-xl backdrop-blur-xs border border-white/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                title="Pasang Aplikasi di HP Android"
              >
                <Smartphone className="w-4 h-4 text-emerald-300" />
                <span>Instal App Android</span>
              </button>

              <button
                id="hero-guidelines-btn"
                onClick={() => setIsGuidelinesModalOpen(true)}
                className="px-3 sm:px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm rounded-xl border border-white/15 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Info className="w-4 h-4 text-emerald-300" />
                Panduan
              </button>
            </div>
          </div>

          {/* Decorative Corner Icon */}
          <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none text-white hidden sm:block">
            {currentMode === 'requester' ? (
              <Coffee className="w-64 h-64" />
            ) : (
              <Wrench className="w-64 h-64" />
            )}
          </div>
        </div>

        {/* PEMBERITAHUAN KHUSUS STATUS PENGUNJUNG / TAMU BELUM TERDAFTAR */}
        {currentUser.isGuest ? (
          <div 
            id="guest-notice-banner"
            className="mb-6 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-orange-500/15 border border-amber-300/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-slate-900">
                    Akses Terkunci — Mode Pengunjung (Belum Terdata)
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900 border border-amber-300">
                    Wajib Terdata
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-1 max-w-2xl leading-relaxed">
                  Semua warga yang berinteraksi di aplikasi wajib terdata. Pengunjung yang belum terdaftar tidak memiliki akses untuk <strong>mencari bantuan</strong> ataupun <strong>membuka jasa</strong>. Daftarkan diri Anda atau masuk akun untuk membuka akses penuh.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto">
              <button
                id="banner-register-btn"
                onClick={() => setIsRegisterModalOpen(true)}
                className="flex-1 md:flex-none px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Daftar Sekarang</span>
              </button>
              <button
                id="banner-login-btn"
                onClick={() => setIsLoginModalOpen(true)}
                className="flex-1 md:flex-none px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 shadow-2xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Masuk Akun</span>
              </button>
              <button
                id="banner-directory-btn"
                onClick={() => setIsDirectoryModalOpen(true)}
                className="px-3 py-2 text-slate-600 hover:text-slate-900 text-xs font-semibold underline cursor-pointer"
              >
                Buku Warga
              </button>
            </div>
          </div>
        ) : (
          <div 
            id="resident-status-bar"
            className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-center gap-2 text-emerald-950">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="font-semibold">
                Status Warga Aktif: <strong>{currentUser.name}</strong> ({currentUser.rtRw || 'Radius Terpusat Google Maps'})
              </span>
              <span className="hidden sm:inline text-emerald-700 font-normal">
                • e-KTP &amp; No HP Terdaftar
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                id="bar-directory-btn"
                onClick={() => setIsDirectoryModalOpen(true)}
                className="text-emerald-800 hover:underline font-bold text-[11px] cursor-pointer"
              >
                Buku Warga
              </button>
              <span className="text-emerald-300">•</span>
              <button
                id="bar-switch-btn"
                onClick={() => setIsLoginModalOpen(true)}
                className="text-emerald-800 hover:underline font-medium text-[11px] cursor-pointer"
              >
                Ganti Akun
              </button>
              <span className="text-emerald-300">•</span>
              <button
                id="bar-logout-btn"
                onClick={handleLogoutToGuest}
                className="text-slate-500 hover:text-slate-800 font-medium text-[11px] cursor-pointer"
                title="Kembali ke mode pengunjung untuk menguji batasan akses"
              >
                Keluar (Mode Tamu)
              </button>
            </div>
          </div>
        )}

        {/* FILTER & SEARCH CONTROL BAR */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                id="search-task-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari tugas, paku, teman ngopi, galon..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium bg-slate-50 focus:bg-white transition-all"
              />
            </div>

            {/* Requester Mode Tab: Semua vs Tugas Saya */}
            {currentMode === 'requester' && (
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs w-full md:w-auto justify-center">
                <button
                  id="filter-tab-all"
                  onClick={() => setActiveTab('all')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    activeTab === 'all'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semua Tugas Sekitar ({tasks.length})
                </button>
                <button
                  id="filter-tab-my"
                  onClick={() => setActiveTab('my_tasks')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    activeTab === 'my_tasks'
                      ? 'bg-white text-emerald-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Tugas Aktif Saya ({tasks.filter((t) => t.requesterId === currentUser.id).length})
                </button>
              </div>
            )}

            {/* Fast Trigger Create Task button (if in Requester mode) */}
            {currentMode === 'requester' && (
              <button
                id="create-task-quick-btn"
                onClick={() => setIsCreateModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                Posting Tugas Baru
              </button>
            )}
          </div>

          {/* Category Pills Slider */}
          <div className="flex items-center gap-2 overflow-x-auto pt-3 mt-3 border-t border-slate-100 pb-1 scrollbar-none">
            {CATEGORY_TABS.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  id={`cat-tab-${cat.id}`}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 'RECOMMENDED FOR YOU' AI SECTION */}
        <RecommendedTasksSection
          recommendedList={recommendedTasks}
          currentUser={currentUser}
          overallSummary={aiOverallSummary}
          isLoading={isAILoading}
          isRefreshing={isAIRefreshing}
          source={aiSource}
          onRefresh={refreshRecommendations}
          onSelectTask={(task) => setSelectedTask(task)}
        />

        {/* 2 KOTAK RUANG IKLAN WARGA & UMKM LINGKUNGAN */}
        <CommunityAdBoxes />

        {/* TASK GRID FEED */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>
                  {activeCategory === 'ai_recommended' 
                    ? 'Tugas Paling Cocok dengan Keahlian Anda' 
                    : 'Daftar Permintaan Bantuan'}
                </span>
                <span className="text-xs font-normal text-slate-500">
                  (Ditemukan {filteredTasks.length} tugas dalam radius {maxRadiusKm} km)
                </span>
              </h2>
            </div>
            
            <div className="text-xs text-slate-500 hidden sm:block">
              Diperbarui secara real-time via Geolocation
            </div>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="p-12 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">
                Tidak ada tugas yang cocok dengan filter
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Coba perluas radius pencarian menjadi 5 km atau pilih &ldquo;Semua Kategori&rdquo;.
              </p>
              <button
                id="reset-filter-btn"
                onClick={() => {
                  setMaxRadiusKm(5);
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
              >
                Reset Filter &amp; Perluas Radius
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  userMode={currentMode}
                  currentUserId={currentUser.id}
                  aiRecommendation={recommendationsMap[task.id]}
                  onSelect={(t) => setSelectedTask(t)}
                />
              ))}
            </div>
          )}
        </div>

        {/* NEARBY VERIFIED HELPERS SECTION (Community Showcase) */}
        <div className="mt-10 pt-8 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-600" />
                Mitra Tetangga Siap Membantu Terdekat
              </h2>
              <p className="text-xs text-slate-500">
                Warga sekitar yang telah lulus verifikasi e-KTP &amp; pelatihan keselamatan
              </p>
            </div>
            <button
              id="view-all-helpers-btn"
              onClick={() => setIsGuidelinesModalOpen(true)}
              className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
            >
              Standar Verifikasi Identitas
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {helpers.map((helper) => (
              <div
                key={helper.id}
                id={`helper-card-${helper.id}`}
                onClick={() => setSelectedHelper(helper)}
                className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-teal-500 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="relative">
                      <img
                        src={helper.avatar}
                        alt={helper.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                      {helper.idVerified && (
                        <span className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-0.5 rounded-full" title="e-KTP Terverifikasi">
                          <ShieldCheck className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                        ★ {helper.rating}
                      </span>
                      <div className="text-[10px] text-slate-500 mt-1">
                        {helper.completedTasks} tugas
                      </div>
                    </div>
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 line-clamp-1">
                    {helper.name}
                  </h3>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span className="truncate">{helper.neighborhood} ({helper.distanceKm} km)</span>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {helper.skills.slice(0, 2).map((skill, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-800">
                    {helper.hourlyRate ? `Rp ${(helper.hourlyRate / 1000)}k/jam` : 'Tarif Nego'}
                  </span>
                  <span className="text-[11px] text-slate-500 font-semibold group-hover:text-emerald-700">
                    Lihat Profil →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="mt-12 bg-white border-t border-slate-200 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">{settings.appName}</span>
            <span>•</span>
            <span>{settings.neighborhoodName} ({settings.rtRw})</span>
            <span>•</span>
            <span>Platform Hiperlokal Gotong Royong</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <button
              onClick={() => setIsAdminLoginModalOpen(true)}
              className="hover:text-amber-800 font-bold text-amber-700 flex items-center gap-1 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-amber-600" />
              <span>Akses Administrator Wilayah</span>
            </button>
            <span>•</span>
            <button onClick={() => setIsGuidelinesModalOpen(true)} className="hover:text-slate-900 cursor-pointer">
              Panduan Komunitas
            </button>
            <span>•</span>
            <button onClick={() => setIsWalletModalOpen(true)} className="hover:text-slate-900 cursor-pointer">
              Sistem Escrow Aman
            </button>
            <span>•</span>
            <button onClick={() => setIsSosModalOpen(true)} className="hover:text-rose-600 font-semibold text-rose-700 cursor-pointer">
              Protokol Darurat SOS
            </button>
          </div>
        </div>
      </footer>

      {/* ALL INTERACTIVE MODALS */}
      
      {/* 1. Create Task Modal */}
      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateTask}
        currentUserName={currentUser.name}
        currentUserAvatar={currentUser.avatar}
        walletBalance={wallet.availableBalance}
      />

      {/* 2. Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          userMode={currentMode}
          currentUser={currentUser}
          onAssignHelper={handleAssignHelper}
          onHelperApply={handleHelperApply}
          onCompleteByHelper={handleCompleteByHelper}
          onReleaseEscrow={handleReleaseEscrow}
          onOpenChat={(taskId, counterpart) => handleOpenChat(taskId, counterpart)}
          onViewProfile={(userId) => {
            const h = helpers.find((item) => item.id === userId);
            if (h) setSelectedHelper(h);
          }}
          onRequireRegistration={(action) => {
            setRestrictedActionAttempted(action);
            setIsAccessRestrictedModalOpen(true);
          }}
          onOpenVerification={() => setIsVerificationModalOpen(true)}
          onOpenReportDispute={(task, target) => handleOpenReportDispute(task, target)}
          onOpenDisputeDetail={(disputeId) => {
            setSelectedDisputeId(disputeId);
            setIsDisputeDetailModalOpen(true);
          }}
          activeDispute={selectedTask ? disputes.find((d) => d.taskId === selectedTask.id && d.status !== 'resolved') || null : null}
        />
      )}

      {/* 3. In-App Safe Chat Modal */}
      <ChatModal
        isOpen={isChatModalOpen}
        onClose={() => setIsChatModalOpen(false)}
        taskId={chatTaskId}
        counterpartName={chatCounterpartName}
        currentUserId={currentUser.id}
        currentUserName={currentUser.name}
        isCompanionship={true}
        isChatFrozen={Boolean(
          tasks.find((t) => t.id === chatTaskId)?.isDisputed ||
          disputes.some((d) => d.taskId === chatTaskId && d.isChatFrozen && d.status !== 'resolved')
        )}
        activeDispute={disputes.find((d) => d.taskId === chatTaskId) || null}
        onOpenReportDispute={() => {
          const t = tasks.find((t) => t.id === chatTaskId);
          handleOpenReportDispute(t || null, {
            id: 'chat_target',
            name: chatCounterpartName,
            avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
          });
        }}
      />

      {/* 4. Emergency SOS Modal */}
      <SosModal
        isOpen={isSosModalOpen}
        onClose={() => setIsSosModalOpen(false)}
        emergencyContact={currentUser.emergencyContact}
        userName={currentUser.name}
        userCoords={deviceLocation.coords}
        locationName={settings.neighborhoodName || 'Radius Terpusat Google Maps'}
      />

      {/* 5. Wallet & Escrow Ledger Modal */}
      <WalletEscrowModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        wallet={wallet}
        settings={settings}
        onTopUp={handleTopUp}
        onUpdateUserBankAccount={handleUpdateUserBankAccount}
      />

      {/* 6. Verification & Safety Badge Center Modal */}
      <VerificationModal
        isOpen={isVerificationModalOpen}
        onClose={() => setIsVerificationModalOpen(false)}
        user={currentUser}
        onUpdateVerification={(updates) => {
          setCurrentUser((prev) => {
            const next = { ...prev, ...updates };
            saveStoredCurrentUser(next);
            setResidents((prevRes) =>
              prevRes.map((r) => (r.id === next.id ? { ...r, ...next } : r))
            );
            return next;
          });
        }}
      />

      {/* 7. Community Guidelines & Anti-Harassment Modal */}
      <CommunityGuidelinesModal
        isOpen={isGuidelinesModalOpen}
        onClose={() => setIsGuidelinesModalOpen(false)}
      />

      {/* 8. Helper / User Profile Modal */}
      <HelperProfileModal
        user={selectedHelper}
        isOpen={!!selectedHelper}
        onClose={() => setSelectedHelper(null)}
        onStartChat={(name) => handleOpenChat('task-general', name)}
        onOpenTrustScore={(u) => {
          setSelectedTrustScoreUser(u);
          setIsTrustScoreModalOpen(true);
        }}
      />

      {/* Level 2 Verification Gate Modal (Rule: User baru hanya bisa lihat task) */}
      <LevelVerificationGateModal
        isOpen={isLevelGateModalOpen}
        onClose={() => setIsLevelGateModalOpen(false)}
        onOpenVerification={() => {
          setIsLevelGateModalOpen(false);
          setIsVerificationModalOpen(true);
        }}
        actionAttempted={levelGateActionAttempted}
        currentUser={currentUser}
      />

      {/* Trust Score System Breakdown Modal (Skala 0 - 100 Poin) */}
      <TrustScoreModal
        user={selectedTrustScoreUser || currentUser}
        isOpen={isTrustScoreModalOpen}
        onClose={() => {
          setIsTrustScoreModalOpen(false);
          setSelectedTrustScoreUser(null);
        }}
        onOpenVerification={() => {
          setIsTrustScoreModalOpen(false);
          setIsVerificationModalOpen(true);
        }}
        isCurrentUser={!selectedTrustScoreUser || selectedTrustScoreUser.id === currentUser.id}
      />

      {/* 9. Android App Installation Modal */}
      <AndroidInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

      {/* 10. Offline Status Floating Toast */}
      <OfflineIndicator />

      {/* 11. Resident Registration Modal (Untuk Pengunjung Belum Terdaftar) */}
      <RegisterModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        onRegisterSuccess={handleRegisterSuccess}
        onSwitchToLogin={() => {
          setIsRegisterModalOpen(false);
          setIsLoginModalOpen(true);
        }}
      />

      {/* 12. Resident Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onSwitchToRegister={() => {
          setIsLoginModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
      />

      {/* 13. Access Restricted Modal (Pintu Akses Terkunci) */}
      <AccessRestrictedModal
        isOpen={isAccessRestrictedModalOpen}
        onClose={() => setIsAccessRestrictedModalOpen(false)}
        actionType={restrictedActionAttempted}
        onOpenRegister={() => {
          setIsAccessRestrictedModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
        onOpenLogin={() => {
          setIsAccessRestrictedModalOpen(false);
          setIsLoginModalOpen(true);
        }}
        onOpenDirectory={() => {
          setIsAccessRestrictedModalOpen(false);
          setIsDirectoryModalOpen(true);
        }}
      />

      {/* 14. Neighborhood Residents Directory Modal */}
      <ResidentsDirectoryModal
        isOpen={isDirectoryModalOpen}
        onClose={() => setIsDirectoryModalOpen(false)}
        residents={residents}
        currentUser={currentUser}
        onOpenRegister={() => {
          setIsDirectoryModalOpen(false);
          setIsRegisterModalOpen(true);
        }}
        onSelectResident={(resident) => {
          setCurrentUser(resident);
          saveStoredCurrentUser(resident);
          setIsDirectoryModalOpen(false);
        }}
      />

      {/* 15. Administrator Login PIN Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginModalOpen}
        onClose={() => setIsAdminLoginModalOpen(false)}
        correctPin={settings.adminPin || '1234'}
        onSuccess={() => {
          setIsAdminLoginModalOpen(false);
          setIsAdminDashboardModalOpen(true);
        }}
        onResetToDefaultPin={() => {
          const updated = { ...settings, adminPin: '1234' };
          handleUpdateSettings(updated);
        }}
      />

      {/* 16. Administrator Comprehensive Dashboard Modal */}
      <AdminDashboardModal
        isOpen={isAdminDashboardModalOpen}
        onClose={() => setIsAdminDashboardModalOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        residents={residents}
        onUpdateResidents={handleUpdateResidents}
        tasks={tasks}
        onUpdateTasks={handleUpdateTasks}
        helpers={helpers}
        onUpdateHelpers={handleUpdateHelpers}
        onResetAllData={handleResetAllData}
        onImpersonateResident={handleImpersonateResident}
        onAdminReleasePayout={handleAdminReleasePayout}
        disputes={disputes}
        onResolveDispute={handleResolveDisputeByAdmin}
        onAddDisputeEvidence={handleAddDisputeEvidence}
      />

      {/* 17. Report & Dispute Resolution Modal (User bisa lapor kapan saja) */}
      <ReportDisputeModal
        isOpen={isReportModalOpen}
        onClose={() => {
          setIsReportModalOpen(false);
          setReportTaskTarget(null);
          setReportUserTarget(null);
        }}
        currentUser={currentUser}
        task={reportTaskTarget}
        targetUser={reportUserTarget}
        onSubmitReport={handleSubmitDisputeReport}
      />

      {/* 18. Dispute Detail & Two-Way Evidence Mediation Modal (48 Jam SLA) */}
      <DisputeDetailModal
        isOpen={isDisputeDetailModalOpen}
        onClose={() => {
          setIsDisputeDetailModalOpen(false);
          setSelectedDisputeId(null);
        }}
        dispute={disputes.find((d) => d.id === selectedDisputeId) || null}
        currentUser={currentUser}
        onAddEvidence={handleAddDisputeEvidence}
      />

      {/* 19. Android / Mobile Bottom Ergonomic Navigation Bar */}
      <MobileBottomNav
        currentMode={currentMode}
        onToggleMode={handleToggleMode}
        wallet={wallet}
        onOpenCreateTask={handleOpenCreateTask}
        onOpenWallet={handleOpenWallet}
        onOpenSos={() => setIsSosModalOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        isGuest={currentUser.isGuest}
        onOpenRegister={() => setIsRegisterModalOpen(true)}
      />

    </div>
  );
}
