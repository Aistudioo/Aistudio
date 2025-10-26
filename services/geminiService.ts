import { GoogleGenAI, Type } from "@google/genai";
import type { CampaignFormState, CampaignPlan, WeeklyMaterial, CalendarDay, VisualAnalysisResult, AdPackage, BudgetStrategy, FunnelStrategy, ABTestPlan, ABTestVariable, ROASForecast, OptimizedBudgetPlan, OptimizationGoal, PerformanceData, VideoStoryboard, PerformanceReport, InteractiveIdeasResponse } from '../types';

// Helper to get the Gemini AI client instance
const getGoogleAI = (apiKey?: string) => {
  const keyToUse = apiKey || process.env.API_KEY;
  if (!keyToUse) {
    throw new Error("Kunci API belum diatur. Harap masukkan di kolom input atau atur variabel lingkungan API_KEY.");
  }
  return new GoogleGenAI({ apiKey: keyToUse });
};

const buildPrompt = (formData: CampaignFormState): string => {
  // Ekstrak angka dari string periode (misal: "14 Hari" -> 14)
  // Fallback ke 30 jika tidak ada angka yang ditemukan.
  const duration = parseInt(formData.period) || 30;

  return `
Anda adalah CampaignOS, asisten perencana kampanye konten ${duration} hari untuk brand "${formData.brand}".
Fokus pada platform: ${formData.platforms}.
Tujuan kampanye: ${formData.goal}.
Persona audiens: ${formData.persona}.
Produk/USP: ${formData.productUSP}.
Tone & style: ${formData.tone}.
Periode: ${formData.period}, dimulai pada tanggal ${formData.startDate}.
Kendala: ${formData.constraints}.

TUGAS ANDA (LANGKAH BERURUTAN):
1) Riset cepat:
   - 5 pain point utama audiens (dengan alasan).
   - 5 ide/tren relevan (jelaskan mengapa cocok dengan goal).
2) Bangun "Kalender ${duration} Hari":
   - PENTING: Sebelum menyusun, identifikasi hari besar nasional (misal: Hari Kemerdekaan), perayaan (misal: Hari Ibu), atau tanggal marketing penting (misal: Harbolnas 12.12) yang jatuh dalam rentang kampanye ${duration} hari yang dimulai pada ${formData.startDate}.
   - Untuk tiap hari, berikan: tanggal relatif (Day 1..Day ${duration}), judul ide konten, format (Reel/Carousel/Single/Story/Live), tujuan mikro (hook edukasi/engagement/click).
   - JIKA sebuah hari bertepatan dengan hari besar, integrasikan secara kreatif ke dalam ide konten. Beri tanda pada hari tersebut dengan menambahkan field opsional \`event_name\` (misal: "Hari Kemerdekaan") dan \`event_icon\` (misal: "🇮🇩") pada output JSON hari itu.
3) Materi lengkap untuk "7 Hari Pertama":
   - Setiap hari berikan:
     a) Hook (1 kalimat kuat)
     b) Caption (maks 120–180 kata) → 3 variasi A/B/C
     c) CTA (1 kalimat)
     d) Hashtag (10 butir, campur niche+mid+brand)
     e) Brief visual (angle kamera, mood, elemen grafis; jika video, tulis beat 3–5 langkah)
4) Guidelines brand:
   - Do & Don’t singkat (bullet) agar konsistensi konten terjaga.

FORMAT KELUARAN WAJIB JSON (VALID). Jangan tambahkan markdown backticks di sekitar JSON.
KUALITAS & GAYA:
- Bahasa Indonesia natural, rapi, non-plagiarisme.
- Hindari klaim yang tidak bisa diverifikasi.
- Gunakan angka, contoh konkret, dan bahasa yang memicu aksi.
- Jangan keluar dari format JSON.
`;
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    research: {
      type: Type.OBJECT,
      properties: {
        pain_points: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              point: { type: Type.STRING },
              why: { type: Type.STRING },
            },
             required: ['point', 'why']
          },
        },
        trends: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              idea: { type: Type.STRING },
              why: { type: Type.STRING },
            },
            required: ['idea', 'why']
          },
        },
      },
      required: ['pain_points', 'trends']
    },
    calendar_30d: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.INTEGER },
          title: { type: Type.STRING },
          format: { type: Type.STRING },
          micro_goal: { type: Type.STRING },
          event_name: { type: Type.STRING },
          event_icon: { type: Type.STRING },
        },
        required: ['day', 'title', 'format', 'micro_goal']
      },
    },
    week1_materials: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.INTEGER },
          hook: { type: Type.STRING },
          captions: {
            type: Type.OBJECT,
            properties: {
              A: { type: Type.STRING },
              B: { type: Type.STRING },
              C: { type: Type.STRING },
            },
            required: ['A', 'B', 'C']
          },
          cta: { type: Type.STRING },
          hashtags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          visual_brief: { type: Type.STRING },
        },
        required: ['day', 'hook', 'captions', 'cta', 'hashtags', 'visual_brief']
      },
    },
    brand_guidelines: {
      type: Type.OBJECT,
      properties: {
        do: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        dont: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ['do', 'dont']
    },
  },
  required: ['research', 'calendar_30d', 'week1_materials', 'brand_guidelines']
};


export const generateCampaignPlan = async (formData: CampaignFormState, apiKey?: string): Promise<CampaignPlan> => {
  const ai = getGoogleAI(apiKey);
  const prompt = buildPrompt(formData);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedData = JSON.parse(jsonText);
    
    return parsedData as CampaignPlan;

  } catch (error) {
    console.error("Error generating campaign plan:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate campaign plan: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating the campaign plan.");
  }
};

