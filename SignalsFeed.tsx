
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Radio, Play, Pause, TrendingUp, TrendingDown, 
  Activity, AlertTriangle, Wind, 
  Loader2, Zap, Copy, Check, ShieldCheck, Search,
  Clock, Target, Layers, Timer, Globe, Flame
} from 'lucide-react';
import { getNeuralSignals } from './geminiService';
import { useApp } from './App';
import { TradePlan } from './types';

const MONITOR_PAIRS = ["XAUUSD", "EURUSD", "GBPUSD", "BTCUSDT", "NAS100"];

const VolatilityBadge = ({ score }: { score: number }) => {
  const getLevel = () => {
    if (score > 85) return { label: 'HYPER V3', color: 'text-rose-500', bg: 'bg-rose-500/10', icon: Flame, shadow: 'shadow-rose-500/20' };
    if (score > 70) return { label: 'ACTIVE V2', color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: Activity, shadow: 'shadow-emerald-500/20' };
    return { label: 'LITE V1', color: 'text-cyan-500', bg: 'bg-cyan-500/10', icon: Wind, shadow: 'shadow-cyan-500/20' };
  };

  const config = getLevel();
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-2 px-3 py-1 rounded-full border border-white/5 ${config.bg} ${config.shadow} transition-all`}>
      <Icon size={12} className={config.color} />
      <span className={`text-[9px] font-black uppercase tracking-widest ${config.color}`}>
        {config.label}
      </span>
    </div>
  );
};

const KillzoneTimer = () => {
  const [timeInfo, setTimeInfo] = useState({ label: 'FORA DE SESSÃO', remaining: '--:--:--', active: false });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const h = now.getUTCHours();
      const m = now.getUTCMinutes();
      const s = now.getUTCSeconds();
      
      let targetH = -1;
      let label = 'FORA DE SESSÃO';
      let active = false;

      if (h >= 7 && h < 10) { label = 'LONDON KZ'; targetH = 10; active = true; }
      else if (h >= 12 && h < 15) { label = 'NEW YORK KZ'; targetH = 15; active = true; }
      else if (h >= 0 && h < 6) { label = 'ASIA SESSION'; targetH = 6; active = true; }
      else if (h < 7) { label = 'PRÓX: LONDON'; targetH = 7; }
      else if (h < 12) { label = 'PRÓX: NY'; targetH = 12; }
      else { label = 'PRÓX: ASIA'; targetH = 24; }

      const diffS = (targetH * 3600) - (h * 3600 + m * 60 + s);
      const rh = Math.floor(diffS / 3600);
      const rm = Math.floor((diffS % 3600) / 60);
      const rs = diffS % 60;

      setTimeInfo({
        label,
        active,
        remaining: `${rh.toString().padStart(2, '0')}:${rm.toString().padStart(2, '0')}:${rs.toString().padStart(2, '0')}`
      });
    };

    const timer = setInterval(update, 1000);
    update();
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`flex items-center gap-4 px-6 py-3 rounded-2xl border transition-all ${timeInfo.active ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-zinc-900/50 border-zinc-800'}`}>
      <div className="flex flex-col">
        <span className={`text-[8px] font-black uppercase tracking-widest ${timeInfo.active ? 'text-emerald-500' : 'text-zinc-500'}`}>
          {timeInfo.label}
        </span>
        <span className="text-sm font-mono font-black text-white tracking-tighter">
          {timeInfo.remaining}
        </span>
      </div>
      <Timer size={18} className={timeInfo.active ? 'text-emerald-500 animate-pulse' : 'text-zinc-700'} />
    </div>
  );
};

