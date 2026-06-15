
import React from 'react';

interface Props {
  status: string;
}

const ProcessingScreen: React.FC<Props> = ({ status }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-700">
      <div className="relative">
        <div className="w-32 h-32 border-4 border-amber-500/20 rounded-full animate-spin border-t-amber-500"></div>
        <div className="absolute inset-0 flex items-center justify-center font-mono text-amber-500 text-sm">
          {Math.floor(Math.random() * 20 + 75)}%
        </div>
      </div>

      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold tracking-widest uppercase">{status}</h2>
        <p className="text-slate-400 font-light max-w-sm">
          Auditing culinary signals and aligning molecular flavor matrices. 
          Estimated time: ~5-10s
        </p>
      </div>

      <div className="w-64 h-1 bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-amber-600 to-orange-600 animate-pulse"></div>
      </div>
    </div>
  );
};

export default ProcessingScreen;
