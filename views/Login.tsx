
import React, { useState } from 'react';
import { useApp } from '../App';
import { Shield, Zap, Copy, Check, MessageSquare, Fingerprint, Mail, Lock, ArrowRight } from 'lucide-react';

const Login: React.FC = () => {
  const { setIsAuth } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPix, setShowPix] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const pixKey = "31996628999";

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulando validação de banco de dados institucional
    setTimeout(() => {
      setIsAuth(true);
      setLoading(false);
    }, 1500);
  };

  const copyPix = () => {
    navigator.clipboard.writeText(pixKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decorativo */}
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
          <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-[0.4em]">Acesso Seguro ao Kernel Institucional</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[9px] text-zinc-600 font-black uppercase tracking-widest ml-1">Credencial de Acesso (E-mail)</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-700 group-focus-within:text-emerald-500 transition-colors" size={16} />
              <input 
                required
                type="email" 
                placeholder="exemplo@trader.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/50 border border-zinc-800 rounded-2xl pl-12 pr-6 py-4 text-sm text-white focus:border-emerald-500 transition-all outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[9px] text-zinc-600 font-black uppercase tracking-widest ml-1">Senha Criptografada</label>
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
            className="w-full py-5 bg-emerald-500 text-black font-black text-xs uppercase rounded-2xl shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            {loading ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" /> : <><Fingerprint size={18} /> Validar Licença Pro</>}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-zinc-900 text-center space-y-4">
          <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Não possui uma conta ativa?</p>
          <button 
            onClick={() => setShowPix(!showPix)}
            className="w-full py-4 bg-zinc-900/50 text-zinc-400 font-black text-[10px] uppercase rounded-2xl border border-zinc-800 hover:text-white transition-all flex items-center justify-center gap-2"
          >
            <Zap size={14} className="text-emerald-500" /> Quero minha licença agora
          </button>
        </div>

        {showPix && (
          <div className="mt-6 p-6 bg-emerald-500/5 rounded-[2rem] border border-emerald-500/20 space-y-4 animate-in slide-in-from-top-4 duration-500">
             <div className="flex justify-between items-center">
                <span className="text-[9px] font-black text-zinc-500 uppercase">Acesso Vitalício</span>
                <span className="text-lg font-black text-white italic">R$ 297,00</span>
             </div>
             <div className="flex gap-2">
                <input readOnly value={pixKey} className="flex-1 bg-black border border-zinc-800 rounded-xl px-4 py-3 text-[11px] text-zinc-500 font-mono outline-none" />
                <button onClick={copyPix} className="p-3 bg-emerald-500 text-black rounded-xl hover:bg-emerald-400 transition-all">
                   {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
             </div>
             <p className="text-[8px] text-zinc-600 font-bold uppercase leading-relaxed text-center tracking-widest">Após o pagamento, envie o comprovante para suporte@tradelens.ai</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
