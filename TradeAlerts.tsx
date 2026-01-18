
import React, { useState } from 'react';
import { TradeAlert } from '../types';

interface TradeAlertsProps {
  alerts: TradeAlert[];
  onAddAlert: (alert: TradeAlert) => void;
  onDeleteAlert: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

export const TradeAlerts: React.FC<TradeAlertsProps> = ({ alerts, onAddAlert, onDeleteAlert, onToggleStatus }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newAlert, setNewAlert] = useState<Partial<TradeAlert>>({
    asset: '',
    priceTarget: '',
    condition: 'CROSSING',
    note: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlert.asset || !newAlert.priceTarget) return;

    onAddAlert({
      id: crypto.randomUUID(),
      asset: newAlert.asset.toUpperCase(),
      priceTarget: newAlert.priceTarget,
      condition: newAlert.condition as any,
      status: 'ACTIVE',
      createdAt: Date.now(),
      note: newAlert.note
    });

    setIsAdding(false);
    setNewAlert({ asset: '', priceTarget: '', condition: 'CROSSING', note: '' });
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-2xl border border-slate-700 min-h-[500px]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
            <span className="text-rose-400">🔔</span> Price Alerts
          </h2>
          <p className="text-slate-400 text-sm">Monitor key levels and institutional entries.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-bold transition-all shadow-lg shadow-rose-500/20"
        >
          + Create Alert
        </button>
      </div>

      {isAdding && (
        <div className="mb-8 bg-slate-900 p-6 rounded-xl border border-slate-700 animate-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Asset Name</label>
              <input 
                type="text" 
                required
                placeholder="e.g. BTCUSDT"
                value={newAlert.asset}
                onChange={e => setNewAlert({...newAlert, asset: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Price Target</label>
              <input 
                type="text" 
                required
                placeholder="e.g. 68500.25"
                value={newAlert.priceTarget}
                onChange={e => setNewAlert({...newAlert, priceTarget: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Condition</label>
              <select 
                value={newAlert.condition}
                onChange={e => setNewAlert({...newAlert, condition: e.target.value as any})}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-rose-500 outline-none"
              >
                <option value="ABOVE">Price Goes Above</option>
                <option value="BELOW">Price Goes Below</option>
                <option value="CROSSING">Price Crossing</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Personal Note</label>
              <input 
                type="text" 
                placeholder="Institutional supply zone..."
                value={newAlert.note}
                onChange={e => setNewAlert({...newAlert, note: e.target.value})}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-3 mt-2">
              <button 
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-6 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg shadow-lg shadow-rose-500/20 transition-all"
              >
                Set Alert
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 border-2 border-dashed border-slate-700 rounded-xl">
            <svg className="w-12 h-12 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <p>No active alerts set.</p>
            <p className="text-xs">Create alerts to get notified of key market movements.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alerts.map((alert) => (
              <div key={alert.id} className="bg-slate-900 border border-slate-700 rounded-xl p-4 flex flex-col justify-between group hover:border-slate-500/50 transition-all relative overflow-hidden">
                {alert.status === 'TRIGGERED' && (
                  <div className="absolute top-0 right-0 bg-rose-600 text-white text-[8px] font-black px-2 py-0.5 rounded-bl-lg uppercase">Triggered</div>
                )}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-black text-white italic tracking-tight">{alert.asset}</h3>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{alert.condition} {alert.priceTarget}</p>
                  </div>
                  <button 
                    onClick={() => onDeleteAlert(alert.id)}
                    className="p-1.5 text-slate-600 hover:text-rose-500 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                </div>
                
                {alert.note && (
                  <p className="text-sm text-slate-400 mb-4 bg-slate-800/50 p-2 rounded italic border-l-2 border-slate-700">"{alert.note}"</p>
                )}

                <div className="flex items-center justify-between mt-2">
                  <span className="text-[10px] text-slate-600 font-mono">
                    {new Date(alert.createdAt).toLocaleDateString()} {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <button 
                    onClick={() => onToggleStatus(alert.id)}
                    className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all ${
                      alert.status === 'ACTIVE' 
                      ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}
                  >
                    {alert.status}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
