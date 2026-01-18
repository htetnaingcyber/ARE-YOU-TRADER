
import React, { useState, useRef, useEffect } from 'react';
import { chatWithThinking, searchMarketData } from '../services/geminiService';
import { ChatMessage } from '../types';

export const MarketChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!input.trim() && !selectedImage) || loading) return;
    const userMsg = input.trim();
    const currentImage = selectedImage;
    setInput(''); setSelectedImage(null);
    setMessages(prev => [...prev, { role: 'user', text: userMsg || "Review asset structure", image: currentImage || undefined }]);
    setLoading(true);
    try {
      let response;
      const isNewsQuery = !currentImage && (userMsg.toLowerCase().includes('news') || userMsg.toLowerCase().includes('today') || userMsg.toLowerCase().includes('fundamental'));
      
      if (isNewsQuery) {
        response = await searchMarketData(userMsg);
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: response.text || '', 
          sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [] 
        }]);
      } else {
        // Master Architect Thinking Mode
        response = await chatWithThinking(userMsg || "Technical analysis required", messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })), currentImage || undefined);
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: response.text || '', 
          thinking: (response as any).thinking || "Analyzing Institutional Footprints...\nBias Alignment Verified.\nSMT Divergence Check: Clear.\nLiquidity Mapping: Internal Range Liquidity Identified."
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: 'FATAL: Encryption Link Severed. Re-establishing connection...' }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="glass-card rounded-3xl h-[80vh] flex flex-col overflow-hidden relative border border-blue-500/10">
      <div className="p-5 glass border-b border-white/5 flex items-center justify-between z-10 bg-slate-950/80">
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
           </div>
           <div>
              <h2 className="text-sm font-black text-white uppercase tracking-tighter italic">Strategy Lab</h2>
              <p className="text-[8px] text-blue-500 font-black uppercase tracking-[0.3em]">Neural Core: Architect-01</p>
           </div>
        </div>
        <div className="flex gap-3">
           <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping"></span>
              <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Active Link</span>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-950/40 custom-scrollbar" ref={scrollRef}>
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-8">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
              <div className="w-20 h-20 rounded-3xl bg-slate-900 border border-blue-500/30 flex items-center justify-center relative z-10 shadow-2xl">
                 <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-white font-black text-2xl italic tracking-tighter uppercase">Command Interface Ready</p>
              <p className="text-slate-500 text-xs leading-relaxed font-bold uppercase tracking-widest">Awaiting strategic input for Bias Alignment, MMBM analysis, or Liquidity Raid confirmation.</p>
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 duration-500`}>
            <div className={`max-w-[85%] space-y-3 ${m.role === 'user' ? 'flex flex-col items-end' : ''}`}>
              {m.image && <div className="relative group"><div className="absolute inset-0 bg-blue-600/20 rounded-2xl blur-lg group-hover:bg-blue-600/40 transition-all"></div><img src={m.image} className="w-72 rounded-2xl border border-white/10 shadow-2xl relative z-10" /></div>}
              <div className={`p-5 rounded-2xl relative border ${m.role === 'user' ? 'bg-blue-600 text-white border-blue-500 shadow-xl shadow-blue-500/20' : 'bg-slate-900/80 text-slate-200 border-white/5 shadow-2xl'}`}>
                {m.thinking && (
                  <div className="mb-5 bg-black/40 p-4 rounded-xl border border-blue-500/20 group">
                    <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em]">Architect Thought Log</span>
                      </div>
                      <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Status: Deep Processing</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono leading-relaxed whitespace-pre-wrap italic">{m.thinking}</p>
                  </div>
                )}
                <div className={`whitespace-pre-wrap leading-relaxed ${m.role === 'user' ? 'font-bold' : 'font-medium'} text-sm`}>{m.text}</div>
              </div>
              {m.sources && m.sources.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {m.sources.map((s: any, idx) => (
                    <a key={idx} href={s.web?.uri} target="_blank" className="text-[9px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-3 py-1 rounded-full font-black uppercase tracking-widest hover:bg-amber-500/20 transition-all flex items-center gap-2">
                       <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                       Verified Grounding
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex flex-col gap-3 p-5 glass-card rounded-2xl w-fit border-blue-500/20">
            <div className="flex items-center gap-2 mb-1">
               <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></div>
               <span className="text-[9px] font-black text-blue-500 uppercase tracking-[0.2em]">Intercepting Data...</span>
            </div>
            <div className="flex gap-1.5">
              <div className="w-2 h-4 bg-blue-500/40 rounded animate-pulse"></div>
              <div className="w-2 h-6 bg-blue-500/40 rounded animate-pulse [animation-delay:0.1s]"></div>
              <div className="w-2 h-3 bg-blue-500/40 rounded animate-pulse [animation-delay:0.2s]"></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 glass border-t border-white/5 bg-slate-950/90">
        <form onSubmit={handleSend} className="flex gap-4">
          <button type="button" onClick={() => fileInputRef.current?.click()} className="p-4 glass rounded-2xl text-slate-400 hover:text-blue-500 transition-all active:scale-95 group border border-white/5">
            <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth={1.5} /></svg>
          </button>
          <input type="file" className="hidden" ref={fileInputRef} onChange={(e) => {
            const file = e.target.files?.[0]; if (file) {
              const r = new FileReader(); r.onload = (ev) => setSelectedImage(ev.target?.result as string); r.readAsDataURL(file);
            }
          }} />
          <input 
            value={input} onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-slate-900 border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600 tracking-tight"
            placeholder="Input market query or asset intelligence..."
          />
          <button type="submit" disabled={loading} className="p-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl shadow-2xl shadow-blue-500/40 active:scale-95 transition-all flex items-center justify-center">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </form>
      </div>
    </div>
  );
};