export const generateWeeklyMaterials = async (formData: CampaignFormState, calendar: CalendarDay[], weekNumber: number, apiKey?: string): Promise<WeeklyMaterial[]> => {
    const ai = getGoogleAI(apiKey);

    const startDay = (weekNumber - 1) * 7 + 1;
    const endDay = weekNumber * 7;
    const weekCalendar = calendar.filter(day => day.day >= startDay && day.day <= endDay);

    if (weekCalendar.length === 0) {
        throw new Error(`Tidak ada data kalender untuk minggu ke-${weekNumber}.`);
    }

    const prompt = `
Anda adalah CampaignOS, asisten perencana kampanye konten.
Konteks Kampanye Keseluruhan:
- Brand: "${formData.brand}"
- Tujuan: ${formData.goal}
- Persona: ${formData.persona}
- Tone: ${formData.tone}

TUGAS ANDA:
Buat materi konten lengkap untuk Minggu ke-${weekNumber} (Hari ${startDay}-${endDay}) berdasarkan ide-ide berikut:
\`\`\`json
${JSON.stringify(weekCalendar, null, 2)}
\`\`\`

Untuk SETIAP HARI dalam rentang tersebut, berikan:
a) Hook (1 kalimat kuat)
b) Caption (maks 120–180 kata) → 3 variasi A/B/C
c) CTA (1 kalimat)
d) Hashtag (10 butir, campur niche+mid+brand)
e) Brief visual (angle kamera, mood, elemen grafis; jika video, tulis beat 3–5 langkah)

FORMAT KELUARAN WAJIB JSON (VALID) berupa array objek, dimana setiap objek mewakili satu hari. Jangan tambahkan markdown backticks di sekitar JSON.
`;

    const weeklySchema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                day: { type: Type.INTEGER },
                hook: { type: Type.STRING },
                captions: {
                    type: Type.OBJECT,
                    properties: {
                        A: { type: Type.STRING },
                        B: { type: Type.STRING },
                        C: { type: Type.STRING },
                    },
                    required: ['A', 'B', 'C']
                },
                cta: { type: Type.STRING },
                hashtags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                },
                visual_brief: { type: Type.STRING },
            },
            required: ['day', 'hook', 'captions', 'cta', 'hashtags', 'visual_brief']
        },
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: weeklySchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as WeeklyMaterial[];
    } catch (error) {
        console.error(`Error generating materials for week ${weekNumber}:`, error);
        throw new Error(`Failed to generate materials: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};

export const regenerateWeekCalendar = async (
  formData: CampaignFormState,
  originalWeekData: CalendarDay[],
  weekNumber: number,
  customInstruction: string,
  apiKey?: string
): Promise<CalendarDay[]> => {
    const ai = getGoogleAI(apiKey);

    if (!customInstruction) {
        throw new Error("Instruksi revisi harus disediakan.");
    }
    const instructionPrompt = `Revisi rencana berdasarkan instruksi PENTING berikut: "${customInstruction}"`;
    
    const prompt = `
Anda adalah CampaignOS, seorang ahli strategi konten yang adaptif.
Tugas Anda adalah merevisi total rencana konten untuk Minggu ke-${weekNumber}.

KONTEKS KAMPANYE KESELURUHAN:
- Brand: "${formData.brand}"
- Tujuan: ${formData.goal}
- Persona: ${formData.persona}
- Tone: ${formData.tone}
- Tanggal Mulai Kampanye: ${formData.startDate}

RENCANA AWAL UNTUK MINGGU INI (SEBAGAI REFERENSI):
\`\`\`json
${JSON.stringify(originalWeekData, null, 2)}
\`\`\`

INSTRUKSI REVISI:
${instructionPrompt}

TUGAS ANDA:
Buat kembali seluruh rencana untuk 7 hari di Minggu ke-${weekNumber} (Hari ${(weekNumber - 1) * 7 + 1} hingga Hari ${weekNumber * 7}).
Pastikan setiap hari memiliki: 'day', 'title', 'format', dan 'micro_goal'.
Rencana baru harus secara kreatif dan strategis menggabungkan instruksi revisi yang diberikan.
PERIKSA kembali apakah ada hari besar/penting yang jatuh pada minggu ini berdasarkan tanggal mulai kampanye, dan integrasikan jika relevan.

FORMAT KELUARAN WAJIB JSON (VALID) berupa array objek untuk 7 hari. Jangan tambahkan markdown backticks.
`;

    const calendarWeekSchema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                day: { type: Type.INTEGER },
                title: { type: Type.STRING },
                format: { type: Type.STRING },
                micro_goal: { type: Type.STRING },
                event_name: { type: Type.STRING },
                event_icon: { type: Type.STRING },
            },
            required: ['day', 'title', 'format', 'micro_goal']
        },
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro", // Using Pro for better strategic revision
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: calendarWeekSchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as CalendarDay[];
    } catch (error) {
        console.error(`Error regenerating calendar for week ${weekNumber}:`, error);
        throw new Error(`Failed to regenerate calendar: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};

export const regenerateSingleDay = async (
    formData: CampaignFormState,
    originalDayData: CalendarDay,
    customInstruction: string,
    apiKey?: string
): Promise<CalendarDay> => {
    const ai = getGoogleAI(apiKey);
    
    const prompt = `
Anda adalah CampaignOS, seorang ahli strategi konten yang kreatif dan fokus.
Tugas Anda adalah merevisi rencana konten HANYA UNTUK SATU HARI SPESIFIK.

KONTEKS KAMPANYE KESELURUHAN:
- Brand: "${formData.brand}"
- Tujuan: ${formData.goal}
- Persona: ${formData.persona}
- Tone: ${formData.tone}

RENCANA AWAL UNTUK HARI INI (Hari ke-${originalDayData.day}):
\`\`\`json
${JSON.stringify(originalDayData, null, 2)}
\`\`\`

INSTRUKSI REVISI PENTING:
"${customInstruction}"

TUGAS ANDA:
Buat kembali rencana untuk HARI KE-${originalDayData.day} saja.
Rencana baru harus secara kreatif dan strategis menggabungkan instruksi revisi yang diberikan.
Pastikan output memiliki: 'day', 'title', 'format', dan 'micro_goal'. Angka 'day' harus tetap ${originalDayData.day}.
Jika hari ini adalah hari besar, pertahankan field 'event_name' dan 'event_icon' yang relevan.

FORMAT KELUARAN WAJIB JSON (VALID) berupa SATU OBJEK saja. Jangan tambahkan markdown backticks.
`;

    const singleDaySchema = {
        type: Type.OBJECT,
        properties: {
            day: { type: Type.INTEGER },
            title: { type: Type.STRING },
            format: { type: Type.STRING },
            micro_goal: { type: Type.STRING },
            event_name: { type: Type.STRING },
            event_icon: { type: Type.STRING },
        },
        required: ['day', 'title', 'format', 'micro_goal']
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: singleDaySchema,
            },
        });
        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);
        // Ensure the day number is correct as a safeguard
        parsedData.day = originalDayData.day;
        return parsedData as CalendarDay;
    } catch (error) {
        console.error(`Error regenerating calendar for day ${originalDayData.day}:`, error);
        throw new Error(`Failed to regenerate day: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};


export const findTrends = async (persona: string, brand: string, apiKey?: string): Promise<string> => {
  const ai = getGoogleAI(apiKey);

  const prompt = `Based on recent Google Search results, identify 3 current trends, news, or viral topics relevant for an audience of "${persona}" interested in "${brand}".
For each trend, suggest a concrete content idea and briefly explain why it's a good fit.
Format your response in clear, easy-to-read markdown. JANGAN sertakan URL atau link di dalam respons teks Anda.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    let output = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (groundingChunks && groundingChunks.length > 0) {
      const sources = groundingChunks
        .map(chunk => chunk.web)
        .filter(web => web?.uri && web?.title)
        .map(web => `- ${web.title}`);
      
      if (sources.length > 0) {
        output += `\n\n---\n\n**Sumber Referensi:**\n${[...new Set(sources)].join('\n')}`;
      }
    }
    
    return output;
  } catch (error) {
    console.error("Error finding trends:", error);
    throw new Error(`Failed to find trends: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const repurposeContent = async (title: string, originalFormat: string, targetFormat: string, apiKey?: string): Promise<string> => {
  const ai = getGoogleAI(apiKey);
  
  const prompt = `You are a creative social media expert.
Take this content idea:
- **Title:** "${title}"
- **Original Format:** ${originalFormat}

Your task is to repurpose it into a compelling "${targetFormat}".
Provide the complete repurposed content. For a script, write out the scenes and dialogue. For a thread, write each tweet. For a blog post, write the key points or a short draft.
Be creative and adapt the core idea to the new platform's style.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error repurposing content:", error);
    throw new Error(`Failed to repurpose content: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const analyzeImageForCampaign = async (imageBase64: string, mimeType: string, apiKey?: string): Promise<VisualAnalysisResult> => {
    const ai = getGoogleAI(apiKey);

    const prompt = `
Anda adalah Ahli Strategi Merek Visual. Analisis gambar yang diberikan untuk mengekstrak esensi strategis inti untuk kampanye media sosial.
Hanya berdasarkan isyarat visual dalam gambar (warna, objek, suasana hati, gaya, produk potensial), berikan saran dalam Bahasa Indonesia untuk hal-hal berikut:
1.  **Tone & Style**: Jelaskan nuansa dan estetika. (contoh: "Hangat, otentik, dan nyaman", "Minimalis, modern, dan bersih").
2.  **Persona Audiens**: Simpulkan kemungkinan target audiens. (contoh: "Profesional muda perkotaan usia 25-35 yang menghargai desain berkelanjutan").
3.  **Produk/USP**: Identifikasi produk atau proposisi penjualan unik utama. (contoh: "Tas kulit buatan tangan dengan desain abadi untuk penggunaan sehari-hari").

Untuk setiap saran, berikan alasan singkat berdasarkan gambar.
Kembalikan output dalam format JSON yang valid. Jangan tambahkan markdown backticks.
`;

    const imageAnalysisSchema = {
        type: Type.OBJECT,
        properties: {
            toneSuggestion: {
                type: Type.OBJECT,
                properties: {
                    suggestion: { type: Type.STRING },
                    reasoning: { type: Type.STRING }
                },
                required: ['suggestion', 'reasoning']
            },
            personaSuggestion: {
                type: Type.OBJECT,
                properties: {
                    suggestion: { type: Type.STRING },
                    reasoning: { type: Type.STRING }
                },
                required: ['suggestion', 'reasoning']
            },
            uspSuggestion: {
                type: Type.OBJECT,
                properties: {
                    suggestion: { type: Type.STRING },
                    reasoning: { type: Type.STRING }
                },
                required: ['suggestion', 'reasoning']
            }
        },
        required: ['toneSuggestion', 'personaSuggestion', 'uspSuggestion']
    };

    try {
        const imagePart = {
            inlineData: {
                mimeType: mimeType,
                data: imageBase64,
            },
        };
        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [textPart, imagePart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: imageAnalysisSchema,
            },
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as VisualAnalysisResult;

    } catch (error) {
        console.error("Error analyzing image:", error);
        throw new Error(`Failed to analyze image: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};

export const generateAdPackage = async (
  material: WeeklyMaterial,
  adGoal: string,
  brandContext: { brand: string; persona: string; tone: string; },
  apiKey?: string
): Promise<AdPackage> => {
  const ai = getGoogleAI(apiKey);

  const prompt = `
Anda adalah "Asisten Iklan AI" yang ahli dalam Meta Ads (Instagram & Facebook).
Tugas Anda adalah mengubah postingan organik menjadi paket iklan berbayar yang siap pakai.

KONTEKS BRAND:
- Brand: ${brandContext.brand}
- Persona Target Organik: ${brandContext.persona}
- Tone & Style: ${brandContext.tone}

KONTEN ORGANIK (SUMBER):
\`\`\`json
${JSON.stringify(material, null, 2)}
\`\`\`

PARAMETER IKLAN:
- Tujuan Iklan: ${adGoal}

TUGAS ANDA:
Buat "Paket Iklan" lengkap dalam format JSON. Berdasarkan konten organik dan tujuan iklan di atas, hasilkan:

1.  **Saran Targeting Audiens (targeting)**:
    - Berikan deskripsi singkat audiens target untuk iklan ini.
    - Sarankan 5-7 'interests' (minat) yang spesifik.
    - Sarankan 2-3 'behaviors' (perilaku) yang relevan (misal: 'Engaged Shoppers').

2.  **3 Variasi Ad Copy (ad_copies)** untuk A/B testing (Versi A, B, C):
    - Untuk setiap versi, tulis 'headline' (maks 40 karakter) yang menarik perhatian.
    - Tulis 'body_text' (maks 125 karakter) yang persuasif dan fokus pada tujuan iklan. Adaptasi dari caption organik, jangan hanya menyalin.

3.  **Brief Visual Iklan (visual_brief)**:
    - Berikan instruksi singkat dan jelas untuk materi visual iklan. Jika konten aslinya adalah gambar, sarankan cara meningkatkannya (misal: tambah teks overlay). Jika video, berikan saran editing agar lebih 'hooking' di 3 detik pertama.

4.  **Rekomendasi CTA (cta_recommendations)**:
    - Berikan 2-3 rekomendasi tombol Call-to-Action yang paling sesuai (misal: "Belanja Sekarang", "Pelajari Lebih Lanjut").

FORMAT KELUARAN WAJIB JSON (VALID). Jangan tambahkan markdown backticks.
`;

  const adPackageSchema = {
    type: Type.OBJECT,
    properties: {
      day: { type: Type.INTEGER },
      originalTitle: { type: Type.STRING },
      adGoal: { type: Type.STRING },
      targeting: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          interests: { type: Type.ARRAY, items: { type: Type.STRING } },
          behaviors: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['description', 'interests', 'behaviors']
      },
      ad_copies: {
        type: Type.OBJECT,
        properties: {
          A: {
            type: Type.OBJECT,
            properties: { headline: { type: Type.STRING }, body_text: { type: Type.STRING } },
            required: ['headline', 'body_text']
          },
          B: {
            type: Type.OBJECT,
            properties: { headline: { type: Type.STRING }, body_text: { type: Type.STRING } },
            required: ['headline', 'body_text']
          },
          C: {
            type: Type.OBJECT,
            properties: { headline: { type: Type.STRING }, body_text: { type: Type.STRING } },
            required: ['headline', 'body_text']
          }
        },
        required: ['A', 'B', 'C']
      },
      visual_brief: { type: Type.STRING },
      cta_recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ['day', 'originalTitle', 'adGoal', 'targeting', 'ad_copies', 'visual_brief', 'cta_recommendations']
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro", // Using a more powerful model for strategic tasks
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: adPackageSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedData = JSON.parse(jsonText);
    // Add the day and original title back in, as the model might not always get it.
    parsedData.day = material.day;
    parsedData.originalTitle = material.hook;
    parsedData.adGoal = adGoal;

    return parsedData as AdPackage;
  } catch (error) {
    console.error("Error generating ad package:", error);
    throw new Error(`Failed to generate ad package: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const generateBudgetStrategy = async (
  adPackages: AdPackage[],
  totalBudget: string,
  period: string,
  apiKey?: string
): Promise<BudgetStrategy> => {
  const ai = getGoogleAI(apiKey);

  const prompt = `
  Anda adalah "AI Media Buyer" yang ahli dalam alokasi anggaran iklan strategis.
  
  TUGAS ANDA:
  Buat rencana alokasi anggaran untuk kampanye iklan berdasarkan informasi berikut.
  
  KONTEKS:
  - Total Anggaran: ${totalBudget}
  - Periode Kampanye: ${period}
  - Paket Iklan yang Tersedia (berisi hari, judul, dan detail targeting):
  \`\`\`json
  ${JSON.stringify(adPackages.map(p => ({ day: p.day, title: p.originalTitle, targeting_desc: p.targeting.description })), null, 2)}
  \`\`\`
  
  INSTRUKSI:
  1.  Bagi alokasi anggaran ke dalam beberapa fase strategis (misal: Fase Awal/Awareness, Fase Mid-Campaign/Engagement, Fase Akhir/Konversi).
  2.  Untuk setiap fase, tentukan:
      - Nama fase dan rentang waktu.
      - Jumlah anggaran yang dialokasikan (dalam bentuk angka).
      - Paket iklan (berdasarkan 'day') yang menjadi fokus pada fase tersebut.
      - Alasan (rationale) strategis di balik alokasi tersebut.
  3.  Berikan ringkasan (summary) singkat di akhir tentang strategi keseluruhan.
  
  FORMAT KELUARAN WAJIB JSON (VALID). Jangan tambahkan markdown backticks.
  Pastikan total anggaran yang dialokasikan tidak melebihi ${totalBudget}.
  `;

  const budgetStrategySchema = {
    type: Type.OBJECT,
    properties: {
      total_budget: { type: Type.NUMBER },
      period: { type: Type.STRING },
      summary: { type: Type.STRING },
      allocations: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            phase: { type: Type.STRING },
            allocated_budget: { type: Type.NUMBER },
            focus_days: { type: Type.ARRAY, items: { type: Type.INTEGER } },
            rationale: { type: Type.STRING },
          },
          required: ['phase', 'allocated_budget', 'focus_days', 'rationale']
        }
      }
    },
    required: ['total_budget', 'period', 'allocations', 'summary']
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: budgetStrategySchema,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as BudgetStrategy;
  } catch (error) {
    console.error("Error generating budget strategy:", error);
    throw new Error(`Failed to generate budget strategy: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const discoverNewAudiences = async (
  brandContext: { brand: string; goal: string; persona: string; },
  customInstruction: string,
  apiKey?: string
): Promise<string> => {
  const ai = getGoogleAI(apiKey);
  
  const prompt = `
  Anda adalah "AI Market Researcher" yang terhubung dengan Google Search.
  Tugas Anda adalah menemukan segmen audiens baru yang potensial dan belum dimanfaatkan.

  KONTEKS BRAND:
  - Brand: ${brandContext.brand}
  - Tujuan Kampanye: ${brandContext.goal}
  - Persona Utama Saat Ini: ${brandContext.persona}
  
  INSTRUKSI TAMBAHAN PENGGUNA: "${customInstruction || 'Fokus pada audiens yang tidak terduga namun relevan.'}"
  
  TUGAS ANDA:
  Berdasarkan data pencarian terbaru, identifikasi 2-3 segmen audiens BARU yang relevan.
  Untuk setiap segmen:
  1.  **Nama Audiens**: Beri nama yang deskriptif (misal: "Pecinta Kopi & Produktivitas Diri").
  2.  **Alasan (Rationale)**: Jelaskan secara singkat mengapa audiens ini potensial dan bagaimana mereka terhubung dengan brand.
  3.  **Saran Minat untuk Targeting**: Berikan 5-7 minat spesifik yang dapat digunakan untuk targeting di platform seperti Meta Ads.

  Format output Anda dalam Markdown yang jelas dan terstruktur.
  JANGAN gunakan format JSON.
  JANGAN sertakan URL atau link di dalam respons teks Anda.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    let output = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (groundingChunks && groundingChunks.length > 0) {
      const sources = groundingChunks
        .map(chunk => chunk.web)
        .filter(web => web?.uri && web?.title)
        .map(web => `- ${web.title}`);
      
      if (sources.length > 0) {
        output += `\n\n---\n\n**Sumber Referensi:**\n${[...new Set(sources)].join('\n')}`;
      }
    }
    
    return output;
  } catch (error) {
    console.error("Error discovering new audiences:", error);
    throw new Error(`Failed to discover new audiences: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const analyzeCompetitors = async (
  competitors: string[],
  brandContext: { brand: string; goal: string; },
  apiKey?: string
): Promise<string> => {
  const ai = getGoogleAI(apiKey);
  
  const prompt = `
  Anda adalah "AI Market Intelligence Analyst" yang terhubung dengan Google Search.
  Tugas Anda adalah menganalisis aktivitas media sosial dari kompetitor untuk memberikan wawasan strategis.

  BRAND PENGGUNA:
  - Brand: ${brandContext.brand}
  - Tujuan Kampanye: ${brandContext.goal}
  
  KOMPETITOR UNTUK DIANALISIS:
  ${competitors.join('\n')}
  
  TUGAS ANDA:
  Gunakan Google Search untuk menemukan dan menganalisis postingan media sosial terbaru (sekitar 1-2 minggu terakhir) dari para kompetitor di atas.
  Sajikan laporan Anda dalam format Markdown yang jelas dan terstruktur, yang mencakup:
  1.  **Ringkasan Eksekutif**: Rangkuman singkat strategi umum dan posisi para kompetitor saat ini.
  2.  **Analisis Per Kompetitor**:
      - Untuk setiap kompetitor, identifikasi:
        - **Konten Paling Berhasil**: Format (misal: Reels, Carousel Q&A) dan topik yang mendapatkan engagement tinggi.
        - **Pilar Konten Utama**: Tema-tema atau kategori konten yang sering mereka ulang.
        - **Penggunaan Tren**: Apakah mereka menggunakan audio, meme, atau tantangan yang sedang tren?
  3.  **Wawasan Lintas Kompetitor**: Apa kesamaan atau perbedaan strategi yang paling menonjol di antara mereka?
  4.  **Peluang untuk Brand "${brandContext.brand}"**: Berikan 2-3 saran konkret yang dapat ditindaklanjuti oleh brand pengguna untuk bersaing. (Contoh: "Kompetitor A dan B belum menyentuh topik X, ini adalah celah untuk Anda.", "Gunakan format Y yang terbukti berhasil untuk kompetitor C, tapi dengan angle unik brand Anda.").

  JANGAN gunakan format JSON.
  JANGAN sertakan URL atau link di dalam respons teks Anda di bagian akhir.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    let output = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (groundingChunks && groundingChunks.length > 0) {
      const sources = groundingChunks
        .map(chunk => chunk.web)
        .filter(web => web?.uri && web?.title)
        .map(web => `- ${web.title}`);
      
      if (sources.length > 0) {
        output += `\n\n---\n\n**Sumber Referensi:**\n${[...new Set(sources)].join('\n')}`;
      }
    }
    
    return output;
  } catch (error) {
    console.error("Error analyzing competitors:", error);
    throw new Error(`Failed to analyze competitors: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};


export const generateFunnelStrategy = async (adPackages: AdPackage[], apiKey?: string): Promise<FunnelStrategy> => {
    const ai = getGoogleAI(apiKey);

    const prompt = `
    Anda adalah "AI Funnel Architect", seorang ahli strategi pemasaran digital.
    Tugas Anda adalah menyusun kampanye iklan yang ada menjadi sebuah corong pemasaran (marketing funnel) yang kohesif.

    PAKET IKLAN YANG TERSEDIA:
    Berikut adalah daftar paket iklan yang telah dibuat, masing-masing dengan tujuan, judul, dan deskripsi audiens:
    \`\`\`json
    ${JSON.stringify(adPackages.map(p => ({ day: p.day, originalTitle: p.originalTitle, adGoal: p.adGoal, targetingDescription: p.targeting.description })), null, 2)}
    \`\`\`

    TUGAS ANDA:
    1.  Analisis setiap paket iklan dan kategorikan ke dalam salah satu dari tiga tahap funnel:
        -   **Top of Funnel (Awareness)**: Iklan yang bertujuan menjangkau audiens baru dan membangun kesadaran merek. Biasanya goal-nya 'Awareness', 'Engagement', atau 'Website Clicks' dengan targeting luas.
        -   **Middle of Funnel (Consideration)**: Iklan untuk audiens yang sudah mengenal brand, bertujuan membangun kepercayaan dan edukasi. Biasanya goal-nya 'Leads' atau 'Engagement' dengan targeting yang lebih spesifik atau retargeting.
        -   **Bottom of Funnel (Conversion)**: Iklan yang mendorong aksi nyata seperti pembelian. Goal-nya adalah 'Sales' dan sering menargetkan audiens yang sudah 'hangat' (misal: 'Engaged Shoppers').
    2.  Untuk setiap tahap funnel, jelaskan deskripsi singkat tentang strategi tahap tersebut.
    3.  Sertakan iklan mana saja (berdasarkan 'day' dan 'originalTitle') yang masuk ke tahap tersebut, beserta alasan singkat ('rationale') mengapa iklan itu cocok di sana.
    4.  Berikan saran retargeting ('retargeting_advice') yang jelas di akhir. Contoh: "Targetkan ulang audiens yang berinteraksi dengan iklan Top of Funnel menggunakan iklan dari Middle of Funnel."

    FORMAT KELUARAN WAJIB JSON (VALID). Jangan tambahkan markdown backticks.
    `;

    const funnelStrategySchema = {
        type: Type.OBJECT,
        properties: {
            stages: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        stage_name: { type: Type.STRING, enum: ['Top of Funnel (Awareness)', 'Middle of Funnel (Consideration)', 'Bottom of Funnel (Conversion)'] },
                        description: { type: Type.STRING },
                        ads: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    day: { type: Type.INTEGER },
                                    originalTitle: { type: Type.STRING },
                                    rationale: { type: Type.STRING }
                                },
                                required: ['day', 'originalTitle', 'rationale']
                            }
                        }
                    },
                    required: ['stage_name', 'description', 'ads']
                }
            },
            retargeting_advice: { type: Type.STRING }
        },
        required: ['stages', 'retargeting_advice']
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: funnelStrategySchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as FunnelStrategy;
    } catch (error) {
        console.error("Error generating funnel strategy:", error);
        throw new Error(`Failed to generate funnel strategy: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};

export const generateABTestPlan = async (
  adPackage: AdPackage,
  testVariable: ABTestVariable,
  brandContext: { brand: string; persona: string; goal: string; },
  apiKey?: string
): Promise<ABTestPlan> => {
  const ai = getGoogleAI(apiKey);

  const prompt = `
  Anda adalah "AI A/B Test Designer" yang ahli dalam optimasi iklan digital.
  Tugas Anda adalah merancang rencana A/B test yang terstruktur untuk sebuah paket iklan yang sudah ada.

  KONTEKS BRAND:
  - Brand: ${brandContext.brand}
  - Persona Target: ${brandContext.persona}
  - Tujuan Kampanye Utama: ${brandContext.goal}

  PAKET IKLAN (SUMBER):
  \`\`\`json
  ${JSON.stringify(adPackage, null, 2)}
  \`\`\`

  VARIABEL YANG AKAN DIUJI: "${testVariable}"

  TUGAS ANDA:
  Buat rencana A/B Test dalam format JSON yang valid. Rencana ini harus berisi:
  1.  **primary_goal**: Tujuan utama dari A/B test ini (misal: "Meningkatkan Click-Through Rate (CTR)").
  2.  **test_duration_suggestion**: Saran durasi tes (misal: "7 hari").
  3.  **test_groups**: Buat 2 grup tes (Grup A sebagai kontrol, Grup B sebagai variasi).
      - Untuk setiap grup, definisikan:
        - \`group_name\`: Nama grup (misal: "Grup A - Kontrol Audiens Luas").
        - \`variable_tested\`: Deskripsi singkat tentang apa yang diuji di grup ini.
        - \`hypothesis\`: Hipotesis untuk grup ini (misal: "Dengan menyempitkan audiens, kami mengharapkan relevansi iklan meningkat dan CTR lebih tinggi.").
        - \`targeting_description\`: Deskripsi audiens target. Untuk variabel 'Audiens', deskripsi ini harus berbeda antar grup. Untuk variabel lain, deskripsi ini SAMA.
        - \`ad_copy\`: Headline dan body text. Untuk variabel 'Headline', ini harus berbeda. Untuk variabel lain, gunakan ad copy terbaik dari paket sumber (misal, Versi A) dan buat SAMA untuk kedua grup.
        - \`visual_brief\`: Brief visual. Untuk variabel 'Visual', ini harus berbeda. Untuk variabel lain, SAMA.

  ATURAN PENTING:
  - Hanya ubah SATU variabel (yaitu "${testVariable}") antara Grup A dan Grup B. Variabel lainnya harus tetap KONSISTEN.
  - Buat variasi yang cerdas dan strategis, bukan hanya perubahan kecil.

  FORMAT KELUARAN WAJIB JSON (VALID). Jangan tambahkan markdown backticks.
  `;

  const abTestPlanSchema = {
      type: Type.OBJECT,
      properties: {
          test_variable: { type: Type.STRING },
          primary_goal: { type: Type.STRING },
          test_duration_suggestion: { type: Type.STRING },
          test_groups: {
              type: Type.ARRAY,
              items: {
                  type: Type.OBJECT,
                  properties: {
                      group_name: { type: Type.STRING },
                      variable_tested: { type: Type.STRING },
                      hypothesis: { type: Type.STRING },
                      targeting_description: { type: Type.STRING },
                      ad_copy: {
                          type: Type.OBJECT,
                          properties: {
                              headline: { type: Type.STRING },
                              body_text: { type: Type.STRING }
                          },
                          required: ['headline', 'body_text']
                      },
                      visual_brief: { type: Type.STRING }
                  },
                  required: ['group_name', 'variable_tested', 'hypothesis', 'targeting_description', 'ad_copy', 'visual_brief']
              }
          }
      },
      required: ['test_variable', 'primary_goal', 'test_duration_suggestion', 'test_groups']
  };

  try {
      const response = await ai.models.generateContent({
          model: "gemini-2.5-pro",
          contents: prompt,
          config: {
              responseMimeType: "application/json",
              responseSchema: abTestPlanSchema,
          },
      });
      const jsonText = response.text.trim();
      const parsedData = JSON.parse(jsonText);
      // Ensure the test_variable is correctly set
      parsedData.test_variable = testVariable;
      return parsedData as ABTestPlan;
  } catch (error) {
      console.error("Error generating A/B test plan:", error);
      throw new Error(`Failed to generate A/B test plan: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};


export const generateROASForecast = async (
  adPackages: AdPackage[],
  totalBudget: number,
  aov: number,
  targetROAS: string,
  apiKey?: string
): Promise<ROASForecast> => {
  const ai = getGoogleAI(apiKey);

  const prompt = `
  Anda adalah "AI ROAS & GMV Forecaster", seorang analis keuangan dan media buyer strategis.
  Tugas Anda adalah membuat simulasi hasil finansial dari berbagai skenario alokasi anggaran iklan.

  DATA INPUT:
  - Total Anggaran Iklan: ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(totalBudget)}
  - Nilai Rata-Rata Pesanan (AOV): ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(aov)}
  - Target ROAS Ideal: ${targetROAS}
  - Paket Iklan yang Tersedia (berisi tujuan dan audiens):
  \`\`\`json
  ${JSON.stringify(adPackages.map(p => ({ day: p.day, adGoal: p.adGoal, targetingDescription: p.targeting.description, originalTitle: p.originalTitle })), null, 2)}
  \`\`\`

  TUGAS ANDA:
  Buat 3 skenario alokasi anggaran yang berbeda dan proyeksikan hasilnya. Format output WAJIB JSON.
  Untuk setiap skenario, berikan:
  1.  **scenario_name**: Nama skenario (gunakan: "Skenario Seimbang", "Skenario Agresif (Max GMV)", "Skenario Efisien (Max ROAS)").
  2.  **description**: Deskripsi singkat strategi skenario tersebut.
  3.  **estimated_gmv**: Estimasi Gross Merchandise Value (pendapatan kotor) dalam ANGKA (misal: 15000000).
  4.  **estimated_roas**: Estimasi Return On Ad Spend dalam format TEKS (misal: "3.0x - 4.0x").
  5.  **strategic_rationale**: Alasan strategis mengapa skenario ini dipilih dan bagaimana alokasinya.
  6.  **budget_allocation_summary**: Ringkasan singkat bagaimana anggaran dialokasikan (misal: "60% untuk iklan konversi (Sales), 40% untuk iklan awareness.").

  Di akhir, berikan **summary_recommendation** yang merangkum ketiga skenario dan memberikan saran akhir kepada pengguna.

  ASUMSI & LOGIKA:
  - Iklan dengan goal 'Sales' dan audiens spesifik (misal: 'Engaged Shoppers') memiliki CVR (Conversion Rate) tertinggi.
  - Iklan dengan goal 'Awareness' atau 'Engagement' dengan audiens luas memiliki jangkauan tertinggi tetapi CVR terendah.
  - Skenario "Max GMV" akan mengalokasikan lebih banyak ke iklan jangkauan luas untuk memaksimalkan potensi penjualan, meski ROAS bisa lebih rendah.
  - Skenario "Max ROAS" akan sangat fokus pada iklan konversi dengan audiens 'hangat', menghasilkan profitabilitas tertinggi tapi mungkin GMV lebih rendah.
  - "Skenario Seimbang" mencoba menyeimbangkan keduanya.
  - Lakukan estimasi yang masuk akal berdasarkan data yang diberikan.

  FORMAT KELUARAN WAJIB JSON (VALID). Jangan tambahkan markdown backticks.
  `;

  const roasForecastSchema = {
      type: Type.OBJECT,
      properties: {
          scenarios: {
              type: Type.ARRAY,
              items: {
                  type: Type.OBJECT,
                  properties: {
                      scenario_name: { type: Type.STRING },
                      description: { type: Type.STRING },
                      estimated_gmv: { type: Type.NUMBER },
                      estimated_roas: { type: Type.STRING },
                      strategic_rationale: { type: Type.STRING },
                      budget_allocation_summary: { type: Type.STRING }
                  },
                  required: ['scenario_name', 'description', 'estimated_gmv', 'estimated_roas', 'strategic_rationale', 'budget_allocation_summary']
              }
          },
          summary_recommendation: { type: Type.STRING }
      },
      required: ['scenarios', 'summary_recommendation']
  };

  try {
      const response = await ai.models.generateContent({
          model: "gemini-2.5-pro",
          contents: prompt,
          config: {
              responseMimeType: "application/json",
              responseSchema: roasForecastSchema,
          },
      });
      const jsonText = response.text.trim();
      return JSON.parse(jsonText) as ROASForecast;
  } catch (error) {
      console.error("Error generating ROAS forecast:", error);
      throw new Error(`Failed to generate ROAS forecast: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const generateOptimizedBudgetPlan = async (
  adPackages: AdPackage[],
  initialBudget: number,
  goal: OptimizationGoal,
  goalValue: string,
  aov: number,
  apiKey?: string
): Promise<OptimizedBudgetPlan> => {
  const ai = getGoogleAI(apiKey);

  const goalDescriptions: Record<OptimizationGoal, string> = {
    MAX_GMV: `Maksimalkan Total Penjualan (GMV). Target AOV adalah ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(aov)}.`,
    TARGET_ROAS: `Capai Target ROAS sebesar ${goalValue}.`,
    MAX_LEADS: 'Dapatkan Jumlah Prospek/Leads Tertentu.',
    MAX_REACH: 'Maksimalkan Jangkauan (Reach) untuk brand awareness.'
  };

  const prompt = `
  Anda adalah "AI Performance Forecaster & Budget Optimizer", seorang ahli strategi media buy yang sangat cerdas.
  Tugas Anda adalah bekerja mundur dari tujuan bisnis untuk merancang rencana anggaran yang paling optimal.

  KONTEKS KAMPANYE:
  - Tujuan Utama (Primary KPI): ${goalDescriptions[goal]}
  - Anggaran Awal (sebagai referensi): ${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(initialBudget)}
  - Paket Iklan yang Tersedia (dengan tujuan dan audiens):
  \`\`\`json
  ${JSON.stringify(adPackages.map(p => ({ day: p.day, adGoal: p.adGoal, targetingDescription: p.targeting.description })), null, 2)}
  \`\`\`
  
  TUGAS ANDA:
  Buat rencana anggaran yang dioptimalkan dalam format JSON yang valid. Rencana ini harus berisi:

  1.  **recommended_total_budget**: Rekomendasikan total anggaran optimal untuk mencapai tujuan. Angka ini bisa lebih tinggi atau lebih rendah dari anggaran awal.
  2.  **allocations**: Alokasikan anggaran yang direkomendasikan ke tiga tahap funnel: 'Awareness', 'Consideration', dan 'Conversion'. Untuk setiap tahap, tentukan \`funnel_stage\`, \`allocated_budget\`, dan \`focus_days\` (hari-hari paket iklan yang masuk ke tahap itu).
  3.  **performance_curve**: Buat 8-10 titik data yang memvisualisasikan estimasi hasil vs. pengeluaran. Setiap titik harus memiliki \`spend\` (total pengeluaran kumulatif) dan \`result\` (hasil yang diharapkan, misal: total GMV dalam Rupiah, atau jumlah leads). Kurva harus menunjukkan pertumbuhan, yang kemudian melambat.
  4.  **diminishing_returns_point**: Identifikasi satu titik dari kurva kinerja di mana penambahan anggaran tidak lagi memberikan peningkatan hasil yang signifikan. Titik ini harus ada di dalam data \`performance_curve\`.
  5.  **summary**: Berikan ringkasan strategis singkat yang menjelaskan mengapa Anda merekomendasikan alokasi dan anggaran tersebut untuk mencapai tujuan yang dipilih.

  LOGIKA PENTING:
  - Iklan dengan tujuan 'Sales' masuk ke 'Conversion'.
  - Iklan dengan tujuan 'Leads' atau 'Website Clicks' masuk ke 'Consideration'.
  - Iklan dengan tujuan 'Awareness' atau 'Engagement' masuk ke 'Awareness'.
  - Jika tujuan adalah 'MAX_GMV', fokuskan sebagian besar anggaran pada 'Conversion' tetapi tetap alokasikan cukup untuk 'Awareness' dan 'Consideration' untuk mengisi funnel.
  - Jika tujuan adalah 'MAX_REACH', alokasikan sebagian besar ke 'Awareness'.
  - Kurva kinerja harus realistis, menunjukkan bahwa pada awalnya setiap rupiah memberikan hasil besar, tetapi efeknya berkurang seiring meningkatnya pengeluaran.

  FORMAT KELUARAN WAJIB JSON (VALID). Jangan tambahkan markdown backticks.
  `;

  const optimizedBudgetPlanSchema = {
    type: Type.OBJECT,
    properties: {
      recommended_total_budget: { type: Type.NUMBER },
      summary: { type: Type.STRING },
      diminishing_returns_point: {
        type: Type.OBJECT,
        properties: {
          spend: { type: Type.NUMBER },
          result: { type: Type.NUMBER }
        },
        required: ['spend', 'result']
      },
      allocations: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            funnel_stage: { type: Type.STRING, enum: ['Awareness', 'Consideration', 'Conversion'] },
            allocated_budget: { type: Type.NUMBER },
            focus_days: { type: Type.ARRAY, items: { type: Type.INTEGER } }
          },
          required: ['funnel_stage', 'allocated_budget', 'focus_days']
        }
      },
      performance_curve: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            spend: { type: Type.NUMBER },
            result: { type: Type.NUMBER }
          },
          required: ['spend', 'result']
        }
      }
    },
    required: ['recommended_total_budget', 'allocations', 'performance_curve', 'diminishing_returns_point', 'summary']
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: optimizedBudgetPlanSchema,
      },
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as OptimizedBudgetPlan;
  } catch (error) {
    console.error("Error generating optimized budget plan:", error);
    throw new Error(`Failed to generate optimized budget plan: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const generatePerformanceReport = async (
  calendar: CalendarDay[],
  performanceData: PerformanceData,
  brandContext: { brand: string; goal: string; },
  apiKey?: string
): Promise<PerformanceReport> => {
  const ai = getGoogleAI(apiKey);

  const reportedDays = calendar.filter(day => performanceData[day.day] && Object.values(performanceData[day.day]).some(v => v > 0));
  if (reportedDays.length === 0) {
    throw new Error("Tidak ada data kinerja yang cukup untuk dianalisis.");
  }

  const performanceSummary = reportedDays.map(day => ({
    day: day.day,
    title: day.title,
    format: day.format,
    metrics: performanceData[day.day]
  }));

  const prompt = `
  Anda adalah "AI Performance Analyst" untuk brand "${brandContext.brand}" yang tujuan utamanya adalah "${brandContext.goal}".
  
  TUGAS ANDA:
  Analisis data kinerja kampanye media sosial berikut dan berikan laporan kinerja yang terstruktur dan mendalam dalam format JSON.
  
  DATA KINERJA:
  \`\`\`json
  ${JSON.stringify(performanceSummary, null, 2)}
  \`\`\`
  
  INSTRUKSI LAPORAN (OUTPUT JSON):
  1.  **executiveSummary**: Berikan ringkasan eksekutif 1-2 kalimat yang menyimpulkan performa kampanye sejauh ini.
  2.  **topPerformers**: Identifikasi 2 konten dengan kinerja terbaik. Untuk masing-masing, sertakan 'day', 'title', 'format', dan 'analysis' singkat tentang mengapa konten tersebut berhasil.
  3.  **underPerformers**: Identifikasi 2 konten dengan kinerja terendah. Untuk masing-masing, sertakan 'day', 'title', 'format', dan 'analysis' singkat tentang kemungkinan penyebabnya.
  4.  **formatInsights**: Berikan wawasan tentang performa berdasarkan format konten (misal: Reels vs. Carousel). Format mana yang paling efektif?
  5.  **strategicRecommendations**: Berikan 3 rekomendasi aksi (dalam bentuk array of strings) yang konkret dan dapat ditindaklanjuti untuk sisa kampanye.

  Gaya Penulisan: Jelas, ringkas, profesional, dan fokus pada data.
  FORMAT KELUARAN WAJIB JSON (VALID). Jangan tambahkan markdown backticks.
  `;
  
  const performanceReportSchema = {
    type: Type.OBJECT,
    properties: {
      executiveSummary: { type: Type.STRING },
      topPerformers: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.INTEGER },
            title: { type: Type.STRING },
            format: { type: Type.STRING },
            analysis: { type: Type.STRING },
          },
          required: ['day', 'title', 'format', 'analysis'],
        },
      },
      underPerformers: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.INTEGER },
            title: { type: Type.STRING },
            format: { type: Type.STRING },
            analysis: { type: Type.STRING },
          },
          required: ['day', 'title', 'format', 'analysis'],
        },
      },
      formatInsights: { type: Type.STRING },
      strategicRecommendations: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
    },
    required: ['executiveSummary', 'topPerformers', 'underPerformers', 'formatInsights', 'strategicRecommendations'],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro", // Pro for better analysis
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: performanceReportSchema,
      },
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as PerformanceReport;
  } catch (error) {
    console.error("Error generating performance report:", error);
    throw new Error(`Failed to generate performance report: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const enhanceTextWithAI = async (text: string, action: string, apiKey?: string): Promise<string> => {
  const ai = getGoogleAI(apiKey);

  const prompt = `
Anda adalah Asisten Penulisan AI yang ahli dalam membuat copywriting media sosial yang menarik.
Tugas Anda adalah memodifikasi teks berikut berdasarkan instruksi yang diberikan.

INSTRUKSI: "${action}"

TEKS ASLI:
---
${text}
---

HASIL (HANYA TEKS YANG SUDAH DIMODIFIKASI):
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error enhancing text with AI:", error);
    throw new Error(`Failed to enhance text: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

export const generateVideoScript = async (
    day: CalendarDay,
    brandContext: { brand: string; persona: string; tone: string; },
    apiKey?: string
): Promise<VideoStoryboard> => {
    const ai = getGoogleAI(apiKey);

    const prompt = `
    Anda adalah "Sutradara AI" yang ahli membuat skrip untuk video pendek vertikal (Reels/TikTok).
    Tugas Anda adalah mengubah ide konten menjadi storyboard video yang siap produksi.

    KONTEKS BRAND:
    - Brand: ${brandContext.brand}
    - Persona Target: ${brandContext.persona}
    - Tone & Style: ${brandContext.tone}

    IDE KONTEN HARI INI:
    - Judul: "${day.title}"
    - Format: ${day.format}

    TUGAS ANDA:
    Buat storyboard lengkap dalam format JSON. Hasilnya harus mencakup:
    1.  **title**: Judul konten.
    2.  **target_platform**: Platform target (misal: "Instagram Reels").
    3.  **target_duration_seconds**: Perkirakan total durasi video (misal: 15).
    4.  **suggested_audio**: Saran audio atau jenis musik (misal: "Gunakan audio yang sedang tren dengan beat cepat").
    5.  **scenes**: Buat 3-5 adegan (scenes).
        - Untuk setiap adegan, berikan:
            - \`scene_number\`: Nomor urut adegan.
            - \`duration_seconds\`: Durasi adegan ini.
            - \`visual_description\`: Deskripsi visual (apa yang terlihat di layar, angle kamera, teks overlay).
            - \`voiceover_or_text\`: Teks yang diucapkan atau ditampilkan sebagai caption utama di adegan itu.

    PASTIKAN:
    - Adegan pertama adalah "hook" yang kuat untuk menarik perhatian dalam 2-3 detik.
    - Total durasi dari semua adegan sesuai dengan target_duration_seconds.
    - Gaya penulisan skrip sesuai dengan Tone & Style brand.
    - Output adalah JSON yang valid tanpa markdown backticks.
    `;

    const videoStoryboardSchema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING },
            target_platform: { type: Type.STRING },
            target_duration_seconds: { type: Type.INTEGER },
            suggested_audio: { type: Type.STRING },
            scenes: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        scene_number: { type: Type.INTEGER },
                        duration_seconds: { type: Type.INTEGER },
                        visual_description: { type: Type.STRING },
                        voiceover_or_text: { type: Type.STRING },
                    },
                    required: ['scene_number', 'duration_seconds', 'visual_description', 'voiceover_or_text']
                }
            }
        },
        required: ['title', 'target_platform', 'target_duration_seconds', 'suggested_audio', 'scenes']
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: videoStoryboardSchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as VideoStoryboard;
    } catch (error) {
        console.error(`Error generating video script for day ${day.day}:`, error);
        throw new Error(`Failed to generate video script: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};

export const generateInteractiveIdeas = async (
    brandContext: { brand: string; persona: string; tone: string; },
    apiKey?: string
): Promise<InteractiveIdeasResponse> => {
    const ai = getGoogleAI(apiKey);

    const prompt = `
    Anda adalah "Pabrik Ide Interaktif AI", seorang manajer media sosial yang sangat kreatif.
    Tugas Anda adalah menghasilkan ide-ide siap pakai untuk fitur interaktif di Instagram Stories.

    KONTEKS BRAND:
    - Brand: ${brandContext.brand}
    - Persona Target: ${brandContext.persona}
    - Tone & Style: ${brandContext.tone}

    TUGAS ANDA:
    Buat kumpulan ide interaktif dalam format JSON yang valid. Hasilnya harus berisi:
    1.  **polls**: Buat 2 ide polling yang menarik. Setiap polling harus memiliki \`question\`, \`option_a\`, dan \`option_b\`.
    2.  **quizzes**: Buat 2 ide kuis. Setiap kuis harus memiliki \`question\`, \`options\` (array berisi 3 string), dan \`correct_answer_feedback\` (penjelasan singkat setelah jawaban benar dipilih).
    3.  **qas**: Buat 2 ide untuk stiker "Tanya Jawab" (Q&A). Setiap ide harus memiliki \`prompt_text\` yang memancing audiens untuk bertanya atau berbagi.

    PASTIKAN:
    - Semua ide relevan dengan brand, persona, dan tone yang diberikan.
    - Ide-ide tersebut dirancang untuk memaksimalkan engagement.
    - Output adalah JSON yang valid tanpa markdown backticks.
    `;

    const interactiveIdeasSchema = {
        type: Type.OBJECT,
        properties: {
            polls: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        option_a: { type: Type.STRING },
                        option_b: { type: Type.STRING },
                    },
                    required: ['question', 'option_a', 'option_b'],
                },
            },
            quizzes: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        correct_answer_feedback: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'correct_answer_feedback'],
                },
            },
            qas: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        prompt_text: { type: Type.STRING },
                    },
                    required: ['prompt_text'],
                },
            },
        },
        required: ['polls', 'quizzes', 'qas'],
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: interactiveIdeasSchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as InteractiveIdeasResponse;
    } catch (error) {
        console.error("Error generating interactive ideas:", error);
        throw new Error(`Failed to generate interactive ideas: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};