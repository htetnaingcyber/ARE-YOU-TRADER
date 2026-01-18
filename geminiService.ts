
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { TradePlan, TradeCategory } from "../types";

/**
 * Robustly extracts JSON from a string that might contain markdown markers.
 */
const extractJson = (text: string) => {
  try {
    return JSON.parse(text);
  } catch (e) {
    const match = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/{[\s\S]*}/);
    if (match) {
      try {
        return JSON.parse(match[1] || match[0]);
      } catch (e2) {
        throw new Error("Failed to parse extracted JSON content");
      }
    }
    throw new Error("No valid JSON found in response");
  }
};

// Internal helper to get API key from priority locations
const getApiKey = () => {
  // Priority 1: process.env.API_KEY (As per strict system instructions)
  // Priority 2: process.env.VITE_GEMINI_API_KEY (As per user's specific request for VITE compatibility)
  return (process.env as any).API_KEY || (process.env as any).VITE_GEMINI_API_KEY || "";
};

export const analyzeChart = async (base64Image: string): Promise<TradePlan> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image.split(',')[1] || base64Image,
          },
        },
        {
          text: `You are the "Master Trade Architect," an institutional trading veteran. 
          Your mission: Analyze this chart screenshot and provide a structured high-probability trading plan for beginners.
          
          Analysis Requirements:
          1. Asset Identification: Identify Asset, Timeframe, and current price.
          2. Market Structure: Identify as Bullish, Bearish, or Side-ways.
          3. S/R Levels: Pinpoint exact Support and Resistance levels.
          4. Logic: Explain WHY in 3 simple points (e.g., "Price swept liquidity below the low").
          5. Recommendation: Provide exact Entry, Stop Loss, and Take Profit.
          
          Language: Provide responses in English and accurate, natural Burmese (Myanmar).
          
          Output MUST be valid JSON matching this schema:
          {
            "action": "BUY" | "SELL" | "WAIT",
            "confidenceScore": number (1-10),
            "entryPoint": "price",
            "stopLoss": "price",
            "takeProfit": "price",
            "logic": ["point 1", "point 2", "point 3"],
            "safetyWarning": "warning message",
            "category": "PROCEED" | "OBSERVE" | "AVOID",
            "asset": "asset name",
            "timeframe": "timeframe",
            "currentPrice": "price",
            "marketStructure": "Bullish" | "Bearish" | "Side-ways",
            "supportLevels": ["price1", "price2"],
            "resistanceLevels": ["price1", "price2"],
            "sentiment": "Positive" | "Negative" | "Neutral",
            "sentimentSummary": "Brief technical sentiment explanation",
            "translationMM": {
              "action": "Burmese action",
              "logic": ["point 1 MM", "point 2 MM", "point 3 MM"],
              "safetyWarning": "warning MM",
              "sentimentSummary": "sentiment MM",
              "asset": "asset MM",
              "marketStructure": "structure MM"
            }
          }`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          action: { type: Type.STRING },
          confidenceScore: { type: Type.NUMBER },
          entryPoint: { type: Type.STRING },
          stopLoss: { type: Type.STRING },
          takeProfit: { type: Type.STRING },
          logic: { type: Type.ARRAY, items: { type: Type.STRING } },
          safetyWarning: { type: Type.STRING },
          category: { type: Type.STRING },
          asset: { type: Type.STRING },
          timeframe: { type: Type.STRING },
          currentPrice: { type: Type.STRING },
          marketStructure: { type: Type.STRING },
          supportLevels: { type: Type.ARRAY, items: { type: Type.STRING } },
          resistanceLevels: { type: Type.ARRAY, items: { type: Type.STRING } },
          sentiment: { type: Type.STRING },
          sentimentSummary: { type: Type.STRING },
          translationMM: {
            type: Type.OBJECT,
            properties: {
              action: { type: Type.STRING },
              logic: { type: Type.ARRAY, items: { type: Type.STRING } },
              safetyWarning: { type: Type.STRING },
              sentimentSummary: { type: Type.STRING },
              asset: { type: Type.STRING },
              marketStructure: { type: Type.STRING }
            },
            required: ["action", "logic", "safetyWarning", "sentimentSummary", "asset", "marketStructure"]
          }
        },
        required: ["action", "confidenceScore", "entryPoint", "stopLoss", "takeProfit", "logic", "safetyWarning", "category", "asset", "timeframe", "currentPrice", "marketStructure", "supportLevels", "resistanceLevels", "sentiment", "sentimentSummary", "translationMM"]
      }
    }
  });

  return extractJson(response.text || '{}') as TradePlan;
};

export const chatWithThinking = async (message: string, history: any[] = [], base64Image?: string) => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  
  const parts: any[] = [{ text: message }];
  if (base64Image) {
    parts.unshift({
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Image.split(',')[1] || base64Image,
      },
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: [
      ...history,
      { role: "user", parts }
    ],
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
      systemInstruction: "You are the Master Trade Architect. You are an expert institutional trader and mentor fluent in English and Burmese. Answer based on both the image (if provided) and your deep market knowledge. Be concise but insightful."
    }
  });
  return response;
};

export const searchMarketData = async (query: string) => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze current market drivers for: ${query}. Summarize in both English and Burmese for a beginner.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });
  return response;
};

export const generateMarketImage = async (prompt: string, aspectRatio: string = "1:1") => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: { parts: [{ text: `A professional 4K trading visualization: ${prompt}` }] },
    config: {
      imageConfig: { aspectRatio, imageSize: "1K" }
    },
  });
  
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};

export const generateTradeSpeech = async (text: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Speak clearly as a mentor: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || '';
};

export function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function encodeBase64(bytes: Uint8Array) {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const byteOffset = data.byteOffset;
  const byteLength = data.byteLength;
  const alignedLength = byteLength - (byteLength % 2);
  const dataInt16 = new Int16Array(data.buffer, byteOffset, alignedLength / 2);
  
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
