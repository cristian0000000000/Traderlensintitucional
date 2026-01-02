
import React from 'react';
import { JournalEntry } from './types';
import { CheckCircle2, XCircle, Clock, Trash2, ExternalLink, Target, Scale } from 'lucide-react';

const Journal: React.FC<{ entries?: JournalEntry[], onUpdate: (e: JournalEntry[]) => void }> = ({ entries = [], onUpdate }) => {
  const toggleStatus = (id: string, current: JournalEntry['status']) => {
    const next: Record<string, JournalEntry['status']> = {
      'PENDING': 'WON',
      'WON': 'LOST',
      'LOST': 'CLOSED',
      'CLOSED': 'PENDING'
    };
    const updated = entries.map(e => e.id === id ? { ...e, status: next[current] } : e);
    onUpdate(updated);
  };

  const deleteEntry = (id: string) => {
    if(confirm('Deseja excluir este registro permanentemente do Ledger Institucional?')) {
      onUpdate(entries.filter(e => e.id !== id));
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-700 pb-24 lg:pb-12">
      <header className="px-4 lg:px-0">
        <h2 className="text-5xl font-black text-white italic tracking-tighter uppercase leading-none">Trading<span className="text-emerald-500">.</span>Ledger</h2>
        <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.4em] mt-2">Arquivo Imutável de Atividade Neural</p>
      </header>

      <div className="grid grid-cols-1 gap-6 px-4 lg:px-0">
        {!entries || entries.length === 0 ? (
          <div className="glass-card p-32 rounded-[4rem] border-dashed border-zinc-800 text-center space-y-6">
            <Clock className="mx-auto text-zinc-900" size={64} strokeWidth={1} />
            <div className="space-y-2">
               <p className="text-2xl font-black text-zinc-700 uppercase italic tracking-tighter">Ledger Vazio</p>
               <p className="text-[10px] text-zinc-800 font-black uppercase tracking-widest">Execute um Scan no SMC Scanner para registrar operações.</p>
            </div>
          </div>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="glass-card p-8 lg:p-10 rounded-[3.5rem] border-zinc-900 hover:border-zinc-700 transition-all flex flex-col lg:flex-row items-center justify-between gap-10 group relative overflow-hidden bg-black/40">
              <div className="flex items-center gap-8 w-full lg:w-auto">
                <div className="w-24 h-24 rounded-[2.5rem] overflow-hidden border border-zinc-900 bg-zinc-950 shrink-0 relative group">
                   <img src={entry.imageUrl} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt={entry.pair} />
                   <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 cursor-pointer">
                      <ExternalLink size={20} className="text-white" />
                   </div>
                </div>
                <div>
                  <h4 className="text-4xl font-black text-white italic uppercase tracking-tighter leading-none">{entry.pair}</h4>
                  <div className="flex items-center gap-3 mt-3">
                     <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-md bg-zinc-950 border border-zinc-900 ${entry.bias === 'BULLISH' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {entry.bias} FLOW
                     </span>
                     <span className="text-[9px] text-zinc-700 font-black uppercase tracking-widest">{new Date(entry.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-12 text-center flex-1 w-full lg:w-auto">
                <div className="space-y-2">
                  <span className="block text-[8px] text-zinc-600 font-black uppercase tracking-widest flex items-center justify-center gap-1">
                     <Target size={10} /> Entrada
                  </span>
                  <span className="text-xl font-mono font-black text-white tracking-tighter">{entry.entry}</span>
                </div>
                <div className="space-y-2">
                  <span className="block text-[8px] text-zinc-600 font-black uppercase tracking-widest flex items-center justify-center gap-1">
                     <Scale size={10} /> R:R Real
                  </span>
                  <span className="text-xl font-mono font-black text-emerald-500 tracking-tighter">1:{entry.riskReward}</span>
                </div>
                <div className="space-y-2">
                  <span className="block text-[8px] text-zinc-600 font-black uppercase tracking-widest">Confidence</span>
                  <span className="text-xl font-mono font-black text-white tracking-tighter">{entry.confidenceScore}%</span>
                </div>
              </div>

              <div className="flex items-center gap-6 w-full lg:w-auto justify-end border-t lg:border-t-0 border-zinc-900 pt-6 lg:pt-0">
                <button 
                  onClick={() => toggleStatus(entry.id, entry.status)}
                  className={`px-8 py-4 rounded-2xl text-[11px] font-black uppercase flex items-center gap-3 transition-all min-w-[140px] justify-center ${
                    entry.status === 'WON' ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/10' :
                    entry.status === 'LOST' ? 'bg-rose-500 text-black' :
                    'bg-zinc-900 text-zinc-500 border border-zinc-800'
                  }`}
                >
                  {entry.status === 'WON' ? <CheckCircle2 size={16} strokeWidth={3} /> : entry.status === 'LOST' ? <XCircle size={16} strokeWidth={3} /> : <Clock size={16} />}
                  {entry.status}
                </button>
                <button onClick={() => deleteEntry(entry.id)} className="p-4 bg-zinc-950 text-zinc-800 hover:text-rose-500 hover:bg-rose-500/5 transition-all rounded-2xl border border-zinc-900">
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default Journal;
