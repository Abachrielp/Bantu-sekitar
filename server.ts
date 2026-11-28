import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initialization of Gemini client
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Interface for recommendation scoring
interface TaskRecommendation {
  taskId: string;
  matchScore: number;
  matchReason: string;
  matchedSkillOrCategory: string;
  priorityTag: string;
}

// Fallback heuristic scoring function when AI key is missing or on error
function computeFallbackRecommendations(
  userProfile: any,
  pastCategories: string[],
  tasks: any[]
): { overallSummary: string; recommendations: TaskRecommendation[] } {
  const userSkills: string[] = (userProfile?.skills || []).map((s: string) => s.toLowerCase());
  const pastCats: string[] = (pastCategories || []).map((c: string) => c.toLowerCase());

  const scored = tasks.map((task) => {
    let score = 50;
    let reason = 'Tugas lingkungan dekat yang siap dibantu.';
    let matched = 'Lokasi Dekat';
    let tag = 'Tugas Terdekat';

    const titleLower = (task.title || '').toLowerCase();
    const descLower = (task.description || '').toLowerCase();
    const catLower = (task.category || '').toLowerCase();

    // Check skill matches
    const matchedSkill = userSkills.find((skill) => {
      const words = skill.split(' ').filter((w) => w.length > 2);
      return words.some((w) => titleLower.includes(w) || descLower.includes(w));
    });

    // Check past category matches
    const isPastCatMatch = pastCats.includes(catLower);

    if (matchedSkill) {
      score = 92 + Math.floor(Math.random() * 7); // 92-98
      reason = `Sangat cocok dengan keahlian Anda "${matchedSkill}" dan kebutuhan warga sekitar.`;
      matched = matchedSkill;
      tag = 'Keahlian Pas';
    } else if (isPastCatMatch) {
      score = 82 + Math.floor(Math.random() * 8); // 82-89
      reason = `Sesuai dengan riwayat sukses kategori "${task.categoryLabel || task.category}" yang pernah Anda selesaikan.`;
      matched = task.categoryLabel || task.category;
      tag = 'Kategori Favorit';
    } else if (task.distanceKm <= 1.0) {
      score = 75 + Math.floor(Math.random() * 6);
      reason = `Hanya ${task.distanceKm} km dari lokasi Anda, mudah dijangkau jalan kaki atau motor.`;
      matched = 'Radius Sangat Dekat';
      tag = 'Tetangga Dekat';
    }

    // Proximity boost
    if (task.distanceKm < 0.8) {
      score = Math.min(99, score + 3);
    }

    return {
      taskId: task.id,
      matchScore: score,
      matchReason: reason,
      matchedSkillOrCategory: matched,
      priorityTag: tag,
    };
  });

  // Sort descending by matchScore
  scored.sort((a, b) => b.matchScore - a.matchScore);

  return {
    overallSummary: `Rekomendasi diprioritaskan otomatis berdasarkan keahlian ${userProfile?.skills?.slice(0, 2).join(' & ') || 'Anda'} serta riwayat kategori sukses sebelumnya.`,
    recommendations: scored,
  };
}

