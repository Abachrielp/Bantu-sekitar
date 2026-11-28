import { FC, useState, useMemo, FormEvent } from 'react';
import { 
  X, 
  Wallet, 
  Lock, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ShieldCheck, 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  HelpCircle,
  QrCode,
  DollarSign,
  Filter,
  Search,
  Printer,
  Building,
  User,
  Edit2,
  FileText,
  AlertCircle,
  Check,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { AppSettings, UserBankAccount, UserWallet, WalletTransaction } from '../types';

interface WalletEscrowModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: UserWallet;
  settings?: AppSettings;
  onTopUp: (amount: number) => void;
  onUpdateUserBankAccount?: (account: UserBankAccount) => void;
}

export const WalletEscrowModal: FC<WalletEscrowModalProps> = ({
  isOpen,
  onClose,
  wallet,
  settings,
  onTopUp,
  onUpdateUserBankAccount,
}) => {
  if (!isOpen) return null;

  // Tabs: 'recap' (Rekapitulasi Mutasi), 'accounts' (Rekening Saya & Admin), 'topup' (Setor / Isi Saldo)
  const [activeTab, setActiveTab] = useState<'recap' | 'accounts' | 'topup'>('recap');
  
  // Filter & Search states
  const [filterType, setFilterType] = useState<'all' | 'pembayaran' | 'penerimaan' | 'escrow'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Top-Up state
  const [topUpAmount, setTopUpAmount] = useState<number>(100000);
  const [showTopUpSuccess, setShowTopUpSuccess] = useState(false);

  // Edit User Bank Account State
  const [isEditingUserBank, setIsEditingUserBank] = useState(false);
  const [bankForm, setBankForm] = useState<UserBankAccount>({
    bankName: wallet.bankAccount?.bankName || 'BCA (Bank Central Asia)',
    accountNumber: wallet.bankAccount?.accountNumber || '5271-8890-21',
    accountHolder: wallet.bankAccount?.accountHolder || 'Rian Pratama',
  });
  const [bankSavedToast, setBankSavedToast] = useState(false);

  // Print / Statement Modal
  const [showPrintModal, setShowPrintModal] = useState(false);

  const adminBank = settings?.adminBankAccount || {
    bankName: 'BCA (Bank Central Asia)',
    accountNumber: '8830-1928-4011',
    accountHolder: 'Admin Koordinator Wilayah (Rekening Escrow Pusat)',
    notes: 'Rekening resmi penampung dana escrow sebelum diteruskan oleh admin ke mitra',
  };

  const handleExecuteTopUp = () => {
    onTopUp(topUpAmount);
    setShowTopUpSuccess(true);
    setTimeout(() => setShowTopUpSuccess(false), 2500);
  };

  const handleSaveUserBank = (e: FormEvent) => {
    e.preventDefault();
    if (onUpdateUserBankAccount) {
      onUpdateUserBankAccount(bankForm);
    }
    setIsEditingUserBank(false);
    setBankSavedToast(true);
    setTimeout(() => setBankSavedToast(false), 2500);
  };

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return wallet.transactions.filter((tx) => {
      // Type matching
      if (filterType === 'pembayaran') {
        const isPayment = tx.type === 'pembayaran' || tx.type === 'escrow_hold' || (tx.paymentAmount && tx.paymentAmount > 0);
        if (!isPayment) return false;
      } else if (filterType === 'penerimaan') {
        const isReceipt = tx.type === 'penerimaan' || tx.type === 'earning' || tx.type === 'top_up' || (tx.receiptAmount && tx.receiptAmount > 0);
        if (!isReceipt) return false;
      } else if (filterType === 'escrow') {
        if (tx.status !== 'in_escrow' && tx.status !== 'pending_admin') return false;
      }

      // Search matching
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = tx.taskTitle.toLowerCase().includes(q);
        const matchId = tx.id.toLowerCase().includes(q);
        const matchNote = tx.note?.toLowerCase().includes(q) || false;
        const matchRef = tx.adminRef?.toLowerCase().includes(q) || false;
        return matchTitle || matchId || matchNote || matchRef;
      }

      return true;
    });
  }, [wallet.transactions, filterType, searchQuery]);

  // Aggregate Totals
  const totalDebit = useMemo(() => {
    return wallet.transactions.reduce((acc, tx) => {
      if (tx.paymentAmount) return acc + tx.paymentAmount;
      if (tx.type === 'pembayaran' || tx.type === 'escrow_hold') return acc + tx.amount;
      return acc;
    }, 0);
  }, [wallet.transactions]);

  const totalCredit = useMemo(() => {
    return wallet.transactions.reduce((acc, tx) => {
      if (tx.receiptAmount) return acc + tx.receiptAmount;
      if (tx.type === 'penerimaan' || tx.type === 'earning') return acc + tx.amount;
      return acc;
    }, 0);
  }, [wallet.transactions]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[94vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in duration-200">
        
        {/* Modal Top Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-white text-base sm:text-lg">
                  Buku Rekening &amp; Rekapitulasi Escrow Pengguna
                </h2>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                  Escrow Terpusat Admin
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Pencatatan transparan mutasi pembayaran ke rekening admin dan penerimaan honor setelah tugas diverifikasi
              </p>
            </div>
          </div>
          <button
            id="close-wallet-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="bg-slate-100 px-5 sm:px-6 py-2 border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setActiveTab('recap')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'recap'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-emerald-600" />
              <span>Rekapitulasi Mutasi Transaksi</span>
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 text-slate-700 font-bold">
                {wallet.transactions.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('accounts')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'accounts'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <Building className="w-3.5 h-3.5 text-teal-600" />
              <span>Rekening Saya &amp; Rekening Admin</span>
            </button>

            <button
              onClick={() => setActiveTab('topup')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'topup'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5 text-blue-600" />
              <span>Setor / Top-Up Saldo</span>
            </button>
          </div>

          <button
            onClick={() => setShowPrintModal(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer shadow-2xs"
            title="Cetak lembar rekapitulasi mutasi rekening"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">Cetak Rekapitulasi</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50/50">
          
          {/* Summary Balance Cards (4 Grid Cards) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {/* 1. Saldo Tersedia */}
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-800 text-white shadow-sm border border-emerald-600">
              <div className="text-[11px] text-emerald-100 flex items-center justify-between font-medium">
                <span>Saldo Akun Tersedia</span>
                <Wallet className="w-4 h-4 text-emerald-300" />
              </div>
              <div className="text-xl sm:text-2xl font-black mt-1.5 tracking-tight">
                Rp {wallet.availableBalance.toLocaleString('id-ID')}
              </div>
              <div className="text-[10px] text-emerald-200 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span>Siap ditarik atau didanai</span>
              </div>
            </div>

            {/* 2. Tertahan di Escrow Admin */}
            <div className="p-3.5 rounded-xl bg-slate-900 text-white shadow-sm border border-slate-800">
              <div className="text-[11px] text-amber-400 flex items-center justify-between font-medium">
                <span>Tertahan di Escrow Admin</span>
                <Lock className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-xl sm:text-2xl font-black mt-1.5 text-amber-300 tracking-tight">
                Rp {wallet.heldInEscrow.toLocaleString('id-ID')}
              </div>
              <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-amber-400 shrink-0" />
                <span>Aman di Rekening Admin</span>
              </div>
            </div>

            {/* 3. Total Pembayaran (Debit) */}
            <div className="p-3.5 rounded-xl bg-white border border-rose-200/80 shadow-xs">
              <div className="text-[11px] text-rose-700 flex items-center justify-between font-semibold">
                <span>Total Pembayaran (Debit)</span>
                <ArrowUpRight className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-xl sm:text-2xl font-black mt-1.5 text-rose-950 tracking-tight">
                Rp {totalDebit.toLocaleString('id-ID')}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                Total keluar ke Rekening Admin
              </div>
            </div>

            {/* 4. Total Penerimaan (Kredit) */}
            <div className="p-3.5 rounded-xl bg-white border border-teal-200/80 shadow-xs">
              <div className="text-[11px] text-teal-700 flex items-center justify-between font-semibold">
                <span>Total Penerimaan (Kredit)</span>
                <ArrowDownLeft className="w-4 h-4 text-teal-600" />
              </div>
              <div className="text-xl sm:text-2xl font-black mt-1.5 text-teal-950 tracking-tight">
                Rp {(totalCredit || wallet.totalEarnings).toLocaleString('id-ID')}
              </div>
              <div className="text-[10px] text-slate-500 mt-1">
                Total diteruskan oleh Admin
              </div>
            </div>
          </div>

          {/* Banner: Sistem Escrow Berpusat pada Rekening Admin */}
          <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-lg bg-amber-100 text-amber-800 shrink-0 mt-0.5">
                <Building className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-amber-950 flex items-center gap-1.5">
                  <span>Rekening Penampung Escrow Terpusat Admin Milik Wilayah:</span>
                  <span className="px-2 py-0.2 rounded-md bg-amber-200/70 text-amber-900 font-extrabold text-[10px]">
                    {adminBank.bankName}
                  </span>
                </div>
                <div className="text-slate-700 mt-0.5 text-[11px] leading-relaxed">
                  No. Rekening: <strong className="font-mono text-slate-900">{adminBank.accountNumber}</strong> a.n.{' '}
                  <strong>{adminBank.accountHolder}</strong>.
                  <span className="block text-slate-600 mt-0.5">
                    Dana pekerjaan ditahan aman di rekening ini. Setelah pekerjaan selesai diverifikasi, <strong>Admin yang akan mentransfer / melanjutkan pembayaran ke rekening mitra</strong>.
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('accounts')}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shrink-0 self-start sm:self-center transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>Cek Info Rekening</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* TAB 1: REKAPITULASI MUTASI TRANSAKSI */}
          {activeTab === 'recap' && (
            <div className="space-y-3.5">
              
              {/* Filter and Search Bar */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                  <span className="text-[11px] font-bold text-slate-500 mr-1 flex items-center gap-1 shrink-0">
                    <Filter className="w-3 h-3" />
                    Filter:
                  </span>
                  <button
                    onClick={() => setFilterType('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      filterType === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Semua
                  </button>
                  <button
                    onClick={() => setFilterType('pembayaran')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      filterType === 'pembayaran'
                        ? 'bg-rose-700 text-white'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                    }`}
                  >
                    Pembayaran (Keluar)
                  </button>
                  <button
                    onClick={() => setFilterType('penerimaan')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      filterType === 'penerimaan'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    Penerimaan (Masuk)
                  </button>
                  <button
                    onClick={() => setFilterType('escrow')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      filterType === 'escrow'
                        ? 'bg-amber-700 text-white'
                        : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    Tertahan di Admin
                  </button>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari item transaksi / ref..."
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Rekapitulasi Mutation Table (Core Requirement) */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100/90 text-slate-800 font-extrabold text-[11px] uppercase tracking-wider border-b border-slate-200">
                        <th className="p-3 w-36 whitespace-nowrap">Tanggal &amp; Waktu</th>
                        <th className="p-3">Item Transaksi</th>
                        <th className="p-3 text-right w-32 whitespace-nowrap">Pembayaran (Debit)</th>
                        <th className="p-3 text-right w-32 whitespace-nowrap">Penerimaan (Kredit)</th>
                        <th className="p-3 text-center w-36 whitespace-nowrap">Status Rekening Admin</th>
                        <th className="p-3 text-right w-32 whitespace-nowrap">Saldo Berjalan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-slate-400">
                            Tidak ada data transaksi yang sesuai filter
                          </td>
                        </tr>
                      ) : (
                        filteredTransactions.map((tx) => {
                          const isPayment = tx.type === 'pembayaran' || tx.type === 'escrow_hold' || (tx.paymentAmount && tx.paymentAmount > 0);
                          const paymentVal = tx.paymentAmount || (isPayment ? tx.amount : 0);
                          const isReceipt = tx.type === 'penerimaan' || tx.type === 'earning' || tx.type === 'top_up' || (tx.receiptAmount && tx.receiptAmount > 0);
                          const receiptVal = tx.receiptAmount || (isReceipt ? tx.amount : 0);

                          return (
                            <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                              {/* 1. Tanggal */}
                              <td className="p-3 text-slate-600 font-medium whitespace-nowrap">
                                <div className="text-slate-900 font-semibold">{tx.date}</div>
                                <div className="text-[10px] text-slate-400 font-mono">ID: {tx.id}</div>
                              </td>

                              {/* 2. Item Transaksi */}
                              <td className="p-3">
                                <div className="font-bold text-slate-900 leading-tight">
                                  {tx.taskTitle}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                                  {tx.note || 'Transaksi rekening escrow'}
                                </div>
                                {tx.adminRef && (
                                  <div className="text-[10px] text-emerald-700 font-mono font-medium mt-0.5 flex items-center gap-1">
                                    <Check className="w-3 h-3 text-emerald-600" />
                                    <span>Ref Admin: {tx.adminRef}</span>
                                  </div>
                                )}
                              </td>

                              {/* 3. Pembayaran (Debit) */}
                              <td className="p-3 text-right font-bold whitespace-nowrap">
                                {isPayment ? (
                                  <span className="text-rose-700 font-mono font-black">
                                    - Rp {paymentVal.toLocaleString('id-ID')}
                                  </span>
                                ) : (
                                  <span className="text-slate-300 font-mono">-</span>
                                )}
                              </td>

                              {/* 4. Penerimaan (Kredit) */}
                              <td className="p-3 text-right font-bold whitespace-nowrap">
                                {isReceipt ? (
                                  <span className="text-emerald-700 font-mono font-black">
                                    + Rp {receiptVal.toLocaleString('id-ID')}
                                  </span>
                                ) : (
                                  <span className="text-slate-300 font-mono">-</span>
                                )}
                              </td>

                              {/* 5. Status Escrow Admin */}
                              <td className="p-3 text-center whitespace-nowrap">
                                {tx.status === 'in_escrow' ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                    <Lock className="w-3 h-3 text-amber-700" />
                                    Tertahan di Admin
                                  </span>
                                ) : tx.status === 'pending_admin' ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
                                    <Clock className="w-3 h-3 text-blue-700" />
                                    Antrean Transfer Admin
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    Diteruskan Sukses
                                  </span>
                                )}
                              </td>

                              {/* 6. Saldo Berjalan */}
                              <td className="p-3 text-right font-mono font-bold text-slate-800 whitespace-nowrap">
                                Rp {(tx.balanceAfter !== undefined ? tx.balanceAfter : wallet.availableBalance).toLocaleString('id-ID')}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer Totals */}
                <div className="bg-slate-100/90 px-4 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700">
                  <div className="text-[11px] text-slate-500">
                    Menampilkan <strong>{filteredTransactions.length}</strong> mutasi transaksi
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold mr-1">Total Pembayaran:</span>
                      <strong className="text-rose-700 font-mono">Rp {totalDebit.toLocaleString('id-ID')}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase font-bold mr-1">Total Penerimaan:</span>
                      <strong className="text-emerald-700 font-mono">Rp {totalCredit.toLocaleString('id-ID')}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REKENING SAYA & REKENING ADMIN */}
          {activeTab === 'accounts' && (
            <div className="space-y-4">
              {bankSavedToast && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Data rekening penerima Anda berhasil diperbarui! Admin akan mentransfer honor ke rekening ini.</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Rekening Penampung Escrow Admin (Pusat Penampung Dana) */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
                      <Building className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">
                        Rekening Escrow Admin Pusat
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Pusat penampungan resmi seluruh dana escrow warga
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                        Nama Bank / Metode
                      </span>
                      <div className="font-bold text-slate-900 text-sm mt-0.5">
                        {adminBank.bankName}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                        Nomor Rekening / Virtual Account
                      </span>
                      <div className="font-mono font-black text-slate-950 text-base mt-0.5 select-all">
                        {adminBank.accountNumber}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                        Atas Nama Pemilik Rekening
                      </span>
                      <div className="font-bold text-slate-800 mt-0.5">
                        {adminBank.accountHolder}
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-600 space-y-1.5 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div className="font-bold text-slate-800 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Prinsip Perlindungan Escrow Admin:
                    </div>
                    <p>• Uang pembayaran requester masuk dan ditahan aman di rekening admin di atas.</p>
                    <p>• Mitra terlindungi 100% karena uang telah tersimpan di rekening admin sebelum bekerja.</p>
                    <p>• Setelah pekerjaan selesai diverifikasi pemohon, <strong>Admin yang akan melanjutkan pembayaran langsung ke rekening mitra</strong>.</p>
                  </div>
                </div>

                {/* 2. Rekening Bank Milik Pengguna (Tujuan Penerimaan Honor) */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0 border border-teal-200">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">
                          Rekening Bank Pribadi Anda
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Tujuan transfer honor dari Admin setelah tugas selesai
                        </p>
                      </div>
                    </div>
                    {!isEditingUserBank && (
                      <button
                        onClick={() => setIsEditingUserBank(true)}
                        className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Ubah</span>
                      </button>
                    )}
                  </div>

                  {isEditingUserBank ? (
                    <form onSubmit={handleSaveUserBank} className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Nama Bank / Dompet Digital
                        </label>
                        <select
                          value={bankForm.bankName}
                          onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                        >
                          <option value="BCA (Bank Central Asia)">BCA (Bank Central Asia)</option>
                          <option value="Bank Mandiri">Bank Mandiri</option>
                          <option value="BRI (Bank Rakyat Indonesia)">BRI (Bank Rakyat Indonesia)</option>
                          <option value="BNI (Bank Negara Indonesia)">BNI (Bank Negara Indonesia)</option>
                          <option value="Bank Syariah Indonesia (BSI)">Bank Syariah Indonesia (BSI)</option>
                          <option value="Bank CIMB Niaga">Bank CIMB Niaga</option>
                          <option value="GoPay">GoPay (E-Wallet)</option>
                          <option value="OVO">OVO (E-Wallet)</option>
                          <option value="DANA">DANA (E-Wallet)</option>
                          <option value="ShopeePay">ShopeePay (E-Wallet)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Nomor Rekening / No. HP E-Wallet
                        </label>
                        <input
                          type="text"
                          required
                          value={bankForm.accountNumber}
                          onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                          placeholder="Contoh: 5271-8890-21"
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Nama Pemilik Rekening Sesuai Buku / e-KTP
                        </label>
                        <input
                          type="text"
                          required
                          value={bankForm.accountHolder}
                          onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
                          placeholder="Contoh: Rian Pratama"
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingUserBank(false)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          Batal
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs cursor-pointer"
                        >
                          Simpan Rekening
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-3">
                      <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider block">
                            Bank Terdaftar
                          </span>
                          <div className="font-bold text-slate-900 text-sm mt-0.5">
                            {wallet.bankAccount?.bankName || bankForm.bankName}
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider block">
                            Nomor Rekening
                          </span>
                          <div className="font-mono font-black text-slate-950 text-base mt-0.5">
                            {wallet.bankAccount?.accountNumber || bankForm.accountNumber}
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider block">
                            Atas Nama (A/N)
                          </span>
                          <div className="font-bold text-slate-800 mt-0.5">
                            {wallet.bankAccount?.accountHolder || bankForm.accountHolder}
                          </div>
                        </div>
                      </div>

                      <div className="text-[11px] text-teal-900 bg-teal-50 p-3 rounded-xl border border-teal-200/80 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                        <span>
                          Rekening ini otomatis tersinkronisasi ke Dashboard Admin. Begitu pekerjaan yang Anda bantu selesai diverifikasi pemohon, Admin akan mentransfer honor Anda ke rekening ini.
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SETOR / TOP-UP KE REKENING ADMIN */}
          {activeTab === 'topup' && (
            <div className="max-w-xl mx-auto space-y-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0 border border-blue-200">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      Setor Dana / Top-Up ke Rekening Admin
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Saldo akun digunakan untuk mendanai escrow saat memposting bantuan
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                  <div className="text-[11px] text-slate-600">
                    Transfer langsung ke Rekening Resmi Admin Escrow:
                  </div>
                  <div className="font-mono font-black text-sm text-slate-900 bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between">
                    <span>{adminBank.bankName} - {adminBank.accountNumber}</span>
                    <span className="text-[10px] text-emerald-700 font-sans font-bold">a.n. {adminBank.accountHolder}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Pilih Nominal Top-Up Saldo:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[50000, 100000, 200000].map((nominal) => (
                      <button
                        key={nominal}
                        type="button"
                        onClick={() => setTopUpAmount(nominal)}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          topUpAmount === nominal
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        Rp {(nominal / 1000)}k
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  id="execute-topup-btn"
                  onClick={handleExecuteTopUp}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <ArrowDownLeft className="w-4 h-4" />
                  Konfirmasi Top-Up Rp {topUpAmount.toLocaleString('id-ID')} (Simulasi Cepat)
                </button>

                {showTopUpSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-2 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Saldo sebesar Rp {topUpAmount.toLocaleString('id-ID')} berhasil ditambahkan ke rekening Anda!</span>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal Bottom Footer */}
        <div className="px-5 sm:px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Terproteksi Rekening Escrow Terpusat Admin Koordinator Wilayah</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 font-bold text-slate-700 hover:text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>

      {/* PRINT / PASSBOOK STATEMENT MODAL */}
      {showPrintModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b-2 border-slate-900">
              <div>
                <h3 className="font-black text-slate-900 text-base uppercase tracking-wider">
                  Bantutetangga - Lembar Rekapitulasi Rekening
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Laporan Resmi Mutasi Pembayaran &amp; Penerimaan Escrow Terpusat Admin
                </p>
              </div>
              <button
                onClick={() => setShowPrintModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Nama Pengguna</div>
                <div className="font-bold text-slate-900">Rian Pratama</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Rekening: {bankForm.bankName} - {bankForm.accountNumber}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase font-bold text-slate-400">Rekening Penampung Admin</div>
                <div className="font-bold text-slate-900">{adminBank.bankName} - {adminBank.accountNumber}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">a.n. {adminBank.accountHolder}</div>
              </div>
            </div>

            {/* Table Statement */}
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 font-bold border-b border-slate-200 text-[10px] uppercase">
                  <tr>
                    <th className="p-2.5">Tanggal</th>
                    <th className="p-2.5">Item Transaksi</th>
                    <th className="p-2.5 text-right">Pembayaran</th>
                    <th className="p-2.5 text-right">Penerimaan</th>
                    <th className="p-2.5 text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {wallet.transactions.map((t) => (
                    <tr key={t.id}>
                      <td className="p-2.5 text-slate-500 whitespace-nowrap">{t.date}</td>
                      <td className="p-2.5 font-medium text-slate-900">{t.taskTitle}</td>
                      <td className="p-2.5 text-right font-mono text-rose-700">
                        {t.paymentAmount ? `- Rp ${t.paymentAmount.toLocaleString('id-ID')}` : '-'}
                      </td>
                      <td className="p-2.5 text-right font-mono text-emerald-700">
                        {t.receiptAmount ? `+ Rp ${t.receiptAmount.toLocaleString('id-ID')}` : '-'}
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-slate-800">
                        Rp {(t.balanceAfter || wallet.availableBalance).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Verification Stamp Box */}
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-emerald-950">Status Verifikasi Sistem:</div>
                <div className="text-[11px] text-emerald-800">Terotentikasi di Rekening Escrow Terpusat Admin Koordinator</div>
              </div>
              <div className="px-3 py-1 rounded-lg bg-emerald-700 text-white font-mono font-bold text-[10px]">
                VALID &amp; TERVERIFIKASI
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowPrintModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Tutup
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Lembar Rekapitulasi</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
