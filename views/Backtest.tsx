
import React, { useState } from 'react';
import { 
  History, Play, ShieldCheck, Zap, Info, Percent, Scale, 
  BarChart3, Fingerprint, Globe, Clock, Target, 
  ArrowUpRight, TrendingUp, Search, ListTree, Activity
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

const FOREX_MAJORS = [
  { value: 'EURUSD', label: 'EUR/USD - Euro' },
  { value: 'GBPUSD', label: 'GBP/USD - Pound' },
  { value: 'USDJPY', label: 'USD/JPY - Yen' },
  { value: 'AUDUSD', label: 'AUD/USD - Aussie' },
  { value: 'USDCAD', label: 'USD/CAD - Loonie' },
  { value: 'USDCHF', label: 'USD/CHF - Swissy' },
  { value: 'NZDUSD', label: 'NZD/USD - Kiwi' },
  { value: 'XAUUSD', label: 'XAU/USD - Gold' },
  { value: 'BTCUSDT', label: 'BTC/USDT - Bitcoin' },
  { value: 'NAS100', label: 'NAS100 - Nasdaq' },
];

const TIMEFRAMES = [
  { value: '1m', label: '1 MIN (SCALPING)' },
  { value: '5m', label: '5 MIN (INTRADAY)' },
  { value: '15m', label: '15 MIN (INTRADAY)' },
  { value: '1h', label: '1 HOUR (SWING)' },
  { value: '4h', label: '4 HOUR (SWING)' },
  { value: '1d', label: 'DAILY (POSITION)' },
];

const Backtest: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [asset, setAsset] = useState('EURUSD');
  const [timeframe, setTimeframe] = useState('15m');
  const [results, setResults] = useState<any>(null);

  const runBacktest = async () => {
    setLoading(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Simule um Backtest Neural detalhado de SMC para o ativo ${asset} no timeframe ${timeframe}. 
        Além das estatísticas, gere uma lista de 5 operações simuladas recentes que ocorreram no histórico.
        Retorne em formato JSON.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              winRate: { type: Type.NUMBER },
              profitFactor: { type: Type.NUMBER },
              drawdown: { type: Type.NUMBER },
              bestSession: { type: Type.STRING },
              verdict: { type: Type.STRING },
              expectation: { type: Type.STRING },
              simulatedTrades: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: ["BUY", "SELL"] },
                    entryPrice: { type: Type.NUMBER },
                    exitPrice: { type: Type.NUMBER },
                    sl: { type: Type.NUMBER },
                    tp: { type: Type.NUMBER },
                    outcome: { type: Type.STRING, enum: ["WIN", "LOSS"] },
                    pips: { type: Type.NUMBER },
                    timestamp: { type: Type.STRING }
                  },
                  required: ["type", "entryPrice", "exitPrice", "outcome", "pips"]
                }
              }
            },
            required: ["winRate", "profitFactor", "drawdown", "bestSession", "verdict", "expectation", "simulatedTrades"]
          }
        }
      });
      
      setResults(JSON.parse(response.text || '{}'));
    } catch (err) {
      console.error("Backtest engine error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700 pb-24 lg:pb-12">
      <header className="flex flex-col gap-2 px-4 lg:px-0">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500 rounded-2xl shadow-lg shadow-emerald-500/20">
            <History size={24} className="text-black" />
          </div>
          <div>
            <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">
              Neural<span className="text-emerald-500">.</span>Backtest
            </h2>
            <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.4em] mt-1 italic">Validação de Algoritmos em Big Data</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 px-4 lg:px-0">
        <aside className="space-y-6">
          <div className="glass-card p-8 rounded-[3rem] border-zinc-800 space-y-8 relative overflow-hidden group">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[9px] text-zinc-500 font-black uppercase ml-1">Asset Node</label>
                <select 
                  value={asset}
                  onChange={(e) => setAsset(e.target.value)}
                  className="w-full bg-black border border-zinc-800 rounded-2xl px-5 py-4 text-[12px] font-black text-white outline-none focus:border-emerald-500 transition-all"
                >
                  {FOREX_MAJORS.map(pair => (
                    <option key={pair.value} value={pair.value}>{pair.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] text-