// 1. Health check route
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 2. AI Task Recommendation Endpoint
app.post('/api/recommendations', async (req, res) => {
  try {
    const { userProfile, pastCategories = [], tasks = [] } = req.body;

    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.json({
        overallSummary: 'Belum ada tugas yang tersedia untuk dianalisis.',
        recommendations: [],
      });
    }

    const ai = getGenAI();

    // If Gemini client is not initialized (e.g. no GEMINI_API_KEY in dev sandbox), use heuristic fallback
    if (!ai) {
      const fallback = computeFallbackRecommendations(userProfile, pastCategories, tasks);
      return res.json({
        source: 'heuristic',
        ...fallback,
      });
    }

    // Format tasks concise info for Gemini prompt
    const tasksSummary = tasks.map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      categoryLabel: t.categoryLabel,
      description: t.description?.slice(0, 140),
      budget: t.budget,
      distanceKm: t.distanceKm,
      isExpertRequired: t.isExpertRequired,
      isPublicPlaceRequired: t.isPublicPlaceRequired,
    }));

    const userSummary = {
      name: userProfile?.name || 'Pengguna',
      skills: userProfile?.skills || [],
      bio: userProfile?.bio || '',
      role: userProfile?.role || 'neighbor',
      rating: userProfile?.rating || 5.0,
      pastSuccessfulCategories: pastCategories,
    };

    const prompt = `Anda adalah Mesin Rekomendasi Pintar BantuTetangga (Hyper-Local Micro-Task & Companionship Platform di Indonesia).
Tugas Anda: Analisis keahlian dan riwayat pengguna berikut, lalu urutkan dan berikan rekomendasi tugas yang paling relevan untuk diambil/dikerjakan.

PROFIL PENGGUNA:
- Nama: ${userSummary.name}
- Keahlian Utama: ${JSON.stringify(userSummary.skills)}
- Bio: "${userSummary.bio}"
- Kategori Tugas Sukses Sebelumnya: ${JSON.stringify(userSummary.pastSuccessfulCategories)}
- Rating: ${userSummary.rating} / 5.0

DAFTAR TUGAS DI SEKITAR:
${JSON.stringify(tasksSummary, null, 2)}

INSTRUKSI:
1. Cocokkan keahlian spesifik pengguna (misal IT/WiFi router, teman ngopi/diskusi, perbaikan rumah ringan, angkat barang) dan kategori riwayat sukses dengan judul & deskripsi tugas.
2. Berikan skor kecocokan (matchScore) 60 - 99 untuk setiap tugas. Tugas dengan kecocokan keahlian tinggi harus mendapat skor > 88.
3. Berikan matchReason singkat, ramah, dan spesifik (1-2 kalimat dalam Bahasa Indonesia) yang menjelaskan mengapa tugas ini cocok dengan keahlian atau riwayat mereka.
4. Tentukan priorityTag yang menarik (contoh: "Keahlian Pas", "Kategori Favorit", "Dekat & Relevan", "Paling Diminati").
5. Buat overallSummary (1-2 kalimat) yang merangkum dasar pertimbangan rekomendasi untuk profil ini.`;

    let responseText = '';
    let usedModel = 'gemini-3.8-flash';

    const requestConfig = {
      systemInstruction:
        'Anda adalah asisten AI BantuTetangga untuk memprioritaskan tugas mikro dan gotong royong lokal berdasarkan keahlian dan riwayat pengguna.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallSummary: {
            type: Type.STRING,
            description: 'Ringkasan singkat pertimbangan rekomendasi AI dalam Bahasa Indonesia.',
          },
          recommendations: {
            type: Type.ARRAY,
            description: 'Daftar tugas terurut dari yang paling direkomendasikan.',
            items: {
              type: Type.OBJECT,
              properties: {
                taskId: {
                  type: Type.STRING,
                  description: 'ID tugas yang cocok persis dengan daftar tugas.',
                },
                matchScore: {
                  type: Type.INTEGER,
                  description: 'Skor kecocokan persen 60-99.',
                },
                matchReason: {
                  type: Type.STRING,
                  description: 'Alasan mengapa tugas ini direkomendasikan dalam Bahasa Indonesia.',
                },
                matchedSkillOrCategory: {
                  type: Type.STRING,
                  description: 'Keahlian atau kategori yang menjadi alasan utama pencocokan.',
                },
                priorityTag: {
                  type: Type.STRING,
                  description: 'Label lencana prioritas seperti Keahlian Pas, Kategori Favorit, dll.',
                },
              },
              required: ['taskId', 'matchScore', 'matchReason', 'matchedSkillOrCategory', 'priorityTag'],
            },
          },
        },
        required: ['overallSummary', 'recommendations'],
      },
    };

    // Try models in cascade: gemini-3.8-flash, then gemini-2.5-flash, then gemini-3.1-flash-lite
    const candidateModels = ['gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-3.1-flash-lite'];

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: requestConfig,
        });
        if (response && response.text) {
          responseText = response.text;
          usedModel = modelName;
          break;
        }
      } catch (err: any) {
        // Continue quietly to next candidate model if high demand or unavailable
        continue;
      }
    }

    if (responseText) {
      try {
        const parsed = JSON.parse(responseText);
        if (parsed.recommendations && Array.isArray(parsed.recommendations)) {
          parsed.recommendations.sort((a: any, b: any) => (b.matchScore || 0) - (a.matchScore || 0));
          return res.json({
            source: usedModel,
            overallSummary: parsed.overallSummary || 'Rekomendasi disesuaikan oleh Gemini AI berdasarkan keahlian Anda.',
            recommendations: parsed.recommendations,
          });
        }
      } catch {
        // If JSON parsing fails, fall through to fallback
      }
    }

    // Seamless fallback using smart algorithmic heuristic
    const fallback = computeFallbackRecommendations(userProfile, pastCategories, tasks);
    return res.json({ source: 'smart-heuristic', ...fallback });
  } catch (error: any) {
    const { userProfile, pastCategories = [], tasks = [] } = req.body || {};
    const fallback = computeFallbackRecommendations(userProfile, pastCategories, tasks);
    return res.json({
      source: 'smart-heuristic',
      ...fallback,
      notice: 'Rekomendasi dihitung menggunakan mesin pencocokan keahlian pintar.',
    });
  }
});

// Setup Vite or Static File Serving
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BantuTetangga server running on http://0.0.0.0:${PORT}`);
  });
}

start();
