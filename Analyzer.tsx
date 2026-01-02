import React, { useState, useRef, useEffect } from 'react';
// Fix: Add Activity to imports
import { 
  Loader2, Target, BrainCircuit, Wallet, Scale, Layers, ChevronRight, Save, Crosshair, 
  ArrowUpRight, ArrowDownRight, XCircle, Timer, AlertTriangle, ShieldCheck, Activity 
} from 'lucide-react';
import { analyzeNeuralConfluence, compressImage } from './geminiService';
import { JournalEntry } from './types';

const Analyzer: React.FC<{ onSave: (e: JournalEntry) => void }> = ({ onSave }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState(1000);
  const [risk, setRisk] = useState(1);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    
    try {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const base64Raw = (ev.target?.result as string).split(',')[1];
        // Compressão antes do envio para otimizar API
        const base64 = await compressImage(ev.target?.result as string);
        
        try {
          const data = await analyzeNeuralConfluence(base64, balance, risk);
          setResult({ ...data, imageUrl: ev.target?.result });
        } catch (err: any) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("Erro ao processar imagem.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-24 animate-in fade-in duration-700 px-4 lg:px-0">
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div>
          <h2 className="text-4xl md:text-8xl font-black text-white italic tracking-tighter uppercase leading-none">
            SMC<span className="text-emerald-500">.</span>Scanner
          </h2>
          <p className="text-[10px] text-zinc-600 font-black uppercase tracking-[0.4em] mt-3">Análise Neuronal de Alta Frequência</p>
        </div>
        
        <div className="flex gap-3 glass-card p-6 rounded-[2.5rem] border-zinc-900 bg-black/40 w-full lg:w-auto">
          <div className="flex-1 lg:w-32">
            <label className="text-[8px] text-zinc-700 font-black uppercase block mb-2 tracking-widest">Capital Base</label>
            <input 
              type="number" 
              value={balance} 
              onChange={e => setBalance(Number(e.target.value))} 
              className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-xs font-mono font-black text-emerald-500 outline-none focus:border-emerald-500/50 transition-all" 
            />
          </div>
          <div className="flex-1 lg:w-24">
            <label className="text-[8px] text-zinc-700 font-black uppercase block mb-2 tracking-widest">Risco %</label>
            <input 
              type="number" 
              value={risk} 
              onChange={e => setRisk(Number(e.target.value))} 
              className="w-full bg-black border border-zinc-800 rounded-xl px-4 py-3 text-xs font-mono font-black text-rose-500 outline-none focus:border-rose-500/50 transition-all" 
            />
          </div>
        </div>
      </header>

      {!result && !loading ? (
        <div 
          onClick={() => fileRef.current?.click()} 
          className="glass-card p-20 md:p-40 rounded-[4rem] border-dashed border-zinc-800 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500/40 hover:bg-emerald-500/[0.02] transition-all bg-black/20 group relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity bg-emerald-500 blur-[100px] pointer-events-none" />
          <Layers size={48} md:size={64} className="text-zinc-800 group-hover:text-emerald-500 transition-all mb-8 group-hover:scale-110" />
          <h3 className="text-2xl md:text-4xl font-black text-white italic uppercase tracking-tighter">Enviar Evidência Gráfica</h3>
          <p className="text-[10px] text-zinc-700 font-black uppercase tracking-[0.4em] mt-3">Screenshot do Terminal (SMC/ICT Analysis)</p>
          <input type="file" fileRef={fileRef} onChange={handleFile} className="hidden" accept="image/*" />
        </div>
      ) : loading ? (
        <div className="glass-card p-20 md:p-40 rounded-[4rem] border-zinc-900 flex flex-col items-center justify-center space-y-8 bg-black/40">
          <div className="relative">
             <Loader2 size={64} className="text-emerald-500 animate-spin" />
             <BrainCircuit size={24} className="text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-[11px] text-zinc-500 font-black uppercase tracking-[0.5em] animate-pulse">Computando Matriz de Liquidez...</p>
        </div>
      ) : result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12 animate-in slide-in-from-bottom-10 duration-700">
          <div className="lg:col-span-2 space-y-8">
            <div className="glass-card rounded-[3.5rem] p-10 md:p-16 border-zinc-900 bg-black/60 relative overflow-hidden">
               <div className="flex flex-col md:flex-row justify-between items-start gap-10">
                  <div className="flex items-center gap-8">
                    <img 
                      src={result.imageUrl} 
                      className="w-24 h-24 md:w-32 md:h-32 rounded-[2rem] object-cover border border-zinc-900 shadow-2xl opacity-80 hover:opacity-100 transition-opacity cursor-zoom-in" 
                    />
                    <div>
                      <h3 className="text-5xl md:text-8xl font-black text-white italic uppercase leading-none tracking-tighter">{result.pair}</h3>
                      <div className={`mt-4 px-5 py-2 rounded-xl text-[10px] font-black uppercase inline-flex items-center gap-3 ${result.bias === 'BULLISH' ? 'bg-emerald-500 text-black' : 'bg-rose-500 text-black'}`}>
                         <Activity size={14} /> {result.bias} SETUP
                      </div>
                    </div>
                  </div>
                  <div className="text-left md:text-right w-full md:w-auto">
                    <p className="text-[10px] text-zinc-700 font-black uppercase tracking-widest">Neural Confidence</p>
                    <p className="text-5xl md:text-8xl font-black text-white italic">{result.confidenceScore}%</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-12 pt-12 border-t border-zinc-900">
                  <div className="bg-zinc-950/80 p-8 rounded-[2.5rem] border border-zinc-900 hover:border-emerald-500/20 transition-all">
                     <label className="text-[9px] text-emerald-500 font-black uppercase block mb-3 tracking-widest flex items-center gap-2">
                        <Target size={12} /> Execution Zone (POI)
                     </label>
                     <p className="text-3xl md:text-5xl font-mono font-black text-white tracking-tighter">{result.entry}</p>
                  </div>
                  <div className="bg-zinc-950/80 p-8 rounded-[2.5rem] border border-zinc-900 hover:border-rose-500/20 transition-all">
                     <label className="text-[9px] text-rose-500 font-black uppercase block mb-3 tracking-widest flex items-center gap-2">
                        <ShieldCheck size={12} /> Invalidation (SL)
                     </label>
                     <p className="text-3xl md:text-5xl font-mono font-black text-rose-500 tracking-tighter">{result.stopLoss}</p>
                  </div>
               </div>

               <div className="mt-12 space-y-4">
                  <h4 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest flex items-center gap-3">
                     <BrainCircuit size={16} className="text-emerald-500" /> Neural Reasoning Matrix
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     {result.reasoning.map((r: string, i: number) => (
                       <div key={i} className="flex items-start gap-4 p-4 bg-zinc-900/30 rounded-2xl border border-zinc-800">
                          <div className="shrink-0 w-6 h-6 rounded-lg bg-emerald-500/10 flex items-center justify-center text-[10px] font-black text-emerald-500 italic">
                             {i + 1}
                          </div>
                          <p className="text-[11px] text-zinc-400 font-bold leading-relaxed">{r}</p>
                       </div>
                     ))}
                  </div>
               </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card p-10 rounded-[3.5rem] border-zinc-900 bg-black/40 space-y-10 h-fit sticky top-10">
               <div className="flex items-center gap-4 border-b border-zinc-900 pb-8">
                  <div className="p-3 bg-emerald-500 rounded-2xl">
                     <Crosshair size={24} className="text-black" />
                  </div>
                  <h4 className="text-sm font-black text-white uppercase tracking-widest italic">Order Execution</h4>
               </div>

               <div className="space-y-8">
                  <div>
                    <p className="text-[10px] text-zinc-700 font-black uppercase mb-2 tracking-widest">Recommended Lot</p>
                    <p className="text-5xl md:text-6xl font-mono font-black text-white italic tracking-tighter">
                       {result.riskMetrics?.recommendedLot || '0.01'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                     <div>
                        <p className="text-[9px] text-zinc-500 font-black uppercase tracking-widest mb-1">Setup Quality</p>
                        <p className="text-2xl font-black text-emerald-500 italic">GRADE {result.riskMetrics?.setupGrade}</p>
                     </div>
                     <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-black font-black italic">
                        {result.riskMetrics?.setupGrade}
                     </div>
                  </div>
               </div>

               <div className="space-y-4 pt-6">
                  <button 
                    onClick={() => { onSave(result); alert('Sincronizado com o Ledger!'); window.location.hash = '#/journal'; }} 
                    className="w-full py-6 bg-emerald-500 text-black font-black text-[12px] uppercase rounded-[2rem] flex items-center justify-center gap-4 shadow-2xl hover:bg-emerald-400 transition-all active:scale-95"
                  >
                    <Save size={18} strokeWidth={3} /> Commit to Ledger
                  </button>
                  <button 
                    onClick={() => setResult(null)} 
                    className="w-full py-4 text-zinc-600 font-black text-[10px] uppercase hover:text-white transition-all flex items-center justify-center gap-2"
                  >
                    <XCircle size={14} /> Discard & Retake
                  </button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Analyzer;