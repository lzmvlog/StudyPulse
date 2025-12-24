
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getMotivationalQuote(streak: number, totalDays: number): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `我正在使用一个学习打卡App。我目前的连续打卡天数是 ${streak} 天，总共学习了 ${totalDays} 天。请给我一句简短、有力、富有启发性的中文鼓励语，帮助我继续坚持学习。不要包含任何标记，只返回一句话。`,
      config: {
          temperature: 0.8,
          topP: 0.95,
      }
    });
    return response.text || "书山有路勤为径，学海无涯苦作舟。";
  } catch (error) {
    console.error("AI Fetch Error:", error);
    return "每一次学习，都是在为未来的自己积攒底气。";
  }
}
