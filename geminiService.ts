
import { GoogleGenAI, Type } from "@google/genai";
import { TradePlan } from "./types";

const MODEL_PRO = "gemini-3-pro-preview";
const MODEL_FLASH = "gemini-3-flash-preview";

const CACHE_KEY = "tradelens_quant_v4_";

export async function compressImage(base64: string, quality = 0.7, maxWidth = 1200): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = (maxWidth / width) * height;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality).split(',')[1]);
    };
  });
}

function getCachedData(key: string) {
  const item = localStorage.getItem(CACHE_KEY + key);
  if (!item) return null;
  const { data, expiry } = JSON.parse(item);
  if (Date.now() > expiry) return null;
  return data;
}

function setCachedData(key: string, data: any, ttl = 300000) {
  localStorage.setItem(CACHE_KEY + key, JSON.stringify({ data, expiry: Date.now() + ttl }));
}

async function resilientRequest<T>(request: () => Promise<T>): Promise<T> {
  let retries = 3;
  while (retries > 0) {
    try {
      return await request();
    } catch (e: any) {
      const msg = e.message?.toLowerCase();
      if (msg?.includes('429') || msg?.includes('quota') || msg?.includes('not found')) {
        retries--;
        await new Promise(r => setTimeout(r, 2000 * (3 - retries)));
      } else throw e;
    }
  }
  throw new Error("Conexão interrompida. Verifique sua chave API do Google.");
}

export async function getMarketPulse(): Promise<any> {
  const cached = getCachedData('pulse');
  if (cached) return cached;

  // Always create new instance as per guidelines to catch latest key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return resilientRequest(async () => {
    const res = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: "Market Pulse Analysis. Analyze Global Flow (DXY, XAU, BTC, ES). Return JSON: heat(0-100), sentiment(bullish/bearish/neutral), fearGreed(0-100), newsSummary(short string).",
      config: { 
        tools: [{ googleSearch: {} }], 
        responseMimeType: "application/json" 
      }
    });
    const data = JSON.parse(res.text || '{}');
    setCachedData('pulse', data, 600000);
    return data;
  }).catch(() => ({ heat: 50, sentiment: "stable", fearGreed: 50, newsSummary: "Terminal em modo offline. Aguardando sincronia." }));
}

export async function analyzeNeuralConfluence(base64: string, balance: number, risk: number): Promise<any> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemInstruction = `You are an Institutional HFT Algorithm specializing in SMC (Smart Money Concepts) and ICT logic.
  Analyze the provided chart for:
  1. Internal Structure (m15/m5) vs External Structure (H4/D1).
  2. Liquidity Zones (BSL/SSL) and clear Inducements.
  3. Mitigation status of the last Order Block.
  4. Detection of Liquidity Voids or Fair Value Gaps (FVG).
  5. High Probability POI based on Discount/Premium matrix.
  
  Return strictly JSON: pair, bias, entry, stopLoss, takeProfit, confidenceScore(0-100), reasoning(array of 4 technical strings).`;

  return resilientRequest(async () => {
    const res = await ai.models.generateContent({
      model: MODEL_PRO,
      contents: { 
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64 } },
          { text: systemInstruction }
        ] 
      },
      config: { responseMimeType: "application/json" }
    });
    
    const data = JSON.parse(res.text || '{}');
    const slDistance = Math.abs(data.entry - data.stopLoss);
    const lotSize = slDistance > 0 ? (balance * (risk/100)) / (slDistance * 10) : 0.01;
    
    return { 
      ...data, 
      riskMetrics: { 
        recommendedLot: parseFloat(lotSize.toFixed(2)),
        setupGrade: data.confidenceScore > 85 ? 'A+' : data.confidenceScore > 70 ? 'B' : 'C'
      } 
    };
  });
}

export async function getNeuralSignals(pairs: string[], riskProfile: string): Promise<TradePlan[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  return resilientRequest(async () => {
    const res = await ai.models.generateContent({
      model: MODEL_FLASH,
      contents: `Scan market for ${pairs.join(",")}. Find ICT Killzone setups (London/NY). Risk Profile: ${riskProfile}. Return array of TradePlan objects in JSON.`,
      config: { tools: [{ googleSearch: {} }], responseMimeType: "application/json" }
    });
    const signals = JSON.parse(res.text || '[]');
    return signals.map((s: any) => ({
      ...s,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      status: 'ACTIVE'
    }));
  });
}
