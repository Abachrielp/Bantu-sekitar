import { useState, useEffect, useCallback, useMemo } from 'react';
import { TaskItem, UserProfile, UserWallet, TaskAIRecommendation } from '../types';

interface UseAIRecommendationsReturn {
  recommendationsMap: Record<string, TaskAIRecommendation>;
  recommendedTasks: Array<{ task: TaskItem; rec: TaskAIRecommendation }>;
  overallSummary: string;
  isLoading: boolean;
  isRefreshing: boolean;
  source: string;
  refreshRecommendations: () => void;
}

export function useAIRecommendations(
  currentUser: UserProfile,
  tasks: TaskItem[],
  wallet?: UserWallet
): UseAIRecommendationsReturn {
  const [recommendations, setRecommendations] = useState<TaskAIRecommendation[]>([]);
  const [overallSummary, setOverallSummary] = useState<string>('');
  const [source, setSource] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Derive past successful task categories from user wallet transactions and completed tasks
  const pastCategories = useMemo(() => {
    const cats = new Set<string>();
    
    // Always include categories where user has established skills
    (currentUser?.skills || []).forEach((skill) => {
      const s = (skill || '').toLowerCase();
      if (s.includes('wifi') || s.includes('it') || s.includes('gadget') || s.includes('komputer')) {
        cats.add('gadget_help');
      }
      if (s.includes('ngopi') || s.includes('ngobrol') || s.includes('teman') || s.includes('diskusi')) {
        cats.add('companionship');
      }
      if (s.includes('paku') || s.includes('genting') || s.includes('rumah') || s.includes('angkat') || s.includes('galon')) {
        cats.add('home_repair');
        cats.add('heavy_lifting');
      }
    });

    // Extract from wallet completed transactions
    if (wallet?.transactions) {
      wallet.transactions.forEach((tx) => {
        const title = (tx.taskTitle || '').toLowerCase();
        if (title.includes('ngopi') || title.includes('ngobrol') || title.includes('buku')) {
          cats.add('companionship');
        }
        if (title.includes('paku') || title.includes('pigura') || title.includes('cat') || title.includes('genting')) {
          cats.add('home_repair');
        }
      });
    }

    return Array.from(cats);
  }, [currentUser?.skills, wallet?.transactions]);

  // Fetch or evaluate recommendations
  const fetchRecommendations = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const openTasks = (tasks || []).filter((t) => t && t.status === 'open');

      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userProfile: {
            id: currentUser?.id,
            name: currentUser?.name,
            skills: currentUser?.skills || [],
            bio: currentUser?.bio,
            role: currentUser?.role,
            rating: currentUser?.rating,
          },
          pastCategories,
          tasks: openTasks,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.recommendations && Array.isArray(data.recommendations)) {
        setRecommendations(data.recommendations);
        setOverallSummary(data.overallSummary || '');
        setSource(data.source || 'gemini');
      }
    } catch (err) {
      console.warn('AI recommendation fetch error, generating client-side heuristic:', err);
      // Client-side fallback to ensure seamless experience
      const userSkills = (currentUser?.skills || []).map((s) => (s || '').toLowerCase());
      const clientScored: TaskAIRecommendation[] = (tasks || [])
        .filter((t) => t && t.status === 'open')
        .map((task) => {
          let score = 65;
          let reason = 'Tugas dekat yang cocok untuk diselesaikan bersama warga.';
          let matched = 'Lokasi Terdekat';
          let tag = 'Tetangga Dekat';

          const title = (task.title || '').toLowerCase();
          const desc = (task.description || '').toLowerCase();
          const cat = (task.category || '').toLowerCase();

          const skillMatch = userSkills.find((sk) => {
            const words = sk.split(' ').filter((w) => w.length > 2);
            return words.some((w) => title.includes(w) || desc.includes(w));
          });

          if (skillMatch) {
            score = 96;
            reason = `Sangat cocok dengan keahlian Anda "${skillMatch}" dan siap langsung Anda bantu.`;
            matched = skillMatch;
            tag = 'Keahlian Pas';
          } else if (pastCategories.includes(cat)) {
            score = 86;
            reason = `Sesuai dengan kategori sukses sebelumnya "${task.categoryLabel || task.category}".`;
            matched = task.categoryLabel || task.category;
            tag = 'Kategori Favorit';
          } else if (task.distanceKm <= 1.2) {
            score = 78;
            reason = `Hanya ${task.distanceKm} km dari titik radius Anda, hemat waktu perjalanan.`;
            matched = 'Radius Dekat';
            tag = 'Lokasi Dekat';
          }

          return {
            taskId: task.id,
            matchScore: score,
            matchReason: reason,
            matchedSkillOrCategory: matched,
            priorityTag: tag,
          };
        })
        .sort((a, b) => b.matchScore - a.matchScore);

      setRecommendations(clientScored);
      setOverallSummary(
        `Diprioritaskan berdasarkan keahlian ${(currentUser?.skills || []).slice(0, 2).join(' & ')} dan riwayat kategori sukses.`
      );
      setSource('client-heuristic');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [currentUser, pastCategories, tasks]);

  useEffect(() => {
    fetchRecommendations();
  }, [currentUser?.id, currentUser?.skills?.length, tasks?.length]);

  // Index map for quick lookup: taskId -> TaskAIRecommendation
  const recommendationsMap = useMemo(() => {
    const map: Record<string, TaskAIRecommendation> = {};
    (recommendations || []).forEach((rec) => {
      map[rec.taskId] = rec;
    });
    return map;
  }, [recommendations]);

  // Ordered list of recommended tasks (score >= 75)
  const recommendedTasks = useMemo(() => {
    return (recommendations || [])
      .filter((rec) => rec.matchScore >= 75)
      .map((rec) => {
        const task = (tasks || []).find((t) => t.id === rec.taskId);
        return task ? { task, rec } : null;
      })
      .filter((item): item is { task: TaskItem; rec: TaskAIRecommendation } => item !== null && item.task.status === 'open');
  }, [recommendations, tasks]);

  return {
    recommendationsMap,
    recommendedTasks,
    overallSummary,
    isLoading,
    isRefreshing,
    source,
    refreshRecommendations: () => fetchRecommendations(true),
  };
}
