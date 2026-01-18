
import React from 'react';
import { HistoryEntry, TradeCategory } from '../types';

interface HistoryLogProps {
  history: HistoryEntry[];
}

export const HistoryLog: React.FC<HistoryLogProps> = ({ history }) => {
  const getStatusColor = (cat: TradeCategory) => {
    switch (cat) {
      case TradeCategory.PROCEED: return 'text-emerald-400 bg-emerald-400/10';
      case TradeCategory.OBSERVE: return 'text-amber-400 bg-amber-400/10';
      case TradeCategory.AVOID: return 'text-rose-400 bg-rose-400/10';
      default: return 'text-gray-400 bg-gray-400/10';
    }
  };

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-2xl border border-slate-700 min-h-[500px]">
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <span className="text-emerald-400">📜</span> Analysis History
        </h2>
        <p className="text-slate-400 text-sm mt-1">Your personal archive of institutional market analyses.</p>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 border-2 border-dashed border-slate-700 rounded-xl">
          <svg className="w-12 h-12 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>No analysis history found yet.</p>
          <p className="text-xs">Go to CHART tab to start your first analysis.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((entry) => (
            <div key={entry.id} className="bg-slate-900 border border-slate-700/50 rounded-xl overflow-hidden hover:border-slate-500/30 transition-all">
              <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-black ${getStatusColor(entry.plan.category)}`}>
                    {entry.plan.action.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 flex items-center gap-2">
                      {entry.plan.asset} <span className="text-xs text-slate-500 font-normal">({entry.plan.timeframe})</span>
                    </h3>
                    <p className="text-xs text-slate-500">{formatDate(entry.timestamp)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <div className="px-3 py-1 bg-slate-800 rounded-md text-[10px] font-bold text-slate-400 uppercase tracking-widest border border-slate-700">
                    TP: {entry.plan.takeProfit}
                  </div>
                  <div className="px-3 py-1 bg-slate-800 rounded-md text-[10px] font-bold text-slate-400 uppercase tracking-widest border border-slate-700">
                    SL: {entry.plan.stopLoss}
                  </div>
                  <div className="px-3 py-1 bg-slate-800 rounded-md text-[10px] font-bold text-purple-400 uppercase tracking-widest border border-purple-500/20">
                    CONF: {entry.plan.confidenceScore}/10
                  </div>
                </div>
              </div>
              
              <div className="px-4 pb-4 space-y-3">
                <p className="text-sm text-slate-400 italic line-clamp-2 border-b border-slate-800 pb-2">
                  {entry.plan.sentimentSummary}
                </p>
                {/* Display S/R levels in history if available */}
                <div className="flex gap-4">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-emerald-500 block mb-1">Support</span>
                    <div className="flex gap-1">
                      {entry.plan.supportLevels?.slice(0, 2).map((s, i) => (
                        <span key={i} className="text-[10px] font-mono text-emerald-400 bg-emerald-400/5 px-1.5 py-0.5 rounded">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-rose-500 block mb-1">Resistance</span>
                    <div className="flex gap-1">
                      {entry.plan.resistanceLevels?.slice(0, 2).map((s, i) => (
                        <span key={i} className="text-[10px] font-mono text-rose-400 bg-rose-400/5 px-1.5 py-0.5 rounded">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
