
import React, { useState, useEffect } from 'react';
import { User, Bell, Lock, CreditCard, Shield, CheckCircle2, Phone, Copy, Check, MessageSquare, Globe, BellRing, Smartphone, AlertTriangle, ExternalLink, Fingerprint, ShieldCheck, Zap } from 'lucide-react';
import { useApp } from '../App';

const SettingsView: React.FC = () => {
  const { t } = useApp();
  const [activeTab, setActiveTab] = useState<'Perfil' | 'Notificações' | 'Segurança' | 'Faturamento'>('Perfil');
  const [copied, setCopied] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);

  const pixKey = "31996628999";

  useEffect(() => {
    // Inicialização de estados salvos
    const isPaired = localStorage.getItem('tradelens_biometric_paired') === 'true';
    setBiometricEnabled(isPaired);
    
    if ('Notification' in window) {
      setPushEnabled(Notification.permission === 'granted');
    }
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(pixKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleBiometry = async () => {
    setLoadingAction(true);
    // Simula delay de hardware biométrico
    await new Promise(r => setTimeout(r, 1000));
    
    if (biometricEnabled) {
      localStorage.removeItem('tradelens_biometric_paired');
      setBiometricEnabled(false);
    } else {
      localStorage.setItem('tradelens_biometric_paired', 'true');
      setBiometricEnabled(true);
    }
    setLoadingAction(false);
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) return;
    const permission = await Notification.requestPermission();
    setPushEnabled(permission === 'granted');
  };

  const menuItems = [
    { id: 'Perfil', label: 'Perfil', icon: User },
    { id: 'Notificações', label: 'Notificações', icon: Bell },
    { id: 'Segurança', label: 'Segurança', icon: Lock },
    { id: 'Faturamento', label: 'Faturamento', icon: CreditCard },
  ] as const;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-24 lg:pb-0">
      <header className="px-4 lg:px-0">
        <h2 className="text-4xl font-black tracking-tighter uppercase italic text-white flex items-center gap-3">
          Configurações<span className="text-emerald-500">.</span>Account
        </h2>
        <p className="text-zinc-500 mt-2 font-bold uppercase text-[10px] tracking-[0.3em]">Gerenciamento de Identidade e Segurança Atômica</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar de Navegação */}
        <aside className="w-full lg:w-64 space-y-2 px-4 lg:px-0">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl transition-all duration-300 group ${
                activeTab === item.id 
                ? 'bg-emerald-500 text-black shadow-xl shadow-emerald-500/10' 
                : 'bg-zinc-900/40 text-zinc-500 hover:bg-zinc-800 border border-zinc-800/50'
              }`}
            >
              <div className="flex items-center gap-4">
                <item.icon size={18} strokeWidth={activeTab === item.id ? 3 : 2} />
                <span className="text-[11px] font-black uppercase tracking-widest">{item.label}</span>
              </div>
              {activeTab === item.id && <div className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />}
            </button>
          ))}
        </aside>

        {/* Área de Conteúdo Dinâmico */}
        <main className="flex-1 px-4 lg:px-0 min-h-[500px]">
          <div className="glass-card p-8 lg:p-12 rounded-[3.5rem] border-zinc-800/50 h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Zap size={120} className="text-emerald-500" />
            </div>

            {activeTab === 'Perfil' && (
              <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
                <div className="flex items-center gap-8">
                  <div className="relative group">
                    <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-emerald-900 rounded-[2.5rem] flex items-center justify-center text-4xl font-black text-black italic shadow-2xl">
                      TP
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-zinc-950 p-2 rounded-xl border border-zinc-800 text-emerald-500">
                      <Shield size={14} />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">Trader Pro<span className="text-emerald-500">.</span></h3>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">ID Institucional: TL-0082-ALPHA</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8 border-t border-zinc-900">
                  <div className="space-y-2">
                    <label className="text-[9px] text-zinc-600 font-black uppercase tracking-widest ml-1">Nickname</label>
                    <input type="text" value="Trader Pro" className="w-full bg-black/40 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-white focus:border-emerald-500/50 transition-all outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] text-zinc-600 font-black uppercase tracking-widest ml-1">Email Cadastrado</label>
                    <input type="email" value="trader@tradelens.ai" className="w-full bg-black/40 border border-zinc-800 rounded-2xl px-6 py-4 text-sm text-zinc-500 cursor-not-allowed" disabled />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Notificações' && (
              <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Centro de Alertas</h3>
                
                <div className="space-y-4">
                  <div className="p-8 bg-zinc-950/50 rounded-[2.5rem] border border-zinc-900 flex items-center justify-between group hover:border-emerald-500/20 transition-all">
                    <div className="flex items-center gap-6">
                      <div className="p-4 bg-emerald-500/10 text-emerald-500 rounded-2xl group-hover:scale-110 transition-transform">
                        <Smartphone size={24} />
                      </div>
                      <div>
                        <p className="font-black text-white uppercase text-sm tracking-tighter">Notificações em Tempo Real</p>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase mt-1">Sinais e Alertas de Volatilidade</p>
                      </div>
                    </div>
                    <button 
                      onClick={requestNotificationPermission}
                      className={`w-14 h-7 rounded-full relative transition-all duration-500 ${pushEnabled ? 'bg-emerald-500' : 'bg-zinc-800'}`}
                    >
                      <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all duration-300 ${pushEnabled ? 'left-8' : 'left-1'}`} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Segurança' && (
              <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Blindagem de Conta</h3>
                
                <div className="p-8 bg-zinc-950/50 rounded-[2.5rem] border border-zinc-900 flex items-center justify-between group hover:border-emerald-500/20 transition-all">
                  <div className="flex items-center gap-6">
                    <div className="p-4 bg-emerald-500/10 text-emerald-500 rounded-2xl">
                      <Fingerprint size={24} />
                    </div>
                    <div>
                      <p className="font-black text-white uppercase text-sm tracking-tighter">Acesso Biométrico</p>
                      <p className="text-[10px] text-zinc-500 font-bold uppercase mt-1">TouchID / FaceID para este dispositivo</p>
                    </div>
                  </div>
                  <button 
                    onClick={toggleBiometry}
                    disabled={loadingAction}
                    className={`w-14 h-7 rounded-full relative transition-all duration-500 ${biometricEnabled ? 'bg-emerald-500' : 'bg-zinc-800'} ${loadingAction ? 'opacity-50' : ''}`}
                  >
                    <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all duration-300 ${biometricEnabled ? 'left-8' : 'left-1'}`} />
                  </button>
                </div>

                <div className="bg-emerald-500/5 p-6 rounded-2xl border border-emerald-500/10 flex items-start gap-4">
                  <ShieldCheck className="text-emerald-500 mt-1" size={20} />
                  <p className="text-[10px] text-zinc-400 font-bold uppercase leading-relaxed tracking-widest">
                    A biometria é processada localmente no seu hardware. O TradeLens nunca tem acesso aos seus dados físicos, apenas recebe a confirmação de autenticidade do seu SO.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'Faturamento' && (
              <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Licenciamento</h3>
                  <div className="px-4 py-1.5 bg-emerald-500 text-black text-[10px] font-black rounded-xl uppercase tracking-widest animate-pulse">Ultra Pro</div>
                </div>

                <div className="p-8 bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-[2.5rem] border border-zinc-800 space-y-6">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Próxima Cobrança</p>
                    <p className="text-sm font-black text-white uppercase tracking-tighter">24 Jun, 2024</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Método de Pagamento</p>
                    <p className="text-sm font-black text-emerald-400 uppercase tracking-tighter italic">Instant Pix Autopay</p>
                  </div>
                  <div className="pt-6 border-t border-zinc-800">
                     <button className="w-full py-5 bg-white text-black text-[11px] font-black uppercase rounded-2xl shadow-xl hover:bg-zinc-200 transition-all">Baixar Notas Fiscais</button>
                  </div>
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