const SignalsFeed: React.FC = () => {
  const { riskProfile } = useApp();
  const [signals, setSignals] = useState<TradePlan[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const performScan = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getNeuralSignals(MONITOR_PAIRS, riskProfile);
      setSignals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [riskProfile]);

  useEffect(() => {
    if (isScanning) {
      performScan();
      const interval = setInterval(performScan, 300000); 
      return () => clearInterval(interval);
    }
  }, [isScanning, performScan]);

  const handleCopy = (id: string, text: string) => {
    if (!text || text === "0") return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-24 px-4 lg:px-0">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 bg-zinc-950/40 p-10 rounded-[3rem] border border-zinc-900 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
          <Zap size={150} className="text-emerald-500" />
        </div>
        
        <div className="flex items-center gap-8 relative z-10">
          <div className="p-6 bg-emerald-500 rounded-[2rem] shadow-2xl shadow-emerald-500/20">
            <Radio className="text-black animate-pulse" size={32} strokeWidth={3} />
          </div>
          <div>
            <h2 className="text-5xl font-black text-white italic tracking-tighter uppercase leading-none">Auto FX<span className="text-emerald-500">.</span>Quant</h2>
            <div className="flex items-center gap-4 mt-3">
               <p className="text-[11px] text-zinc-500 font-black uppercase tracking-[0.4em]">Neural SMC Engine Pro</p>
               <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
               <KillzoneTimer />
            </div>
          </div>
        </div>

        <div className="flex gap-4 w-full lg:w-auto relative z-10">
           <button 
             onClick={() => setIsScanning(!isScanning)} 
             className={`flex-1 lg:flex-none px-10 py-5 rounded-[2rem] font-black uppercase text-[11px] tracking-[0.2em] transition-all flex items-center justify-center gap-4 ${isScanning ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'bg-zinc-900 text-zinc-500 border border-zinc-800 hover:border-zinc-600'}`}
           >
             {isScanning ? <Pause size={18} strokeWidth={3} /> : <Play size={18} strokeWidth={3} fill="currentColor" />}
             {isScanning ? 'Scanner Live' : 'Iniciar Scanner'}
           </button>
           
           <button 
             onClick={performScan}
             disabled={loading}
             className="p-5 bg-zinc-900 text-emerald-500 rounded-[2rem] border border-zinc-800 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
           >
             {loading ? <Loader2 size={22} className="animate-spin" /> : <Search size={22} strokeWidth={2.5} />}
           </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8">
        {loading && signals.length === 0 ? (
          <div className="glass-card rounded-[4rem] p-32 flex flex-col items-center justify-center text-center space-y-6">
             <div className="relative">
                <Loader2 size={64} className="text-emerald-500 animate-spin" />
                <Layers size={24} className="text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
             </div>
             <p className="text-[12px] font-black text-zinc-500 uppercase tracking-[0.5em] animate-pulse">Computando Confluências MTF...</p>
          </div>
        ) : signals.length === 0 ? (
          <div className="glass-card rounded-[4rem] p-32 border-dashed border-zinc-800 flex flex-col items-center justify-center text-center space-y-8">
             <div className="w-24 h-24 bg-zinc-900/50 rounded-full flex items-center justify-center text-zinc-700">
                <Radio size={48} strokeWidth={1} />
             </div>
             <div className="space-y-2">
                <p className="text-2xl font-black text-zinc-600 uppercase italic tracking-tighter">Nenhum Padrão Institucional</p>
                <p className="text-[10px] text-zinc-700 font-bold uppercase tracking-widest max-w-sm mx-auto">O algoritmo está aguardando manipulação de liquidez para gerar sinais de alta probabilidade.</p>
             </div>
          </div>
        ) : (
          signals.map((signal) => (
            <div key={signal.id} className={`glass-card rounded-[4rem] p-10 lg:p-14 border-2 transition-all group relative overflow-hidden ${signal.bias === 'BULLISH' ? 'border-emerald-500/10 hover:border-emerald-500/40 shadow-[inset_0_0_100px_rgba(16,185,129,0.03)]' : 'border-rose-500/10 hover:border-rose-500/40 shadow-[inset_0_0_100px_rgba(244,63,94,0.03)]'}`}>
              
              {/* Animated Glow Background */}
              <div className={`absolute -inset-1 opacity-0 group-hover:opacity-10 transition-opacity blur-3xl pointer-events-none ${signal.bias === 'BULLISH' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              
              <div className="absolute top-0 left-0 w-2 h-full bg-current opacity-30" style={{ color: signal.bias === 'BULLISH' ? '#10b981' : '#f43f5e' }} />
              
              <div className="flex flex-col xl:flex-row gap-12 items-start xl:items-center relative z-10">
                <div className="min-w-[280px] space-y-6">
                  <div className="flex items-center gap-5">
                    <span className="text-6xl font-black text-white italic tracking-tighter uppercase">{signal.pair}</span>
                    <div className="space-y-2">
                       <VolatilityBadge score={signal.confidenceScore} />
                       <div className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-[9px] font-black text-zinc-500 uppercase tracking-widest text-center">{signal.killzone}</div>
                    </div>
                  </div>
                  <div className={`px-6 py-4 rounded-2xl text-[12px] font-black uppercase flex items-center justify-center gap-3 w-full ${signal.bias === 'BULLISH' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'bg-rose-500 text-black shadow-lg shadow-rose-500/20'}`}>
                     {signal.bias === 'BULLISH' ? <TrendingUp size={20} strokeWidth={3} /> : <TrendingDown size={20} strokeWidth={3} />} {signal.bias} FLOW
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
                  {[
                    { l: "Execution (POI)", v: signal.entry, k: "en", c: "bg-zinc-900/40 text-white" },
                    { l: "Invalidation (SL)", v: signal.stopLoss, k: "sl", c: "bg-rose-500/5 text-rose-500 border-rose-500/10" },
                    { l: "Target 1 (TP1)", v: signal.takeProfit, k: "tp1", c: "bg-emerald-500/5 text-emerald-500 border-emerald-500/10" },
                    { l: "Target 2 (TP2)", v: signal.takeProfit2, k: "tp2", c: "bg-zinc-950/50 text-white/60", hide: !signal.takeProfit2 },
                    { l: "Target 3 (TP3)", v: signal.takeProfit3, k: "tp3", c: "bg-zinc-950/50 text-white/60", hide: !signal.takeProfit3 }
                  ].filter(x => !x.hide).map((x) => (
                    <div 
                      key={x.k} 
                      onClick={() => handleCopy(signal.id + x.k, x.v?.toString() || "")}
                      className={`p-6 rounded-[2rem] border cursor-pointer hover:scale-[1.03] transition-all flex flex-col justify-center ${x.c}`}
                    >
                      <span className="text-[8px] font-black uppercase block mb-2 tracking-widest opacity-60">{x.l}</span>
                      <span className="text-xl font-mono font-black tracking-tighter flex items-center justify-between">
                        {x.v || "---"}
                        {copiedId === signal.id + x.k ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} className="opacity-20" />}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-8 bg-zinc-950/50 p-8 rounded-[3rem] border border-zinc-900/50 min-w-[240px]">
                   <div className="flex-1 text-center space-y-4">
                      <div>
                        <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">Neural Score</p>
                        <p className="text-4xl font-black text-white italic">{signal.confidenceScore}%</p>
                      </div>
                      <div className="pt-4 border-t border-zinc-900">
                        <p className="text-[9px] text-zinc-600 font-black uppercase mb-1">Lote Sugerido</p>
                        <p className="text-lg font-mono font-black text-emerald-500">{signal.riskMetrics?.recommendedLot || '0.00'}</p>
                      </div>
                   </div>
                   <button className="p-8 bg-white text-black rounded-[2.5rem] hover:bg-emerald-400 hover:scale-110 active:scale-95 transition-all shadow-xl">
                      <Target size={32} strokeWidth={2.5} />
                   </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SignalsFeed;
