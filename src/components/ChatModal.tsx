import { FC, useState, useEffect, FormEvent } from 'react';
import { 
  X, 
  Send, 
  ShieldCheck, 
  AlertTriangle, 
  MapPin, 
  Coffee, 
  Wrench, 
  CheckCheck,
  Lock,
  ShieldAlert
} from 'lucide-react';
import { ChatMessage, DisputeReport } from '../types';
import { sendChatMessageToCloud, subscribeToTaskMessages } from '../services/firestoreSync';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskId: string;
  counterpartName: string;
  currentUserId: string;
  currentUserName: string;
  isCompanionship?: boolean;
  isChatFrozen?: boolean;
  onOpenReportDispute?: () => void;
  activeDispute?: DisputeReport | null;
}

export const ChatModal: FC<ChatModalProps> = ({
  isOpen,
  onClose,
  taskId,
  counterpartName,
  currentUserId,
  currentUserName,
  isCompanionship = false,
  isChatFrozen = false,
  onOpenReportDispute,
  activeDispute,
}) => {
  if (!isOpen) return null;

  const [inputMessage, setInputMessage] = useState('');
  const [filterWarning, setFilterWarning] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      taskId,
      senderId: 'system',
      senderName: 'Sistem BantuSekitar',
      text: '🛡️ Percakapan ini dilindungi protokol keamanan komunitas BantuSekitar. Rekening Bersama Escrow menjaga pembayaran Anda tetap aman.',
      timestamp: '14:00',
      isSafetyWarning: true,
    },
    {
      id: 'msg-2',
      taskId,
      senderId: 'counterpart',
      senderName: counterpartName,
      text: 'Halo! Salam kenal, saya mitra di radius sekitar Anda yang mengajukan bantuan. Ada yang perlu saya persiapkan sebelum ke lokasi?',
      timestamp: '14:02',
    },
  ]);

  // Real-time synchronization with Cloud Firestore
  useEffect(() => {
    if (!taskId) return;
    const unsubscribe = subscribeToTaskMessages(taskId, (cloudMsgs) => {
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const newOnes = cloudMsgs.filter((m) => !existingIds.has(m.id));
        if (newOnes.length === 0) return prev;
        return [...prev, ...newOnes];
      });
    });
    return () => unsubscribe();
  }, [taskId]);

  // Sensitivity keyword filter check (Prompt: "pantau sistem pesan (chat filtering), dan fokus pada tempat bertemu publik")
  const checkMessageSafety = (text: string) => {
    const lower = text.toLowerCase();
    const sensitiveKeywords = [
      { words: ['transfer langsung', 'rek mandiri', 'rek bca', 'no rekening', 'tf manual'], warning: 'Peringatan: Hindari transaksi di luar sistem escrow BantuTetangga agar dana Anda terlindungi asuransi.' },
      { words: ['kamar', 'ruang privat', 'hotel', 'kost sepi', 'apartemen pribadi'], warning: 'Peringatan Komunitas: Sesi pendampingan / teman ngobrol WAJIB diadakan di area publik ramai (kafe/taman).' },
      { words: ['08', 'wa saya', 'whatsapp'], warning: 'Tips Keamanan: Gunakan fitur chat in-app BantuTetangga agar riwayat kesepakatan tercatat secara resmi.' },
    ];

    for (const item of sensitiveKeywords) {
      if (item.words.some((w) => lower.includes(w))) {
        return item.warning;
      }
    }
    return null;
  };

  const handleSendMessage = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim()) return;

    const detectedWarning = checkMessageSafety(inputMessage);

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      taskId,
      senderId: currentUserId,
      senderName: currentUserName,
      text: inputMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputMessage('');

    // Push real-time to cloud database
    sendChatMessageToCloud(taskId, newMsg).catch((err) => {
      console.warn('Notice syncing message to cloud:', err);
    });

    if (detectedWarning) {
      setFilterWarning(detectedWarning);
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-${Date.now()}`,
            taskId,
            senderId: 'system',
            senderName: 'Penyaring Pesan Otomatis',
            text: `⚠️ ${detectedWarning}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isSafetyWarning: true,
          },
        ]);
      }, 400);
    } else {
      setFilterWarning(null);
      // Simulated polite reply from counterpart after 1.2 seconds
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            taskId,
            senderId: 'counterpart',
            senderName: counterpartName,
            text: 'Baik, siap dipahami! Saya segera meluncur sesuai kesepakatan.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }, 1200);
    }
  };

  const handleQuickChip = (text: string) => {
    setInputMessage(text);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full h-[580px] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Chat Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
              {counterpartName.charAt(0)}
            </div>
            <div>
              <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                {counterpartName}
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" title="Online"></span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-600" />
                <span>Radius Tetangga (~400m)</span>
                <span>•</span>
                <span className="text-emerald-700 font-medium">e-KTP Terverifikasi</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onOpenReportDispute && !isChatFrozen && (
              <button
                type="button"
                onClick={onOpenReportDispute}
                className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                title="Laporkan percakapan atau buka mediasi sengketa"
              >
                <ShieldAlert className="w-3 h-3 text-rose-600" />
                <span className="hidden sm:inline">Laporkan</span>
              </button>
            )}

            {isChatFrozen && (
              <span className="px-2 py-1 rounded-lg bg-red-100 text-red-900 border border-red-300 text-[10px] font-black flex items-center gap-1">
                <Lock className="w-3 h-3 text-red-700" />
                <span>DIKUNCI (SENGKETA)</span>
              </span>
            )}

            <button
              id="close-chat-modal"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Frozen Alert Banner when under Dispute */}
        {isChatFrozen ? (
          <div className="bg-red-950 px-4 py-2.5 border-b border-red-700 flex items-center justify-between text-xs text-red-100">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="text-[11px] leading-tight text-white">
                <strong>DATA TERKUNCI (ANTI-HAPUS):</strong> Chat dibekukan untuk mediasi sengketa 48 jam. Seluruh pesan diarsipkan sebagai bukti sah Admin.
              </span>
            </div>
            <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
          </div>
        ) : (
          /* Safety Protocol Banner */
          <div className="bg-amber-50 px-4 py-2 border-b border-amber-200/80 flex items-center justify-between text-xs text-amber-950">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="text-[11px] leading-tight">
                <strong>Etika Chat:</strong> Transaksi dilindungi Escrow. {isCompanionship ? 'Wajib bertemu di tempat publik.' : 'Jaga sopan santun antar tetangga.'}
              </span>
            </div>
            <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          </div>
        )}

        {/* Message Feed */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
          {messages.map((msg) => {
            if (msg.isSafetyWarning) {
              return (
                <div
                  key={msg.id}
                  className="p-2.5 rounded-xl bg-amber-100/70 border border-amber-300 text-[11px] text-amber-950 flex items-start gap-2 shadow-2xs"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div className="flex-1">{msg.text}</div>
                </div>
              );
            }

            const isMe = msg.senderId === currentUserId;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs ${
                    isMe
                      ? 'bg-emerald-600 text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  <div
                    className={`text-[9px] mt-1 flex items-center justify-end gap-1 ${
                      isMe ? 'text-emerald-100' : 'text-slate-400'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {isMe && <CheckCheck className="w-3 h-3 text-emerald-200" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Suggestion Chips (Hidden if frozen) */}
        {!isChatFrozen && (
          <div className="p-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[11px] text-slate-600 whitespace-nowrap">
            <span className="text-[10px] uppercase font-bold text-slate-400 pl-1">Cepat:</span>
            <button
              type="button"
              onClick={() => handleQuickChip('Halo, saya siap meluncur sekarang.')}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Siap meluncur sekarang 🛵
            </button>
            <button
              type="button"
              onClick={() => handleQuickChip('Sudah sampai di titik temu ya.')}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Sudah di titik temu 📍
            </button>
            <button
              type="button"
              onClick={() => handleQuickChip('Pekerjaan sudah selesai, mohon dicek.')}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Selesai dicek 👍
            </button>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
          {isChatFrozen ? (
            <div className="flex-1 p-2.5 bg-slate-100 border border-slate-300 rounded-xl text-xs text-slate-500 font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Chat dikunci selama mediasi sengketa berjalan (tidak bisa mengirim/menghapus pesan).</span>
            </div>
          ) : (
            <>
              <input
                type="text"
                id="chat-input-field"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Tulis pesan ke tetangga Anda..."
                className="flex-1 px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
              />
              <button
                type="submit"
                id="send-chat-btn"
                disabled={!inputMessage.trim()}
                className="p-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl shadow-xs transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </>
          )}
        </form>

      </div>
    </div>
  );
};
