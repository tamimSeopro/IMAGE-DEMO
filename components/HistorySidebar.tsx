import React from 'react';
import { SeoData } from '../types';

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  history: SeoData[];
  onSelect: (item: SeoData) => void;
  onClear: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ 
  isOpen, 
  onClose, 
  history, 
  onSelect,
  onClear 
}) => {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[60]"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <div 
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-[70] flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-slate-100 flex flex-col bg-slate-50">
          <div className="flex justify-between items-center mb-1">
            <h2 className="font-bold text-slate-800 text-lg">History Backup</h2>
            <button 
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-brand-600 uppercase tracking-widest bg-brand-50 px-2 py-1 rounded w-fit">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"/></svg>
            30 Days Retention
          </div>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-3">
          {history.length === 0 ? (
            <div className="text-center text-slate-400 mt-10">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <p className="text-sm font-medium">No history backups</p>
              <p className="text-[10px] mt-1 px-4">Your analyses are saved locally for 30 days before being automatically cleared.</p>
            </div>
          ) : (
            history.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelect(item)}
                className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-brand-200 hover:bg-brand-50 transition-all group relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-slate-700 text-sm truncate w-4/5 block">
                    {item.filename}
                  </span>
                  <span className="text-[10px] font-black text-brand-700 bg-brand-100 px-1.5 py-0.5 rounded shrink-0">
                    {item.rating}★
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mb-2 truncate font-medium">
                  {item.title}
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">
                    {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : 'Unknown'}
                  </div>
                  <div className="text-[9px] font-bold text-slate-300 group-hover:text-brand-400 transition-colors">
                    RESTORE →
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {history.length > 0 && (
          <div className="p-4 border-t border-slate-100 bg-slate-50">
            <button
              onClick={onClear}
              className="w-full py-2.5 text-xs text-red-600 hover:text-white font-black hover:bg-red-600 rounded-lg transition-all border border-red-100 hover:border-red-600 uppercase tracking-widest shadow-sm"
            >
              Clear All Backups
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default HistorySidebar;