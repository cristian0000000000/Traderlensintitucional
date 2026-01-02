
import React, { useState, useEffect } from 'react';
import { useApp } from './App';
import { Shield, Zap, Copy, Check, Fingerprint, Mail, Lock, Key, ExternalLink } from 'lucide-react';

const Login: React.FC = () => {
  const { setIsAuth } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasGoogleKey, setHasGoogleKey] = useState(false);
  
  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasGoogleKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setIsAuth(true);
      setLoading(false);
    }, 1500);
  };

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasGoogleKey(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 blur-[120px] rounded-full animate-pulse delay-700" />
      </div>

      <div className="w-full max-w-lg glass-card rounded-[3rem] p-10 lg:p-14 border-zinc-800 relative z-10 shadow-2xl">
        <div className="text-center space-y-4 mb-10">
          <div className="inline-flex p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
            <Shield className="text-emerald-500" size={32} />
          </div>
          <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">
            TradeLens<span className="text-emerald-500">.AI</span>
          </h1>
          <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-[0.4em]">Advanced Institutional Terminal</p>
        </div>

        {!hasGoogleKey ? (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="p-6 bg-amber-500/5 border border-amber-500/20 rounded-3xl space-y-4">
              <div className="flex items-center gap-3 text-amber-500">
                <Key size={20} />
                <h3 className="text-xs font-black uppercase tracking-widest">Chave Gemini Pro Requerida</h3>
              </div>
              <p className="text-[10px] text-zinc-400 font-medium leading-relaxed uppercase tracking-wider">
                Para operar em nível institucional com o Gemini 3 Pro, você deve vincular sua própria chave de API com faturamento ativado.
              </p>
              <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-[9px] text-emerald-500 font-black flex items-center gap-2 hover:underline"
              >
                Documentação de Faturamento <ExternalLink size={10} />
              </a>
            </div>
            <button 
              onClick={handleSelectKey}
              className="w-full py-5 bg-white text-black font-black text-xs uppercase rounded-2xl shadow-xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-3"
            >
              <Key size={18} /> Vincular Chave Google Cloud
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-5 animate-in slide-in-from-bottom-4 duration-500">
            <div className="space-y-2">
              <label className="text-[9px] text-zinc-600 font-black uppercase tracking-widest ml-1">E-mail de Operador</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-emerald-500 transition-colors" size={16} />
                <input 
                  required
                  type="email" 
                  placeholder="operator@institutional.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/50 border border-zinc-800 rounded-2xl pl-12 pr-6 py-4 text-sm text-white focus:border-emerald-500 transition-all outline-none font-mono"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[9px] text-zinc-600 font-black uppercase tracking-widest ml-1">Senha do Kernel</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-emerald-500 transition-colors" size={16} />
                <input 
                  required
                  type="password" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/50 border border-zinc-800 rounded-2xl pl-12 pr-6 py-4 text-sm text-white focus:border-emerald-500 transition-all outline-none"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-6 bg-emerald-500 text-black font-black text-xs uppercase rounded-2xl shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <><Fingerprint size={18} /> Validar Token de Acesso</>}
            </button>
            
            <button 
              onClick={() => setHasGoogleKey(false)}
              className="w-full py-2 text-[8px] text-zinc-700 font-black uppercase tracking-widest hover:text-zinc-500 transition-colors"
            >
              Trocar Chave de API Google
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
