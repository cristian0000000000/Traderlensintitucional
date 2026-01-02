
import React, { useState } from 'react';
import { History, Play, Zap, ListTree, Activity, ArrowUpRight, ArrowDownRight, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

const Backtest: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [asset, setAsset] = useState('XAUUSD');

  const run = async () => {
    setLoading(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const resp = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Simule um Backtest Neural SMC para ${asset}. IMPORTANTE: Retorne o 'verdict' e 'expectation' estritamente em PORTUGUÊS (PT-BR). Conclua com base na Expectativa Matemática.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              winRate: { type: Type.NUMBER },
              profitFactor: { type: Type.NUMBER },
              expectation: { type: Type.STRING },
              verdict: { type: Type.STRING },
              trades: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: ["BUY", "SELL"] },
                    pips: { type: Type.NUMBER },
                    outcome: { type: Type.STRING, enum: ["WIN", "LOSS"] },
                    timestamp: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });
      setResults(JSON.parse(resp.text || '{}'));
    } catch {
      alert("Erro na simulação.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-24 animate-in fade-in duration-500 px-4 lg:px-0">
      <header className="flex items-center gap-4">
        <div className="p-4 bg-emerald-500 rounded-2xl shadow-xl shadow-emerald-500/20"><History className="text-black" /></div>
        <div>
           <h2 className="text-4xl lg:text-5xl font-black text-white italic uppercase tracking-tighter">Neural<span className="text-emerald-500">.</span>Backtest</h2>
           <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.4em] mt-1 italic">Expectativa Matemática Institucional</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="glass-card p-8 rounded-[3rem] border-zinc-900 space-y-6 h-fit">
           <div className="space-y-2">
              <label className="text-[9px] text-zinc-600 font-black uppercase ml-1">Ativo de Teste</label>
              <select value={asset} onChange={e => setAsset(e.target.value)} className="w-full bg-black border border-zinc-900 rounded-2xl px-6 py-4 text-xs font-black text-white outline-none">
                 <option value="XAUUSD">OURO (XAUUSD)</option>
                 <option value="BTCUSDT">BITCOIN (BTC)</option>
                 <option value="EURUSD">EURO (EURUSD)</option>
                 <option value="NAS100">NASDAQ 100</option>
              </select>
           </div>
           <button onClick={run} disabled={loading} className="w-full py-5 bg-emerald-500 text-black font-black text-[10px] uppercase rounded-[2rem] flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-2xl shadow-emerald-500/10">
              {loading ? <Loader2 className="animate-spin" size={16} /> : <Play size={16} fill="currentColor" />} {loading ? 'Simulando...' : 'Iniciar Backtest'}
           </button>
        </aside>

        <main className="lg:col-span-3 space-y-8">
           {results ? (
             <div className="space-y-8 animate-in slide-in-from-bottom-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="glass-card p-10 rounded-[3rem] border-zinc-900 text-center"><p className="text-[10px] text-zinc-600 font-black uppercase mb-2">Taxa de Acerto</p><p className="text-5xl font-black text-emerald-500 italic">{results.winRate}%</p></div>
                   <div className="glass-card p-10 rounded-[3rem] border-zinc-900 text-center"><p className="text-[10px] text-zinc-600 font-black uppercase mb-2">Fator de Lucro</p><p className="text-5xl font-black text-white italic">{results.profitFactor}</p></div>
                </div>
                <div className="glass-card p-10 lg:p-14 rounded-[4rem] border-zinc-900 space-y-8">
                   <div className="flex justify-between items-center border-b border-zinc-900 pb-6">
                      <div><h3 className="text-2xl font-black text-white italic uppercase">Veredito do Modelo</h3><p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest mt-1">Conclusão Baseada em Expectativa Matemática</p></div>
                      <span className="px-6 py-2 bg-emerald-500 text-black text-[10px] font-black uppercase rounded-xl tracking-widest">{results.expectation}</span>
                   </div>
                   <p className="text-zinc-400 italic text-lg leading-relaxed text-center">"{results.verdict}"</p>
                </div>
                <div className="glass-card rounded-[4rem] border-zinc-900 overflow-hidden">
                   <div className="p-8 border-b border-zinc-900 flex items-center gap-3"><ListTree size={20} className="text-emerald-500" /><h4 className="text-xs font-black text-white uppercase tracking-widest">Execuções Simuladas</h4></div>
                   <div className="divide-y divide-zinc-900">
                      {results.trades?.map((t: any, i: number) => (
                        <div key={i} className="p-8 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                           <div className="flex items-center gap-6">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>{t.type === 'BUY' ? <ArrowUpRight /> : <ArrowDownRight />}</div>
                              <div><p className="text-xs font-black text-white uppercase">{t.type === 'BUY' ? 'COMPRA' : 'VENDA'}</p><p className="text-[9px] text-zinc-600 uppercase font-bold">{t.timestamp}</p></div>
                           </div>
                           <div className="flex items-center gap-8">
                              <p className={`text-sm font-mono font-bold ${t.outcome === 'WIN' ? 'text-emerald-500' : 'text-rose-500'}`}>{t.pips > 0 ? '+' : ''}{t.pips} Pips</p>
                              <div className={`px-4 py-1.5 rounded-lg text-[8px] font-black uppercase flex items-center gap-2 ${t.outcome === 'WIN' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>{t.outcome === 'WIN' ? <CheckCircle2 size={12} /> : <XCircle size={12} />} {t.outcome === 'WIN' ? 'VENCEU' : 'PERDEU'}</div>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
           ) : (
             <div className="h-[500px] glass-card rounded-[4rem] border-dashed border-zinc-800/50 flex flex-col items-center justify-center text-center space-y-6">
                <Activity size={48} className="text-zinc-900" />
                <p className="text-[10px] text-zinc-800 font-black uppercase tracking-widest">Aguardando parâmetros para simulação neural</p>
             </div>
           )}
        </main>
      </div>
    </div>
  );
};
export default Backtest;
