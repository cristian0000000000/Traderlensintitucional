
import React, { useState, useEffect } from 'react';
import { User, Globe, ShieldCheck, Zap, Database, Server, Key, Save, Check, ExternalLink, Activity, Wifi, HelpCircle, BookOpen, Layers, TrendingUp, Sliders, Target, ShieldAlert } from 'lucide-react';
import { useApp, LangType } from './App';
import { BrokerConfig } from './types';

const SettingsView: React.FC = () => {
  const { t, brokerConfig, setBrokerConfig, addLog, lang, setLang } = useApp();
  const [activeTab, setActiveTab] = useState<'Corretora' | 'Trailing' | 'Idioma'>('Corretora');
  const [saveStatus, setSaveStatus] = useState<'IDLE' | 'SAVING' | 'SUCCESS'>('IDLE');
  
  const [formData, setFormData] = useState<BrokerConfig>(brokerConfig);

  const handleFieldChange = (field: keyof BrokerConfig, value: any) => {
    // Se mudar para OFF, desativa o AutoTrade automaticamente por segurança
    if (field === 'provider' && value === 'OFF') {
      setFormData(prev => ({ ...prev, provider: value, isAutoTradeEnabled: false }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSaveConfig = () => {
    setSaveStatus('SAVING');
    setTimeout(() => {
      setBrokerConfig(formData);
      setSaveStatus('SUCCESS');
      addLog(`Configurações de rede sincronizadas`, "SUCCESS");
      setTimeout(() => setSaveStatus('IDLE'), 2000);
    }, 1000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-24">
      <header className="px-4 lg:px-0">
        <h2 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-3">
          Kernel<span className="text-emerald-500">.</span>Config
        </h2>
        <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest mt-1">Sincronização de Data-Feed e Execução</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-0">
        <aside className="w-full lg:w-64 space-y-2">
          {[
            { id: 'Corretora', label: 'Conexão Broker', icon: Database },
            { id: 'Trailing', label: 'Algoritmo Saída', icon: TrendingUp },
            { id: 'Idioma', label: 'Preferências', icon: Globe },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center justify-between px-6 py-5 rounded-2xl transition-all ${
                activeTab === item.id ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/10' : 'bg-zinc-900/40 text-zinc-500 border border-zinc-800/30'
              }`}
            >
              <div className="flex items-center gap-4">
                <item.icon size={18} strokeWidth={3} />
                <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>
              </div>
            </button>
          ))}
        </aside>

        <main className="flex-1">
          <div className="glass-card p-8 lg:p-12 rounded-[3.5rem] border-zinc-800/50 bg-black/40 min-h-[500px]">
            {activeTab === 'Corretora' && (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                <div className="border-b border-zinc-900 pb-6">
                   <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Parâmetros de Rede</h3>
                   <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest mt-1">Pareamento com Feed da Corretora</p>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {['METATRADER 5', 'METATRADER 4', 'BINANCE', 'OFF'].map((p) => (
                      <button
                        key={p}
                        onClick={() => handleFieldChange('provider', p as any)}
                        className={`p-6 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                          formData.provider === p 
                            ? (p === 'OFF' ? 'border-zinc-700 bg-zinc-900' : 'border-emerald-500 bg-emerald-500/5') 
                            : 'border-zinc-900 bg-zinc-950/50'
                        }`}
                      >
                        {/* LÓGICA DE PULSO CORRIGIDA: Só pisca se não for OFF */}
                        <div className={`w-3 h-3 rounded-full ${
                          formData.provider === p 
                            ? (p === 'OFF' ? 'bg-zinc-600' : 'bg-emerald-500 animate-pulse') 
                            : 'bg-zinc-800'
                        }`} />
                        <span className={`text-[11px] font-black uppercase tracking-widest ${formData.provider === p ? 'text-white' : 'text-zinc-600'}`}>{p}</span>
                      </button>
                    ))}
                  </div>

                  {formData.provider === 'OFF' && (
                    <div className="p-6 bg-rose-500/5 border border-rose-500/10 rounded-2xl flex items-start gap-4 animate-in fade-in">
                       <ShieldAlert className="text-rose-500 shrink-0" size={18} />
                       <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed">
                         O modo <span className="text-rose-500">OFF</span> desativa a ponte de execução. O TradeLens funcionará apenas como ferramenta de análise (Manual Mode). Suas ordens não serão enviadas para a corretora.
                       </p>
                    </div>
                  )}

                  <div className="p-8 bg-zinc-950/50 rounded-[2.5rem] border border-zinc-900 space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                       <Target size={16} className="text-emerald-500" />
                       <span className="text-[10px] font-black text-white uppercase tracking-widest">Sincronia de Preço (Spread/Slippage)</span>
                    </div>
                    <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest leading-relaxed">
                      Ajuste o offset abaixo para compensar o spread da sua corretora em relação ao feed institucional.
                    </p>
                    <div className="flex items-center gap-6 pt-2">
                       <input 
                         type="range" min="0" max="100" step="1"
                         value={formData.spreadCompensationPips || 0}
                         onChange={(e) => handleFieldChange('spreadCompensationPips', Number(e.target.value))}
                         className="flex-1 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                       />
                       <div className="w-20 text-center px-3 py-2 bg-black border border-zinc-800 rounded-xl">
                          <span className="text-xs font-mono font-black text-emerald-500">+{formData.spreadCompensationPips || 0} pts</span>
                       </div>
                    </div>
                  </div>
                </div>

                {formData.provider !== 'OFF' && (
                  <div className="grid grid-cols-1 gap-6 animate-in fade-in">
                    <div className="space-y-2">
                       <label className="text-[9px] text-zinc-600 font-black uppercase tracking-widest ml-1">Chave de API / Token da Ponte</label>
                       <div className="relative">
                          <Key className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-700" size={16} />
                          <input 
                            type="password" 
                            placeholder="Insira sua API Key"
                            value={formData.apiKey}
                            onChange={(e) => handleFieldChange('apiKey', e.target.value)}
                            className="w-full bg-black border border-zinc-800 rounded-2xl pl-14 pr-6 py-5 text-xs text-white focus:border-emerald-500 outline-none transition-all font-mono" 
                          />
                       </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                       <div className="flex items-center gap-4">
                          <Zap size={20} className="text-emerald-500" />
                          <div>
                             <p className="text-[11px] font-black text-white uppercase tracking-tighter">Auto-Trade Autopilot</p>
                             <p className="text-[8px] text-zinc-500 font-bold uppercase">Execução automática de sinais validados</p>
                          </div>
                       </div>
                       <button 
                        onClick={() => handleFieldChange('isAutoTradeEnabled', !formData.isAutoTradeEnabled)}
                        className={`w-14 h-7 rounded-full relative transition-all ${formData.isAutoTradeEnabled ? 'bg-emerald-500' : 'bg-zinc-800'}`}
                      >
                        <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${formData.isAutoTradeEnabled ? 'left-8' : 'left-1'}`} />
                      </button>
                    </div>
                  </div>
                )}

                <button 
                  onClick={handleSaveConfig}
                  className="w-full py-6 bg-white text-black rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-emerald-400 transition-all flex items-center justify-center gap-3 shadow-2xl"
                >
                  {saveStatus === 'SAVING' ? <Activity className="animate-spin" /> : saveStatus === 'SUCCESS' ? <Check /> : <Save />}
                  {saveStatus === 'SUCCESS' ? 'SINCRONIZADO COM SUCESSO' : 'CONFIRMAR PARÂMETROS'}
                </button>
              </div>
            )}

            {activeTab === 'Trailing' && (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                <div className="border-b border-zinc-900 pb-6">
                   <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Trailing Stop Neural</h3>
                   <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest mt-1">Acompanhamento automático de lucro</p>
                </div>

                <div className="p-8 bg-zinc-950/50 rounded-[2.5rem] border border-zinc-900 space-y-8">
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`p-4 rounded-xl ${formData.trailingStopEnabled ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-500'}`}>
                          <Sliders size={20} strokeWidth={3} />
                        </div>
                        <div>
                          <p className="font-black text-white uppercase text-sm tracking-tighter">Ativar Proteção Móvel</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleFieldChange('trailingStopEnabled', !formData.trailingStopEnabled)}
                        className={`w-14 h-7 rounded-full relative transition-all ${formData.trailingStopEnabled ? 'bg-emerald-500' : 'bg-zinc-800'}`}
                      >
                        <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${formData.trailingStopEnabled ? 'left-8' : 'left-1'}`} />
                      </button>
                   </div>
                </div>
              </div>
            )}

            {activeTab === 'Idioma' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-500 text-center py-20">
                <Globe size={48} className="mx-auto text-zinc-800 mb-4" />
                <div className="flex justify-center gap-4">
                   {['pt', 'en', 'es'].map((l) => (
                     <button 
                       key={l}
                       onClick={() => setLang(l as LangType)}
                       className={`px-8 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest ${lang === l ? 'bg-emerald-500 text-black' : 'bg-zinc-900 text-zinc-500'}`}
                     >
                       {l === 'pt' ? 'Português' : l === 'en' ? 'English' : 'Español'}
                     </button>
                   ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SettingsView;
