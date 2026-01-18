
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { encodeBase64, decodeBase64, decodeAudioData } from '../services/geminiService';

export const LiveVoiceSession: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcriptions, setTranscriptions] = useState<{ role: string, text: string }[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startSession = async () => {
    setIsConnecting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: 'You are the Master Trade Architect. You are communicating via a secure voice link. Be professional, concise, and sound like a seasoned institutional veteran.',
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          }
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setIsConnecting(false);
            
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              
              const pcmBlob = {
                data: encodeBase64(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000'
              };
              
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message) => {
            if (message.serverContent?.inputTranscription) {
              setTranscriptions(prev => [...prev, { role: 'user', text: message.serverContent.inputTranscription.text }]);
            }
            if (message.serverContent?.outputTranscription) {
              setTranscriptions(prev => [...prev, { role: 'model', text: message.serverContent.outputTranscription.text }]);
            }

            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              const ctx = outputAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const buffer = await decodeAudioData(decodeBase64(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              
              source.onended = () => sourcesRef.current.delete(source);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => console.error("Live API Error:", e),
          onclose: () => setIsActive(false)
        }
      });
      
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsConnecting(false);
      alert("Encryption Link Failed: Microphone access required.");
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    setIsActive(false);
    setTranscriptions([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">Voice Interface</h2>
          <p className="text-[10px] text-blue-500 font-black tracking-widest mt-2 uppercase">Uplink Status: {isActive ? 'Established' : isConnecting ? 'Negotiating' : 'Offline'}</p>
        </div>
        <div className="flex gap-2">
           <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 neon-glow-blue animate-pulse' : 'bg-slate-700'}`}></span>
           <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Secure Link</span>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-8 min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden">
        {/* Technical Data Overlays */}
        <div className="absolute top-6 left-8 space-y-1">
          <p className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Channel: 16.0 kHz PCM</p>
          <p className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Protocol: Gemini-RTC-01</p>
        </div>
        <div className="absolute top-6 right-8 text-right space-y-1">
          <p className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Encryption: AES-256</p>
          <p className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Region: Global-01</p>
        </div>

        {!isActive && !isConnecting ? (
          <div className="flex flex-col items-center space-y-10 animate-in zoom-in duration-500">
            <div className="relative group">
              <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-2xl group-hover:bg-blue-500/40 transition-all duration-500"></div>
              <button 
                onClick={startSession}
                className="w-40 h-40 rounded-full glass border border-white/10 flex items-center justify-center relative z-10 hover:scale-110 transition-transform active:scale-95 group"
              >
                <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center neon-glow-blue transition-all group-hover:shadow-[0_0_40px_rgba(37,99,235,0.6)]">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
              </button>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Initiate Uplink</h3>
              <p className="text-xs text-slate-500 font-medium max-w-[200px]">Secure voice communication with the Master Architect.</p>
            </div>
          </div>
        ) : isConnecting ? (
          <div className="flex flex-col items-center space-y-8 animate-pulse">
            <div className="w-24 h-24 border-b-4 border-l-4 border-blue-500 rounded-full animate-spin"></div>
            <div className="text-center">
              <p className="text-blue-500 font-black tracking-[0.3em] uppercase italic">Handshaking...</p>
              <p className="text-[10px] text-slate-500 font-mono mt-2">NEGOTIATING RSA KEYPAIR...</p>
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-between space-y-10 animate-in fade-in duration-700">
            {/* Neural Waveform Center */}
            <div className="flex-1 flex items-center justify-center py-10">
              <div className="flex items-center gap-1.5 h-32">
                {[...Array(24)].map((_, i) => (
                  <div 
                    key={i} 
                    className="w-1.5 bg-gradient-to-t from-blue-600 to-purple-500 rounded-full animate-bounce shadow-[0_0_15px_rgba(59,130,246,0.5)]" 
                    style={{ 
                      height: `${20 + Math.random() * 80}%`, 
                      animationDuration: `${0.4 + Math.random() * 0.8}s`,
                      animationDelay: `${i * 0.05}s`
                    }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Transcription Feed */}
            <div className="w-full max-w-lg bg-slate-950/40 rounded-2xl border border-white/5 p-5 h-40 overflow-y-auto custom-scrollbar font-mono text-[11px] space-y-2">
              {transcriptions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full opacity-30">
                  <p className="uppercase tracking-[0.2em] animate-pulse">Waiting for audio input...</p>
                </div>
              ) : (
                transcriptions.map((t, i) => (
                  <div key={i} className={`flex gap-3 ${t.role === 'user' ? 'text-blue-400' : 'text-slate-200'} animate-in fade-in slide-in-from-left-2 duration-300`}>
                    <span className="font-black flex-shrink-0">[{t.role === 'user' ? 'USR' : 'ARC'}]</span>
                    <span className="leading-relaxed">{t.text}</span>
                  </div>
                ))
              )}
            </div>

            <button 
              onClick={stopSession}
              className="px-12 py-4 bg-rose-600/10 hover:bg-rose-600/20 text-rose-500 border border-rose-600/30 font-black uppercase tracking-widest rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-xl shadow-rose-500/10"
            >
              Terminate Link
            </button>
          </div>
        )}

        {/* Bottom Status Ticker */}
        <div className="absolute bottom-6 left-0 right-0 px-8 flex justify-between items-center opacity-40">
           <div className="flex items-center gap-2">
             <div className="w-1 h-1 bg-blue-500 rounded-full animate-ping"></div>
             <span className="text-[7px] font-mono uppercase">Streaming Data</span>
           </div>
           <span className="text-[7px] font-mono">LATENCY: {isActive ? '24ms' : '---'}</span>
        </div>
      </div>
    </div>
  );
};
