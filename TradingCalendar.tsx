
import React, { useState } from 'react';
import { TradingTask, HistoryEntry } from '../types';

interface TradingCalendarProps {
  tasks: TradingTask[];
  history: HistoryEntry[];
  onAddTask: (task: TradingTask) => void;
  onToggleTask: (id: string) => void;
}

export const TradingCalendar: React.FC<TradingCalendarProps> = ({ tasks, history, onAddTask, onToggleTask }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showTaskModal, setShowTaskModal] = useState(false);
  // Fix: explicitly type the priority field to allow the full union of priority levels
  const [newTask, setNewTask] = useState<{
    title: string;
    description: string;
    priority: 'High' | 'Medium' | 'Low';
    date: string;
  }>({ title: '', description: '', priority: 'Medium', date: '' });

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const startDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const getDayEvents = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayTasks = tasks.filter(t => t.dueDate === dateStr);
    const dayHistory = history.filter(h => {
      const hDate = new Date(h.timestamp);
      return hDate.getFullYear() === currentDate.getFullYear() && 
             hDate.getMonth() === currentDate.getMonth() && 
             hDate.getDate() === day;
    });
    return { tasks: dayTasks, history: dayHistory };
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title || !newTask.date) return;
    onAddTask({
      id: crypto.randomUUID(),
      title: newTask.title,
      description: newTask.description,
      dueDate: newTask.date,
      priority: newTask.priority,
      completed: false
    });
    setShowTaskModal(false);
    setNewTask({ title: '', description: '', priority: 'Medium', date: '' });
  };

  const calendarDays = [];
  for (let i = 0; i < startDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth(currentDate.getFullYear(), currentDate.getMonth()); i++) calendarDays.push(i);

  return (
    <div className="bg-slate-800 rounded-xl p-6 shadow-2xl border border-slate-700">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2 text-white">
            <span className="text-blue-400">📅</span> Trading Schedule
          </h2>
          <p className="text-slate-400 text-sm">Organize your sessions and economic events.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <span className="px-4 py-2 font-bold text-slate-100 min-w-[140px] text-center">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button onClick={nextMonth} className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <button 
            onClick={() => setShowTaskModal(true)}
            className="ml-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all shadow-lg shadow-blue-500/20"
          >
            + Add Task
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px bg-slate-700 border border-slate-700 rounded-xl overflow-hidden shadow-inner">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
          <div key={day} className="bg-slate-900/80 p-3 text-center text-xs font-black text-slate-500 uppercase tracking-widest">{day}</div>
        ))}
        {calendarDays.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} className="bg-slate-800/30 p-4 min-h-[100px]" />;
          const { tasks: dayTasks, history: dayHistory } = getDayEvents(day);
          const isToday = day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth() && currentDate.getFullYear() === new Date().getFullYear();

          return (
            <div key={day} className={`bg-slate-800 p-2 min-h-[120px] relative group border border-slate-700/50 hover:bg-slate-700/30 transition-colors`}>
              <span className={`text-sm font-bold inline-flex items-center justify-center w-7 h-7 rounded-full mb-1 ${isToday ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
                {day}
              </span>
              <div className="space-y-1">
                {dayTasks.map(t => (
                  <div key={t.id} onClick={() => onToggleTask(t.id)} className={`text-[10px] px-2 py-1 rounded border cursor-pointer truncate transition-all ${t.completed ? 'bg-slate-900 border-slate-700 text-slate-600 line-through' : t.priority === 'High' ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' : 'bg-blue-500/20 border-blue-500/30 text-blue-400'}`}>
                    {t.title}
                  </div>
                ))}
                {dayHistory.map(h => (
                  <div key={h.id} className="text-[10px] px-2 py-1 rounded bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 truncate flex items-center gap-1">
                    <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span>
                    {h.plan.asset}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {showTaskModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-white mb-4">Create Trading Task</h3>
            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Title</label>
                <input 
                  autoFocus
                  required
                  type="text" 
                  value={newTask.title}
                  onChange={e => setNewTask({...newTask, title: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g., Review NFP Impact"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Due Date</label>
                <input 
                  required
                  type="date" 
                  value={newTask.date}
                  onChange={e => setNewTask({...newTask, date: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none [color-scheme:dark]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['Low', 'Medium', 'High'] as const).map(p => (
                  <button
                    key={p}
                    type="button"
                    // Fix applied here: priority can now be High, Medium or Low
                    onClick={() => setNewTask({...newTask, priority: p})}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${newTask.priority === p ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-900 text-slate-500 border border-slate-700'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xl shadow-blue-500/20 transition-all"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
