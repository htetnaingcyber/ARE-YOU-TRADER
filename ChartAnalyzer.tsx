
import React, { useState, useRef } from 'react';
import { analyzeChart, generateTradeSpeech, decodeBase64, decodeAudioData } from '../services/geminiService';
import { TradePlan, TradeCategory, TradeAlert } from '../types';

interface ChartAnalyzerProps {
  onAnalysisComplete?: (plan: TradePlan) => void;
  onSetQuickAlert?: (alert: TradeAlert) => void;
}

export const ChartAnalyzer: React.FC<ChartAnalyzerProps> = ({ onAnalysisComplete, onSetQuickAlert }) => {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<TradePlan | null>(null);
  const [language, setLanguage] = useState<'EN' | 'MM'>('EN');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true); setReport(null); setError(null);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const originalBase64 = event.target?.result as string;
      try {
        const result = await analyzeChart(originalBase64);
        if (!result || !result.asset) throw new Error("Terminal analysis timeout");
        setReport(result);
        if (onAnalysisComplete) onAnalysisComplete(result);
      } catch (err: any) {
        setError(err.message || "Deep analysis link severed");
      } finally { setLoading(false); }
    };
    reader.readAsDataURL(file);
  };

  const handleQuickAlert = () => {
    if (!report || !onSetQuickAlert) return;
    onSetQuickAlert({
      id: crypto.randomUUID(),
      asset: report.asset,
      priceTarget: report.entryPoint,
      condition: report.action === 'BUY' ? 'BELOW' : 'ABOVE',
      status: 'ACTIVE',
      createdAt: Date.now(),
      note: `Architect Entry: ${report.action}`
    });
    window.alert('Architect Level Captured.');
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-black tracking-[0.4em] uppercase border border-blue-500/30 rounded">SECURE SCANNER V3.2</span>
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
          </div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">Market Visualizer</h2>
          <p className="text-xs text-slate-500 mt-2 font-bold uppercase tracking-widest">Identifying Institutional Footprints & MMBM/MMSM Cycles</p>
        </div>
        <div className="flex glass p-2 rounded-xl border border-white/10 shadow-2xl">
          <button onClick={() => setLanguage('EN')} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${language === 'EN' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:text-slate-300'}`}>English</button>
          <button onClick={() => setLanguage('MM')} className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${language === 'MM' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:text-slate-300'}`}>Burmese</button>
        </div>
      </div>

      {!report && !loading && (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card rounded-[3rem] p-32 border-2 border-dashed border-white/5 flex flex-col items-center justify-center group cursor-pointer hover:border-blue-500/30 transition-all active:scale-[0.98] shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="w-32 h-32 bg-slate-900 rounded-[2.5rem] flex items-center justify-center mb-10 group-hover:scale-110 transition-transform border border-blue-500/20 relative z-10 shadow-2xl">
            <svg className="w-16 h-16 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </div>
          <p className="text-white font-black text-3xl mb-3 italic tracking-tighter uppercase">Decrypt Market Data</p>
          <p className="text-slate-500 text-sm font-black uppercase tracking-[0.4em]">Drop Institutional Chart Feed Here</p>
          <input type="file" className="hidden" ref={fileInputRef} onChange={handleUpload} accept="image/*" />
        </div>
      )}

      {loading && (
        <div className="glass-card rounded-[3rem] p-32 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl border border-blue-500/10">
          <div className="absolute inset-0 scan-line z-10 opacity-40"></div>
          <div className="relative">
             <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
             <div className="w-24 h-24 border-4 border-slate-800 border-t-blue-500 rounded-full animate-spin mb-10 relative z-10 shadow-2xl"></div>
          </div>
          <h3 className="text-blue-500 font-black tracking-[0.5em] text-xl uppercase animate-pulse italic">Decoding Price Narrative...</h3>
          <div className="mt-10 flex gap-4">
             {[...Array(8)].map((_, i) => (
                <div key={i} className="w-1.5 h-1.5 bg-blue-500/40 rounded-full animate-bounce" style={{ animationDelay: `${i*0.1}s` }}></div>
             ))}
          </div>
        </div>
      )}

      {report && (
        <div className="animate-in fade-in slide-in-from-bottom-10 duration-1000 space-y-10">
          {/* Main Intelligence Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 glass-card rounded-[2.5rem] p-12 border border-blue-500/10 bg-slate-950/60 shadow-2xl">
               <div className="flex flex-col md:flex-row items-center gap-12">
                  <div className="text-center md:text-left space-y-2">
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em]">Asset Verification</span>
                    <h3 className="text-7xl font-black italic uppercase tracking-tighter text-white leading-none">
                       {language === 'EN' ? report.asset : report.translationMM.asset}
                    </h3>
                    <div className="flex items-center gap-2 pt-2">
                       <span className="text-xs font-mono text-slate-500 font-bold uppercase">{report.timeframe} Interval</span>
                       <span className="w-1 h-1 bg-slate-500 rounded-full"></span>
                       <span className="text-xs font-mono text-blue-400 font-bold">@ {report.currentPrice}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 flex-1 w-full">
                    <div className="bg-slate-900/80 p-6 rounded-3xl border border-white/5 relative group overflow-hidden">
                      <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2 relative z-10">Bias Status</span>
                      <span className={`text-2xl font-black italic relative z-10 ${report.action === 'BUY' ? 'text-emerald-400' : report.action === 'SELL' ? 'text-rose-400' : 'text-slate-400'}`}>
                        {language === 'EN' ? report.action : report.translationMM.action}
                      </span>
                    </div>
                    <div className="bg-slate-900/80 p-6 rounded-3xl border border-white/5 relative group overflow-hidden">
                      <div className="absolute inset-0 bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2 relative z-10">Neural Conf.</span>
                      <span className="text-2xl font-black italic text-purple-400 relative z-10">{report.confidenceScore * 10}%</span>
                    </div>
                    <div className="bg-slate-900/80 p-6 rounded-3xl border border-white/5 relative group overflow-hidden">
                      <div className="absolute inset-0 bg-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2 relative z-10">Structure</span>
                      <span className="text-sm font-black text-slate-200 uppercase tracking-tighter leading-tight block pt-1 relative z-10">
                        {language === 'EN' ? report.marketStructure : report.translationMM.marketStructure}
                      </span>
                    </div>
                    <div className="bg-slate-900/80 p-6 rounded-3xl border border-white/5 relative group overflow-hidden">
                      <div className="absolute inset-0 bg-blue-400/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2 relative z-10">Sentiment</span>
                      <span className="text-2xl font-black italic text-blue-400 relative z-10">{report.sentiment}</span>
                    </div>
                  </div>
               </div>
            </div>

            <div className="glass-card rounded-[2.5rem] p-12 flex flex-col items-center justify-center relative overflow-hidden group border border-blue-500/10 shadow-2xl">
               <div className={`absolute inset-0 opacity-10 blur-[100px] transition-opacity group-hover:opacity-30 ${report.category === TradeCategory.PROCEED ? 'bg-emerald-500' : report.category === TradeCategory.OBSERVE ? 'bg-amber-500' : 'bg-rose-500'}`}></div>
               <div className={`w-36 h-36 rounded-full border-[12px] ${report.category === TradeCategory.PROCEED ? 'border-emerald-500/10' : report.category === TradeCategory.OBSERVE ? 'border-amber-500/10' : 'border-rose-500/10'} flex items-center justify-center relative shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-slate-950`}>
                  <div className={`absolute inset-0 rounded-full pulse-heartbeat opacity-30 ${report.category === TradeCategory.PROCEED ? 'bg-emerald-500' : report.category === TradeCategory.OBSERVE ? 'bg-amber-500' : 'bg-rose-500'}`}></div>
                  <div className="text-center relative z-10">
                    <p className={`font-black text-[11px] uppercase tracking-[0.3em] mb-1 ${report.category === TradeCategory.PROCEED ? 'text-emerald-400' : report.category === TradeCategory.OBSERVE ? 'text-amber-400' : 'text-rose-400'}`}>RATING</p>
                    <p className={`font-black text-xl italic leading-none ${report.category === TradeCategory.PROCEED ? 'text-emerald-400' : report.category === TradeCategory.OBSERVE ? 'text-amber-400' : 'text-rose-400'}`}>
                      {report.category === TradeCategory.PROCEED ? 'OPTIMAL' : report.category === TradeCategory.OBSERVE ? 'MID-TIER' : 'REJECT'}
                    </p>
                  </div>
               </div>
               <p className="mt-8 text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Architect Validation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
            <div className="xl:col-span-2 space-y-10">
              <div className="glass-card rounded-[3rem] p-12 relative shadow-2xl border border-white/5 bg-slate-950/40">
                <div className="flex items-center gap-4 mb-10">
                   <div className="w-1.5 h-8 bg-blue-600 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.6)]"></div>
                   <h4 className="text-sm font-black text-white uppercase tracking-[0.4em] italic">Institutional Logic Logs</h4>
                </div>
                <div className="grid gap-8">
                  {(language === 'EN' ? report.logic : report.translationMM.logic).map((point, i) => (
                    <div key={i} className="flex items-start gap-8 p-8 rounded-[2.5rem] bg-slate-900/50 border border-white/5 hover:border-blue-500/20 transition-all group shadow-inner">
                      <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-white/10 flex items-center justify-center text-xs font-mono text-blue-500 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-400 transition-all shadow-xl">LOG-{i+1}</div>
                      <p className="flex-1 text-slate-300 text-lg leading-relaxed font-bold group-hover:text-white transition-colors italic tracking-tight">{point}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-12 pt-12 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 gap-12">
                   <div className="space-y-4">
                      <h5 className="text-[11px] font-black text-emerald-500 uppercase tracking-[0.3em] flex items-center gap-3">
                         <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                         Institutional Demand
                      </h5>
                      <div className="flex flex-wrap gap-3">
                        {report.supportLevels.map((l, i) => <span key={i} className="px-5 py-2.5 bg-emerald-500/5 text-emerald-400 border border-emerald-500/20 rounded-xl font-mono text-sm font-black shadow-inner tracking-tighter">{l}</span>)}
                      </div>
                   </div>
                   <div className="space-y-4">
                      <h5 className="text-[11px] font-black text-rose-500 uppercase tracking-[0.3em] flex items-center gap-3">
                         <div className="w-2 h-2 bg-rose-500 rounded-full shadow-[0_0_8px_rgba(244,63,94,0.5)]"></div>
                         Institutional Supply
                      </h5>
                      <div className="flex flex-wrap gap-3">
                        {report.resistanceLevels.map((l, i) => <span key={i} className="px-5 py-2.5 bg-rose-500/5 text-rose-400 border border-rose-500/20 rounded-xl font-mono text-sm font-black shadow-inner tracking-tighter">{l}</span>)}
                      </div>
                   </div>
                </div>
              </div>

              <div className="glass-card rounded-[2.5rem] p-12 bg-gradient-to-br from-blue-600/5 to-purple-600/5 border border-white/10 shadow-2xl">
                 <div className="flex flex-col md:flex-row gap-10 items-start md:items-center justify-between">
                    <div className="max-w-xl">
                       <h4 className="text-xs font-black text-blue-400 uppercase tracking-[0.3em] mb-4">Neural Sentiment Analysis</h4>
                       <p className="text-lg text-slate-300 leading-relaxed font-bold italic tracking-tight">
                          "{language === 'EN' ? report.sentimentSummary : report.translationMM.sentimentSummary}"
                       </p>
                    </div>
                    <div className="bg-slate-950 p-8 rounded-[2rem] border border-blue-500/20 flex flex-col items-center shadow-2xl relative">
                       <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 px-3 py-0.5 rounded text-[8px] font-black uppercase">Telemetry</div>
                       <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">Bias Index</span>
                       <span className={`text-3xl font-black italic tracking-tighter ${report.sentiment === 'Positive' ? 'text-emerald-400' : report.sentiment === 'Negative' ? 'text-rose-400' : 'text-slate-400'}`}>
                         {report.sentiment.toUpperCase()}
                       </span>
                    </div>
                 </div>
              </div>
            </div>

            <div className="space-y-10">
              <div className="glass-card rounded-[3rem] p-12 border-t-[12px] border-t-blue-600 shadow-2xl relative bg-slate-950">
                <div className="absolute top-10 right-10 flex items-center gap-2">
                   <span className="text-[8px] font-mono text-blue-500/50 uppercase">Linked-01</span>
                   <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-blue-500"></div>
                </div>
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-[0.4em] mb-10 italic">Execution Console</h4>
                <div className="space-y-8">
                  <div className="relative group">
                    <div className="absolute -inset-2 bg-blue-600 opacity-0 group-hover:opacity-10 blur-xl rounded-[2.5rem] transition-opacity"></div>
                    <div className="relative flex justify-between items-center p-8 bg-slate-900 border border-white/10 rounded-[2rem] shadow-xl">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Entry Trigger</span>
                        <span className="text-2xl font-black text-blue-400 font-mono tracking-tighter">{report.entryPoint}</span>
                      </div>
                      <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-400 border border-blue-500/20">
                         <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" /></svg>
                      </div>
                    </div>
                  </div>

                  <div className="relative group">
                    <div className="absolute -inset-2 bg-emerald-600 opacity-0 group-hover:opacity-10 blur-xl rounded-[2.5rem] transition-opacity"></div>
                    <div className="relative flex justify-between items-center p-8 bg-emerald-500/5 border border-emerald-500/20 rounded-[2rem] shadow-xl">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Target TP</span>
                        <span className="text-2xl font-black text-emerald-400 font-mono tracking-tighter">{report.takeProfit}</span>
                      </div>
                      <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                         <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" /></svg>
                      </div>
                    </div>
                  </div>

                  <div className="relative group">
                    <div className="absolute -inset-2 bg-rose-600 opacity-0 group-hover:opacity-10 blur-xl rounded-[2.5rem] transition-opacity"></div>
                    <div className="relative flex justify-between items-center p-8 bg-rose-500/5 border border-rose-500/20 rounded-[2rem] shadow-xl">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1">Protective SL</span>
                        <span className="text-2xl font-black text-rose-400 font-mono tracking-tighter">{report.stopLoss}</span>
                      </div>
                      <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-400 border border-rose-500/20">
                         <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                      </div>
                    </div>
                  </div>
                </div>
                
                <button onClick={handleQuickAlert} className="w-full mt-12 py-6 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-[0.4em] rounded-[1.5rem] shadow-2xl shadow-blue-500/40 transition-all hover:-translate-y-1 active:scale-95 italic">
                  Sync Execution Order
                </button>
              </div>

              <div className="glass-card rounded-[2.5rem] p-10 bg-amber-500/5 border border-amber-500/20 shadow-2xl">
                <div className="flex items-center gap-4 mb-6">
                   <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                      <svg className="w-5 h-5 text-slate-900" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.047a1 1 0 01.894.448l7 12c.246.422.246.937 0 1.359l-7 12a1 1 0 01-1.788 0l-7-12a1.001 1.001 0 010-1.359l7-12a1 1 0 01.894-.448zM10 15a1 1 0 100-2 1 1 0 000 2zm0-8a1 1 0 00-1 1v3a1 1 0 002 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                   </div>
                   <h4 className="text-[11px] font-black text-amber-500 uppercase tracking-[0.3em]">Institutional Caution</h4>
                </div>
                <p className="text-sm text-amber-200 leading-relaxed font-bold uppercase italic opacity-90 tracking-tight">
                  "{language === 'EN' ? report.safetyWarning : report.translationMM.safetyWarning}"
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-16">
            <button onClick={() => setReport(null)} className="px-16 py-6 glass text-slate-500 text-[10px] font-black uppercase tracking-[0.5em] rounded-2xl hover:text-white hover:bg-white/10 transition-all shadow-2xl border border-white/5">Initiate New Multi-Asset Scan</button>
          </div>
        </div>
      )}
    </div>
  );
};
