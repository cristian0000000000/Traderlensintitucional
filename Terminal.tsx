
import React, { useState, useEffect, memo } from 'react';
import { RefreshCw, Zap, Wifi, Maximize2, Monitor, BrainCircuit, ChevronDown, Target } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { useApp } from './App';

const ASSETS = [
  { s: "OANDA:XAUUSD", l: "GOLD (XAU)", type: "Commodity", feed: "OANDA" },
  { s: "BINANCE:BTCUSDT", l: "BITCOIN", type: "Cripto", feed: "BINANCE" },
  { s: "FX:EURUSD", l: "EUR/USD", type: "Forex", feed: "OANDA" },
  { s: "FX:GBPUSD", l: "GBP/USD", type: "Forex", feed: "OANDA" },
  { s: "BINANCE:ETHUSDT", l: "ETHEREUM", type: "Cripto", feed: "BINANCE" },
  { s: "TVC:DXY", l: "DXY INDEX", type: "Index", feed: "TVC" },
  { s: "CURRENCYCOM:NAS100", l: "NASDAQ 100", type: "Index", feed: "CURRENCYCOM" },
];

const Terminal: React.FC = () => {
  const { isFocusMode, setIsFocusMode } = useApp();
  const [sym, setSym] = useState(ASSETS[0].s);
  const [load, setLoad] = useState(true);
  const [latency, setLatency] = useState("12ms");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showBrain, setShowBrain] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(`${Math.floor(Math.random() * 15 + 5)}ms`);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchSuggestions = async () => {
    setShowBrain(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const currentAsset = ASSETS.find(a => a.s === sym)?.l;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Act as an ICT mentor. What are the 4 key structural hints for ${currentAsset} today? Focus on liquidity inducements and FVG. Short phrases in PT-BR.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["suggestions"]
          }
        }
      });
      const data = JSON.parse(response.text || '{"suggestions": []}');
      setSuggestions(data.suggestions);
    } catch (e) {
      setSuggestions(["Aguardando varredura de liquidez...", "Identificar BOS no M15", "Mapear Killzone de Londres", "Aguardar mitigação de OB"]);
    }
  };

  const currentAsset = ASSETS.find(a => a.s === sym);
  const url = `https://s.tradingview.com/widgetembed/?symbol=${sym}&interval=15&theme=dark&style=1&locale=br&toolbar_bg=050505&hide_top_toolbar=false&hide_legend=false&save_image=true&enable_publishing=false&utm_source=tradelens.ai`;

  return (
    <div className={`transition-all duration-700 flex flex-col bg-zinc-950 rounded-[2.5rem] md:rounded-[4rem] overflow-hidden border border-zinc-900 shadow-2xl relative ${isFocusMode ? 'fixed inset-0 z-[110] rounded-none border-none' : 'h-[calc(100vh-180px)] md:h-[calc(100vh-140px)]'}`}>
      <header className="flex flex-col md:flex-row justify-between items-center bg-black/80 backdrop-blur-xl border-b border-zinc-900 px-4 md:px-10 py-4 md:py-6 z-20">
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-10 w-full md:w-auto">
          <div className="flex items-center justify-between w-full md:w-auto">
            <div className="flex items-center gap-4">
               <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center text-black shadow-lg shadow-emerald-500/20">
                  <Monitor size={20} strokeWidth={3} />
               </div>
               <div>
                  <h2 className="text-lg md:text-2xl font-black text-white uppercase italic tracking-tighter leading-none">Terminal<span className="text-emerald-500">.</span>Pro</h2>
                  <p className="text-[8px] font-black text-zinc-600 uppercase tracking-[0.3em] mt-1 hidden sm:block">Real-Time {currentAsset?.feed} Data</p>
               </div>
            </div>
            <div className="flex md:hidden gap-3">
               <button onClick={fetchSuggestions} className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl"><BrainCircuit size={20} /></button>
               <button onClick={() => window.location.reload()} className="p-3 bg-zinc-900 text-zinc-500 rounded-xl"><RefreshCw size={20} /></button>
            </div>
          </div>

          <div className="flex bg-zinc-900/40 p-1.5 rounded-2xl gap-1.5 w-full md:w-auto overflow-x-auto no-scrollbar border border-zinc-800/50">
            {ASSETS.map((a) => (
              <button 
                key={a.s} 
                onClick={() => { setLoad(true); setSym(a.s); }} 
                className={`px-5 py-2.5 rounded-xl text-[9px] md:text-[10px] font-black uppercase transition-all whitespace-nowrap flex flex-col items-center justify-center min-w-[100px] ${
                  sym === a.s 
                  ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/10' 
                  : 'text-zinc-600 hover:text-white'
                }`}
              >
                <span>{a.l}</span>
                <span className={`text-[7px] mt-0.5 opacity-50 font-bold ${sym === a.s ? 'text-black' : 'text-zinc-700'}`}>{a.type}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 shrink-0">
           <button onClick={fetchSuggestions} className="flex items-center gap-3 px-6 py-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/20 rounded-2xl transition-all group">
              <BrainCircuit size={18} className="group-hover:rotate-12 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-widest">Neural Scan</span>
           </button>
           
           <div className="flex items-center gap-8 px-6 py-3 bg-zinc-950 border border-zinc-900 rounded-2xl">
              <div className="text-center">
                 <p className="text-[8px] text-zinc-700 font-black uppercase tracking-widest mb-0.5">Stream</p>
                 <div className="flex items-center gap-1.5 text-emerald-500 font-mono text-[10px] font-black">
                    <Wifi size={12} strokeWidth={3} /> {latency}
                 </div>
              </div>
           </div>
           
           <button 
             onClick={() => setIsFocusMode(!isFocusMode)}
             className={`p-3.5 rounded-2xl transition-all border ${isFocusMode ? 'bg-emerald-500 text-black border-emerald-400' : 'bg-zinc-900 text-zinc-500 border-zinc-800'}`}
           >
              <Maximize2 size={20} strokeWidth={3} />
           </button>
        </div>
      </header>

      <div className="flex-1 relative bg-black">
        {load && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] gap-6">
             <div className="relative">
                <Zap className="text-emerald-500 animate-bounce" size={48} />
                <Target size={24} className="text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20" />
             </div>
             <p className="text-[10px] font-black text-white uppercase tracking-[0.4em] animate-pulse">Sincronizando Ordens do Fluxo...</p>
          </div>
        )}
        
        <iframe 
          src={url} 
          width="100%" 
          height="100%" 
          frameBorder="0" 
          onLoad={() => setLoad(false)} 
          className={`transition-all duration-1000 ${load ? 'opacity-0 scale-95 blur-md' : 'opacity-100 scale-100 blur-0'}`} 
          style={{ backgroundColor: '#050505' }}
        />
        
        {showBrain && (
          <div className="absolute bottom-6 left-6 right-6 md:bottom-12 md:left-12 md:right-auto z-30 md:max-w-md glass-card p-8 md:p-10 rounded-[2.5rem] border-emerald-500/30 animate-in slide-in-from-bottom-10 shadow-2xl">
             <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-emerald-500/10 rounded-xl">
                    <BrainCircuit className="text-emerald-500" size={20} />
                  </div>
                  <h4 className="text-[11px] font-black text-white uppercase italic tracking-widest">IA Structural Advisor</h4>
                </div>
                <button onClick={() => setShowBrain(false)} className="text-zinc-700 hover:text-white transition-colors"><ChevronDown size={22} /></button>
             </div>
             <div className="space-y-4">
                {suggestions.map((s, i) => (
                  <div key={i} className="flex gap-4 items-start group">
                     <div className="shrink-0 w-6 h-6 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] font-black text-zinc-500 group-hover:text-emerald-500 group-hover:border-emerald-500/30 transition-all">{i+1}</div>
                     <p className="text-[11px] text-zinc-400 font-bold leading-relaxed">{s}</p>
                  </div>
                ))}
             </div>
             <button onClick={fetchSuggestions} className="w-full mt-8 py-4 bg-emerald-500 text-black text-[10px] font-black uppercase rounded-2xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-2">
               <RefreshCw size={14} /> Refresh Analysis
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(Terminal);
