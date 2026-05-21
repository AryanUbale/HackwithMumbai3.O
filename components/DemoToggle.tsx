'use client';

import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

export default function DemoToggle() {
  const [demoMode, setDemoMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDemoMode(localStorage.getItem('demo_mode') === 'true');
  }, []);

  const handleToggle = () => {
    const nextMode = !demoMode;
    setDemoMode(nextMode);
    localStorage.setItem('demo_mode', nextMode ? 'true' : 'false');
    
    // Initialize demo balance if enabling
    if (nextMode) {
      if (!localStorage.getItem('demo_usdm_balance')) {
        localStorage.setItem('demo_usdm_balance', '500');
      }
    }
    
    // Reload to apply changes across the app
    window.location.reload();
  };

  if (!mounted) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      <div className="flex items-center gap-3 bg-slate-950/80 backdrop-blur-md border border-white/10 p-3 rounded-2xl shadow-2xl hover:border-violet-500/30 transition-all duration-300">
        <div className="p-1.5 rounded-lg bg-violet-600/10 border border-violet-500/20 text-violet-400">
          <Sparkles className="h-4 w-4 animate-pulse" />
        </div>
        
        <div className="flex flex-col text-left">
          <span className="text-[10px] uppercase font-bold text-slate-500 leading-none">Presentation</span>
          <span className="text-xs font-bold text-white mt-0.5 leading-none">Demo Mode</span>
        </div>

        {/* Toggle Switch */}
        <button
          onClick={handleToggle}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            demoMode ? 'bg-violet-600' : 'bg-slate-800'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              demoMode ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
