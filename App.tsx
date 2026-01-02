import React, { useState, useEffect, createContext, useContext, useMemo, Suspense, lazy } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, ScanLine, Radio, History, BookOpen, Settings, LogOut, Menu, X, Maximize, Zap } from 'lucide-react';
import { JournalEntry, BrokerConfig } from './types';
// Add translations import
import { translations } from './translations';

// Fix: Import missing components for routing
import Login from './Login';
import Dashboard from './Dashboard';
import Analyzer from './Analyzer';
import SignalsFeed from './SignalsFeed';
import Backtest from './Backtest';
import Journal from './Journal';
import SettingsView from './Settings';

// Fix: Export LangType for Settings.tsx
export type LangType = 'pt' | 'en' | 'es';

// Fix: Expand AppContextType to satisfy views like Settings and SignalsFeed
interface AppContextType {
  isAuth: boolean;
  setIsAuth: (b: boolean) => void;
  journal: JournalEntry[];
  saveToJournal: (e: JournalEntry) => void;
  updateJournal: (e: JournalEntry[]) => void;
  isFocusMode: boolean;
  setIsFocusMode: (b: boolean) => void;
  lang: LangType;
  setLang: (l: LangType) => void;
  t: (key: string) => string;
  brokerConfig: BrokerConfig;
  setBrokerConfig: (c: BrokerConfig) => void;
  addLog: (msg: string, type: "SUCCESS" | "ERROR" | "INFO") => void;
  riskProfile: string;
}

const AppContext = createContext<AppContextType | null>(null);
export const useApp = () => useContext(AppContext)!;

const Sidebar = ({ isOpen, toggle }: { isOpen: boolean, toggle: () => void }) => {
  const location = useLocation();
  const { setIsAuth, isFocusMode } = useApp();
  const navs = [
    { path: '/dashboard', icon: LayoutDashboard, label: "DASHBOARD" },
    { path: '/analyzer', icon: ScanLine, label: "IA SCANNER" },
    { path: '/signals', icon: Radio, label: "SINAIS" },
    { path: '/backtest', icon: History, label: "BACKTEST" },
    { path: '/journal', icon: BookOpen, label: "DIÁRIO" },
    { path: '/settings', icon: Settings, label: "AJUSTES" },
  ];

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/80 z-[100] lg:hidden animate-in fade-in" onClick={toggle} />}
      <aside className={`fixed lg:flex flex-col w-72 bg-[#050505] border-r border-zinc-900 h-screen left-0 top-0 z-[110] transition-transform duration-500 ease-out ${isFocusMode ? '-translate-x-full' : (isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')}`}>
        <div className="p-10 pt-16 flex justify-between items-center">
          <h1 className="text-2xl font-black text-white italic uppercase">TRADELENS<span className="text-emerald-500">.AI</span></h1>
          <button onClick={toggle} className="lg:hidden text-zinc-500"><X size={24} /></button>
        </div>
        <nav className="flex-1 px-6 space-y-1">
          {navs.map((item) => (
            <Link key={item.path} to={item.path} onClick={() => { if(window.innerWidth < 1024) toggle(); }} className={`flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${location.pathname === item.path ? 'bg-emerald-500 text-black font-black' : 'text-zinc-600 hover:text-zinc-400'}`}>
              <item.icon size={18} />
              <span className="text-[11px] uppercase tracking-widest">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-8"><button onClick={() => { localStorage.removeItem('tl_auth'); setIsAuth(false); }} className="w-full flex items-center justify-center gap-3 py-4 bg-zinc-900/20 rounded-2xl text-zinc-700 text-[10px] font-black uppercase"><LogOut size={16} /> SAIR</button></div>
      </aside>
    </>
  );
};

const App: React.FC = () => {
  const [isAuth, setIsAuth] = useState(() => localStorage.getItem('tl_auth') === 'true');
  const [isSidebar, setIsSidebar] = useState(false);
  // Fix: Standardize on isFocusMode
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [journal, setJournal] = useState<JournalEntry[]>(() => JSON.parse(localStorage.getItem('tl_jr') || '[]'));
  
  // New state for missing context members
  const [lang, setLang] = useState<LangType>('pt');
  const [brokerConfig, setBrokerConfig] = useState<BrokerConfig>({
    provider: 'OFF',
    apiKey: '',
    apiSecret: '',
    isAutoTradeEnabled: false,
    trailingStopEnabled: false,
    trailingDistancePips: 20,
    spreadCompensationPips: 0
  });

  useEffect(() => { localStorage.setItem('tl_auth', isAuth.toString()); }, [isAuth]);
  useEffect(() => { localStorage.setItem('tl_jr', JSON.stringify(journal)); }, [journal]);

  const value = useMemo(() => ({
    isAuth, 
    setIsAuth, 
    journal, 
    saveToJournal: (e: JournalEntry) => setJournal(prev => [e, ...prev]), 
    updateJournal: setJournal, 
    isFocusMode, 
    setIsFocusMode,
    lang,
    setLang,
    t: (key: string) => (translations as any)[lang][key] || key,
    brokerConfig,
    setBrokerConfig,
    addLog: (msg: string, type: "SUCCESS" | "ERROR" | "INFO") => console.log(`[${type}] ${msg}`),
    riskProfile: "Institutional"
  }), [isAuth, journal, isFocusMode, lang, brokerConfig]);

  return (
    <AppContext.Provider value={value}>
      <HashRouter>
        <Suspense fallback={<div className="h-screen bg-black flex items-center justify-center text-emerald-500 font-black animate-pulse">BOOTING NEURAL KERNEL...</div>}>
          <Routes>
            <Route path="/login" element={isAuth ? <Navigate to="/dashboard" /> : <Login />} />
            <Route path="/*" element={isAuth ? (
              <div className="flex min-h-screen bg-[#050505] text-white">
                <Sidebar isOpen={isSidebar} toggle={() => setIsSidebar(!isSidebar)} />
                <main className={`flex-1 transition-all duration-500 ${isFocusMode ? 'lg:ml-0' : 'lg:ml-72'} p-4 md:p-10 lg:p-14`}>
                  {!isFocusMode && (
                    <div className="lg:hidden flex justify-between items-center mb-6 bg-[#050505]/50 backdrop-blur-md sticky top-0 py-2 z-50">
                       <button onClick={() => setIsSidebar(true)} className="p-3 bg-zinc-900 rounded-xl text-zinc-400"><Menu size={24} /></button>
                       <h2 className="text-xl font-black italic">TRADELENS<span className="text-emerald-500">.AI</span></h2>
                       <button onClick={() => setIsFocusMode(true)} className="p-3 bg-zinc-900 rounded-xl text-emerald-500"><Maximize size={24} /></button>
                    </div>
                  )}
                  <Routes>
                    <Route path="/dashboard" element={<Dashboard journal={journal} />} />
                    <Route path="/analyzer" element={<Analyzer onSave={value.saveToJournal} />} />
                    <Route path="/signals" element={<SignalsFeed />} />
                    <Route path="/backtest" element={<Backtest />} />
                    <Route path="/journal" element={<Journal entries={journal} onUpdate={setJournal} />} />
                    <Route path="/settings" element={<SettingsView />} />
                    <Route path="*" element={<Navigate to="/dashboard" />} />
                  </Routes>
                </main>
              </div>
            ) : <Navigate to="/login" />} />
          </Routes>
        </Suspense>
      </HashRouter>
    </AppContext.Provider>
  );
};
export default App;