import { GoogleGenAI } from "@google/genai";
import { Movie } from "../types";

const API_KEY = process.env.API_KEY || ''; 

// Helper for existing summary feature
export const getMovieAnalysis = async (movieTitle: string, genre: string[]): Promise<string> => {
  if (!API_KEY) return "Yapay zeka özeti için API anahtarı gerekli.";

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const model = 'gemini-3-flash-preview'; 

    const prompt = `
      Sen bir sinema eleştirmenisin. Şu film için Türkçe, kısa, vurucu ve eğlenceli bir özet ve "Neden İzlenmeli?" analizi yap:
      Film Adı: ${movieTitle}
      Tür: ${genre.join(', ')}
      
      Yanıtı şu formatta ver:
      **Özet:** [Tek cümlelik özet]
      **Neden İzlemeli:** [İkna edici 2 madde]
      **Kimler Sevecek:** [Hedef kitle tanımı]
      
      Emoji kullanabilirsin.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Özet oluşturulamadı.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Şu anda yapay zeka bağlantısı kurulamıyor.";
  }
};

// MODÜL 10: Semantic Search Implementation
export const semanticSearchMovies = async (query: string, availableMovies: Movie[]): Promise<string[]> => {
  if (!API_KEY) return [];

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    // Using a simpler model for quick categorization
    const model = 'gemini-3-flash-preview'; 

    // Construct a context window with our available movies (simulating vector DB content)
    const moviesContext = availableMovies.map(m => 
      `ID: ${m.id}, Title: ${m.title}, Genre: ${m.genre.join(', ')}, Desc: ${m.description}`
    ).join('\n');

    const prompt = `
      Aşağıdaki film listesinden, kullanıcının doğal dildeki arama sorgusuna en uygun olan filmleri bul.
      Anlamsal eşleştirme yap (Semantic Search). Kullanıcı ruh hali, tema veya detay belirtebilir.
      
      Mevcut Filmler:
      ${moviesContext}

      Kullanıcı Sorgusu: "${query}"

      Sadece eşleşen filmlerin ID'lerini JSON array olarak döndür. Eşleşme yoksa boş array döndür.
      Örnek Çıktı: ["m1", "m3"]
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) return [];
    
    // Parse JSON safely
    const resultIds = JSON.parse(text);
    return Array.isArray(resultIds) ? resultIds : [];

  } catch (error) {
    console.error("Semantic Search Error:", error);
    return [];
  }
};