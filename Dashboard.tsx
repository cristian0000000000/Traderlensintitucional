
import React, { useMemo, useState, useEffect, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, Gem, Loader2, Info, Flame, Zap, BarChart3, WifiOff, RefreshCcw, ArrowUpRight, ArrowDownRight, Target, Activity, Globe
} from 'lucide-react';
import { getMarketPulse, getNeuralSignals } from './geminiService';
import { useApp } from './App';

const Dashboard: React.FC<{ journal?: any[] }> = ({ journal = [] }) => {
  const navigate = useNavigate();
  const { riskProfile } = useApp();
  const [pulse, setPulse] = useState({ heat: 50, sentiment: 'Estável', fearGreed: 50, newsSummary: 'Sincronizando com o Hub Global...' });
  const [signals, setSignals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [p, s] = await Promise.all([
          getMarketPulse(),
          getNeuralSignals(["XAUUSD", "BTCUSDT"], riskProfile)
        ]);
        setPulse(p);
        setSignals(s);
      } catch (e) {
        console.error("Dashboard Sync Error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [riskProfile]);

  const stats = useMemo(() => {
    const wins = journal.filter(e => e.status === 'WON').length;
    return { 
      wr: journal.length > 0 ? (wins / journal.length * 100).toFixed(1) : "0.0", 
      total: journal.length 
    };
  }, [journal]);

  return (
    <div className="space-y-6 md:space-y-10 animate-in fade-in duration-700 pb-24 max-w-7xl mx-auto">
      {/* Header Quant */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-4xl md:text-7xl font-black text-white italic tracking-tighter uppercase leading-none">
            Neural<span className="text-emerald-500">.</span>Pulse
          </h2>
          <div className="flex items-center gap-4 mt-3">
             <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-lg">
                <Globe size={12} className="text-emerald-500 animate-spin-slow" />
                <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Global Data Feed Active</span>
             </div>
             <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.4em]">Algorithmic Execution Interface</p>
          </div>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="glass-card p-6 md:p-8 rounded-[2rem] border-zinc-900 bg-black/40">
          <p className="text-[9px] text-zinc-600 font-black uppercase mb-3 tracking-widest">Performance</p>
          <div className="flex items-end justify-between">
            <h4 className="text-3xl md:text-5xl font-black text-white italic">{stats.wr}%</h4>
            <div className="text-emerald-500 mb-1"><ArrowUpRight size={24} /></div>
          </div>
          <p className="text-[8px] text-emerald-500/50 font-black uppercase mt-2">Win Rate Histórico</p>
        </div>

        <div className="glass-card p-6 md:p-8 rounded-[2rem] border-zinc-900 bg-black/40">
          <p className="text-[9px] text-zinc-600 font-black uppercase mb-3 tracking-widest">Fear & Greed</p>
          <div className="flex items-end justify-between">
            <h4 className="text-3xl md:text-5xl font-black text-white italic">{pulse.fearGreed}</h4>
            <div className={`p-2 rounded-lg ${pulse.fearGreed > 50 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
              <Flame size={20} className={pulse.fearGreed > 70 ? 'animate-pulse' : ''} />
            </div>
          </div>
          <div className="w-full h-1 bg-zinc-900 rounded-full mt-4 overflow-hidden">
             <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${pulse.fearGreed}%` }} />
          </div>
        </div>

        <div className="lg:col-span-2 glass-card p-6 md:p-8 rounded-[2rem] border-zinc-900 bg-black/40 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-4">
             <Activity size={16} className="text-emerald-500" />
             <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest">Macro Intelligence Briefing</p>
          </div>
          <p className="text-sm md:text-lg text-zinc-300 font-medium italic leading-relaxed">
            "{pulse.newsSummary}"
          </p>
        </div>
      </div>

      {/* Main Signal Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-[3rem] md:rounded-[4rem] p-10 md:p-16 border-zinc-900 bg-gradient-to-br from-zinc-950 to-black min-h-[350px] flex flex-col justify-center relative overflow-hidden group">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5 pointer-events-none">
              <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500 blur-[150px] rounded-full" />
            </div>
            
            {loading ? (
              <div className="flex flex-col items-center gap-6">
                <Loader2 size={48} className="text-emerald-500 animate-spin" />
                <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.5em] animate-pulse">Sincronizando Ordens do Fluxo...</p>
              </div>
            ) : signals.length > 0 ? (
              <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="text-center md:text-left">
                  <span className="text-[11px] text-emerald-500 font-black uppercase tracking-[0.3em] mb-4 block">Setup de Alta Probabilidade</span>
                  <h3 className="text-6xl md:text-9xl font-black text-white italic uppercase tracking-tighter leading-none">{signals[0].pair}</h3>
                  <div className={`mt-6 px-6 py-2 rounded-2xl text-[11px] font-black uppercase inline-flex items-center gap-3 ${signals[0].bias === 'BULLISH' ? 'bg-emerald-500 text-black' : 'bg-rose-500 text-black'}`}>
                    {signals[0].bias} FLOW DETECTED
                  </div>
                </div>
                <button 
                  onClick={() => navigate('/signals')}
                  className="p-10 md:p-14 bg-white text-black rounded-[3rem] shadow-2xl hover:scale-105 active:scale-95 transition-all group"
                >
                  <Target size={40} className="group-hover:rotate-45 transition-transform duration-500" />
                </button>
              </div>
            ) : (
              <div className="text-center opacity-20 italic">Aguardando gatilhos de liquidez...</div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-10 rounded-[3rem] border-zinc-900 bg-black/40 h-full flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-6 border-b border-zinc-900">
                <BarChart3 size={20} className="text-emerald-500" />
                <h4 className="text-xs font-black text-white uppercase tracking-widest">Risk Management</h4>
              </div>
              
              <div className="space-y-4">
                 <div className="p-5 bg-zinc-900/40 rounded-2xl border border-zinc-800">
                    <p className="text-[8px] text-zinc-600 font-black uppercase mb-2">Bias Institucional</p>
                    <p className="text-2xl font-black text-white italic uppercase">Neutral / Waiting</p>
                 </div>
                 <div className="p-5 bg-zinc-900/40 rounded-2xl border border-zinc-800">
                    <p className="text-[8px] text-zinc-600 font-black uppercase mb-2">Frequência HFT</p>
                    <p className="text-2xl font-black text-emerald-500 italic uppercase tracking-tighter">Low Volatility</p>
                 </div>
              </div>
            </div>

            <button 
              onClick={() => navigate('/analyzer')}
              className="w-full py-6 bg-emerald-500 text-black rounded-[2rem] font-black text-[11px] uppercase shadow-2xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-3 mt-8"
            >
              <Zap size={16} fill="currentColor" /> Iniciar Scanner Neural
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default memo(Dashboard);
