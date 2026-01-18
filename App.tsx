
import React, { useState, useEffect } from 'react';
import { ChartAnalyzer } from './components/ChartAnalyzer';
import { MarketChat } from './components/MarketChat';
import { LiveVoiceSession } from './components/LiveVoiceSession';
import { ImageGenerator } from './components/ImageGenerator';
import { HistoryLog } from './components/HistoryLog';
import { TradingCalendar } from './components/TradingCalendar';
import { TradeAlerts } from './components/TradeAlerts';
import { TradePlan, HistoryEntry, TradingTask, TradeAlert, Tab } from './types';

const STORAGE_KEY = 'trade_architect_history';
const TASKS_KEY = 'trade_architect_tasks';
const ALERTS_KEY = 'trade_architect_alerts';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.CHART);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [tasks, setTasks] = useState<TradingTask[]>([]);
  const [alerts, setAlerts] = useState<TradeAlert[]>([]);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);

  useEffect(() => {
    const checkKey = async () => {
      try {
        const has = await (window as any).aistudio.hasSelectedApiKey();
        setHasApiKey(has);
      } catch (e) {
        setHasApiKey(false);
      }
    };
    checkKey();
  }, []);

  const handleOpenKey = async () => {
    await (window as any).aistudio.openSelectKey();
    setHasApiKey(true);
  };

  useEffect(() => {
    const savedHistory = localStorage.getItem(STORAGE_KEY);
    const savedTasks = localStorage.getItem(TASKS_KEY);
    const savedAlerts = localStorage.getItem(ALERTS_KEY);
    
    if (savedHistory) try { setHistory(JSON.parse(savedHistory)); } catch (e) {}
    if (savedTasks) try { setTasks(JSON.parse(savedTasks)); } catch (e) {}
    if (savedAlerts) try { setAlerts(JSON.parse(savedAlerts)); } catch (e) {}
  }, []);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(history)), [history]);
  useEffect(() => localStorage.setItem(TASKS_KEY, JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts)), [alerts]);

  const addToHistory = (plan: TradePlan) => {
    const newEntry: HistoryEntry = { id: crypto.randomUUID(), timestamp: Date.now(), plan };
    setHistory(prev => [newEntry, ...prev]);
  };

  const addAlert = (alert: TradeAlert) => setAlerts(prev => [alert, ...prev]);
  const deleteAlert = (id: string) => setAlerts(prev => prev.filter(a => a.id !== id));
  const toggleAlertStatus = (id: string) => setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: a.status === 'ACTIVE' ? 'TRIGGERED' : 'ACTIVE' } : a));

  if (hasApiKey === false) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#1e293b,transparent)] opacity-50"></div>
        <div className="glass-card p-10 rounded-3xl max-w-md w-full text-center relative z-10 animate-in fade-in zoom-in duration-500">
          <div className="w-24 h-24 bg-blue-600/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-blue-500/20 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
            <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-white mb-4 tracking-tighter uppercase italic">Institutional Access</h2>
          <p className="text-slate-400 text-base mb-10 leading-relaxed font-medium">
            Decrypt the YOU ARE TRADER terminal using your project credentials.
          </p>
          <button onClick={handleOpenKey} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-2xl shadow-blue-500/30 transition-all active:scale-95">
            Authorize Terminal
          </button>
        </div>
      </div>
    );
  }

  if (hasApiKey === null) return null;

  const NavItem = ({ tab, icon, label }: { tab: Tab, icon: React.ReactNode, label: string }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex flex-col md:flex-row items-center gap-2 md:gap-4 px-3 md:px-5 py-2.5 md:py-4 rounded-2xl transition-all duration-300 relative group ${
        activeTab === tab 
          ? 'text-blue-400 bg-blue-400/5 border border-blue-400/20' 
          : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
      }`}
    >
      <span className={`transition-transform duration-300 ${activeTab === tab ? 'scale-110' : 'group-hover:scale-110'}`}>{icon}</span>
      <span className="text-[10px] md:text-xs font-black uppercase tracking-widest">{label}</span>
      {activeTab === tab && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-r-full hidden md:block shadow-[0_0_12px_rgba(59,130,246,0.8)]"></div>}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col md:flex-row pb-24 md:pb-0">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-72 glass border-r border-white/5 p-8 h-screen sticky top-0">
        <div className="flex items-center gap-4 mb-12">
          {/* Enhanced T-Architect Logo */}
          <div className="relative group">
            <div className="absolute inset-0 bg-blue-600/20 rounded-2xl blur-xl group-hover:bg-blue-600/40 transition-all"></div>
            <div className="relative bg-slate-900 border border-blue-500/30 p-2.5 rounded-2xl shadow-lg shadow-blue-500/10 transition-transform group-hover:scale-105">
               <svg className="w-8 h-8 text-blue-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L20.5 7V17L12 22L3.5 17V7L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 7V17M8 7H16M12 7L9 10M12 7L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
               </svg>
            </div>
          </div>
          <div>
            <h1 className="text-xl font-black text-white leading-none tracking-tighter uppercase italic">YOU ARE TRADER</h1>
            <p className="text-[9px] text-blue-500 font-black tracking-[0.3em] mt-1.5 opacity-80 uppercase">Architect Core</p>
          </div>
        </div>
        
        <nav className="flex-1 flex flex-col gap-2">
          <NavItem tab={Tab.CHART} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} label="Scanner" />
          <NavItem tab={Tab.CHAT} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>} label="Strategy" />
          <NavItem tab={Tab.ALERTS} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>} label="Alerts" />
          <NavItem tab={Tab.LIVE} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>} label="Live Link" />
          <NavItem tab={Tab.TOOLS} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} label="Vision" />
          <NavItem tab={Tab.HISTORY} icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>} label="Archives" />
        </nav>

        <div className="mt-auto pt-8 border-t border-white/5">
          <div className="bg-slate-900/50 rounded-2xl p-5 border border-white/5 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
               <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.047a1 1 0 01.894.448l7 12c.246.422.246.937 0 1.359l-7 12a1 1 0 01-1.788 0l-7-12a1.001 1.001 0 010-1.359l7-12a1 1 0 01.894-.448zM10 15a1 1 0 100-2 1 1 0 000 2zm0-8a1 1 0 00-1 1v3a1 1 0 002 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
             </div>
             <div className="flex items-center gap-2 mb-3">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Uplink Active</span>
             </div>
             <p className="text-[10px] text-slate-500 font-mono">NODE ID: {Math.random().toString(16).substring(2, 8).toUpperCase()}</p>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <main className="flex-1 h-screen overflow-y-auto custom-scrollbar relative">
        <header className="md:hidden flex items-center justify-between p-5 glass border-b border-white/5 sticky top-0 z-50">
          <div className="flex items-center gap-2">
             <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
             </div>
             <h1 className="text-xs font-black text-white italic tracking-tighter uppercase">YOU ARE TRADER</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded-full border border-blue-400/20 shadow-[0_0_8px_rgba(59,130,246,0.3)]">LIVE CORE</span>
          </div>
        </header>

        <div className="max-w-7xl mx-auto p-5 md:p-12">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === Tab.CHART && <ChartAnalyzer onAnalysisComplete={addToHistory} onSetQuickAlert={addAlert} />}
            {activeTab === Tab.CHAT && <MarketChat />}
            {activeTab === Tab.ALERTS && <TradeAlerts alerts={alerts} onAddAlert={addAlert} onDeleteAlert={deleteAlert} onToggleStatus={toggleAlertStatus} />}
            {activeTab === Tab.LIVE && <LiveVoiceSession />}
            {activeTab === Tab.TOOLS && <ImageGenerator />}
            {activeTab === Tab.HISTORY && <HistoryLog history={history} />}
            {activeTab === Tab.CALENDAR && <TradingCalendar tasks={tasks} history={history} onAddTask={(t) => setTasks(prev => [...prev, t])} onToggleTask={(id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))} />}
          </div>
        </div>
      </main>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-white/5 flex justify-around items-center px-2 py-3.5 z-[100] pb-safe">
        <button onClick={() => setActiveTab(Tab.CHART)} className={`flex flex-col items-center gap-1.5 ${activeTab === Tab.CHART ? 'text-blue-400' : 'text-slate-500'}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          <span className="text-[8px] font-black uppercase tracking-widest">Scanner</span>
        </button>
        <button onClick={() => setActiveTab(Tab.CHAT)} className={`flex flex-col items-center gap-1.5 ${activeTab === Tab.CHAT ? 'text-blue-400' : 'text-slate-500'}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          <span className="text-[8px] font-black uppercase tracking-widest">Strategy</span>
        </button>
        <button onClick={() => setActiveTab(Tab.ALERTS)} className={`flex flex-col items-center gap-1.5 ${activeTab === Tab.ALERTS ? 'text-blue-400' : 'text-slate-500'}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
          <span className="text-[8px] font-black uppercase tracking-widest">Alerts</span>
        </button>
        <button onClick={() => setActiveTab(Tab.LIVE)} className={`flex flex-col items-center gap-1.5 ${activeTab === Tab.LIVE ? 'text-blue-400' : 'text-slate-500'}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
          <span className="text-[8px] font-black uppercase tracking-widest">Live</span>
        </button>
        <button onClick={() => setActiveTab(Tab.HISTORY)} className={`flex flex-col items-center gap-1.5 ${activeTab === Tab.HISTORY ? 'text-blue-400' : 'text-slate-500'}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <span className="text-[8px] font-black uppercase tracking-widest">Logs</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
