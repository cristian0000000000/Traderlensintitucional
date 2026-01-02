
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Zap, BellRing, Copy, Check, TrendingUp, TrendingDown, 
  RefreshCw, Filter, Play, Pause, MousePointer2, Clock, Radio, Flame, AlertTriangle, Wind, ZapOff,
  Activity
} from 'lucide-react';
import { fetchLivePrices } from './geminiService';

interface Signal {
  id: string;
  pair: string;
  bias: 'BUY' | 'SELL';
  entry: string;
  sl: string;
  tp: string;
  confidence: number;
  marketHeat: number;
  volatility: 'LOW' | 'NORMAL' | 'EXTREME';
  time: string;
  status: 'ACTIVE' | 'WON' | 'LOST' | 'PENDING';
  result?: string;
}

const INITIAL_SIGNALS: Signal[] = [
  { id: '1', pair: 'XAUUSD', bias: 'BUY', entry: '2645.55', sl: '2636.00', tp: '2685.00', confidence: 89, marketHeat: 95, volatility: 'EXTREME', time: '10:45', status: 'ACTIVE' },
  { id: '2', pair: 'BTCUSDT', bias: 'SELL', entry: '87463.5', sl: '88100.0', tp: '85500.0', confidence: 92, marketHeat: 98, volatility: 'NORMAL', time: '11:20', status: 'ACTIVE' },
  { id: '3', pair: 'GBPUSD', bias: 'SELL', entry: '1.26845', sl: '1.27150', tp: '1.26100', confidence: 85, marketHeat: 45, volatility: 'LOW', time: '11:05', status: 'ACTIVE' },
  { id: '4', pair: 'EURUSD', bias: 'BUY', entry: '1.08451', sl: '1.08200', tp: '1.09100', confidence: 78, marketHeat: 20, volatility: 'LOW', time: '09:15', status: 'WON', result: '+65 pips' },
];

const VolatilityBadge: React.FC<{ level: Signal['volatility'] }> = ({ level }) => {
  const configs = {
    LOW: { color: 'text-cyan-400', bg: 'bg-cyan-500/10', icon: Wind, label: 'Baixa' },
    NORMAL: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: Activity, label: 'Normal' },
    EXTREME: { color: 'text-rose-400', bg: 'bg-rose-500/10', icon: AlertTriangle, label: 'Extrema' },
  };

  const config = configs[level];
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${config.bg} border border-white/5`}>
      <Icon size={12} className={config.color} />
      <span className={`text-[8px] font-black uppercase tracking-widest ${config.color}`}>Vol. {config.label}</span>
    </div>
  );
};

const SignalsFeed: React.FC = () => {
  const [signals, setSignals] = useState<Signal[]>(INITIAL_SIGNALS);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [statusFilter, setStatusFilter] = useState<'ALL' | Signal['status']>('ALL');
  const [biasFilter, setBiasFilter] = useState<'ALL' | Signal['bias']>('ALL');

  useEffect(() => {
    if (isScanning) {
      const interval = setInterval(() => syncPrices(), 30000);
      return () => clearInterval(interval);
    }
  }, [isScanning]);

  const syncPrices = async () => {
    setIsSyncing(true);
    try {
      const livePrices = await fetchLivePrices(signals.map(s => s.pair));
      setSignals(prev => prev.map(sig => (livePrices[sig.pair] && sig.status === 'ACTIVE') ? { ...sig, entry: livePrices[sig.pair].toString() } : sig));
    } catch (e) { console.error(e); } finally { setIsSyncing(false); }
  };

  const filteredSignals = useMemo(() => {
    return signals.filter(signal => (statusFilter === 'ALL' || signal.status === statusFilter) && (biasFilter === 'ALL' || signal.bias === biasFilter));
  }, [signals, statusFilter, biasFilter]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20 px-4 lg:px-0">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-zinc-950/40 p-8 rounded-[2.5rem] border border-zinc-900">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-emerald-500 rounded-2xl shadow-lg shadow-emerald-500/20">
            <Radio className="text-black animate-pulse" size={28} />
          </div>
          <div>
            <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">Radar Sinais<span className="text-emerald-500">.</span>IA</h2>
            <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] mt-2">Conectado ao Fluxo Institucional</p>
          </div>
        </div>

        <div className="flex gap-4 w-full lg:w-auto">
           <button onClick={() => setIsScanning(!isScanning)} className={`flex-1 lg:flex-none px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-3 transition-all ${isScanning ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-zinc-900 text-zinc-500 border border-zinc-800'}`}>
             {isScanning ? <Pause size={14} /> : <Play size={14} />}
             {isScanning ? 'SCANNER ATIVO' : 'SCANNER OFF'}
           </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {filteredSignals.map((signal) => {
          const isBuy = signal.bias === 'BUY';
          return (
            <div key={signal.id} className={`glass-card rounded-[3rem] p-8 lg:p-10 border-2 transition-all relative overflow-hidden ${isBuy ? 'hover:border-emerald-500/40 border-emerald-500/10' : 'hover:border-rose-500/40 border-rose-500/10'}`}>
              <div className="flex flex-col xl:flex-row gap-8 items-start xl:items-center relative z-10">
                <div className="min-w-[200px] space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl font-black text-white italic tracking-tighter uppercase">{signal.pair}</span>
                    <VolatilityBadge level={signal.volatility} />
                  </div>
                  <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 ${isBuy ? 'bg-emerald-500 text-black' : 'bg-rose-500 text-black'}`}>
                    {isBuy ? <TrendingUp size={14} /> : <TrendingDown size={14} />} {isBuy ? 'BUY' : 'SELL'}
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
                  <div onClick={() => handleCopy(signal.id + 'en', signal.entry)} className="p-6 bg-zinc-900/40 rounded-2xl border border-zinc-800/60 cursor-pointer hover:border-zinc-500 transition-all">
                    <span className="text-[8px] text-zinc-600 font-black uppercase block mb-2 tracking-widest">Entrada</span>
                    <span className="text-2xl font-mono font-black text-white">{signal.entry}</span>
                  </div>
                  <div onClick={() => handleCopy(signal.id + 'sl', signal.sl)} className="p-6 bg-rose-500/5 rounded-2xl border border-rose-500/20 cursor-pointer hover:border-rose-500 transition-all">
                    <span className="text-[8px] text-rose-500/60 font-black uppercase block mb-2 tracking-widest">Stop Loss</span>
                    <span className="text-2xl font-mono font-black text-rose-500">{signal.sl}</span>
                  </div>
                  <div onClick={() => handleCopy(signal.id + 'tp', signal.tp)} className="p-6 bg-emerald-500/5 rounded-2xl border border-emerald-500/20 cursor-pointer hover:border-emerald-500 transition-all">
                    <span className="text-[8px] text-emerald-500/60 font-black uppercase block mb-2 tracking-widest">Take Profit</span>
                    <span className="text-2xl font-mono font-black text-emerald-500">{signal.tp}</span>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-[8px] text-zinc-500 font-black uppercase mb-1">Score IA</p>
                    <p className="text-xl font-black text-white">{signal.confidence}%</p>
                  </div>
                  <button onClick={() => handleCopy(signal.id + 'full', signal.pair + ' ' + signal.bias)} className="p-5 bg-white text-black rounded-2xl hover:bg-emerald-400 transition-all">
                    <MousePointer2 size={20} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SignalsFeed;
