import React from 'react';
import { UsedBar } from '../types';

interface BarVisualProps {
  bar: UsedBar;
}

const BarVisual: React.FC<BarVisualProps> = ({ bar }) => {
  const colors = [
    'bg-blue-500',
    'bg-indigo-500',
    'bg-violet-500',
    'bg-purple-500',
    'bg-fuchsia-500',
    'bg-pink-500',
    'bg-rose-500',
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-4 mb-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-bold text-slate-700">Bar #{bar.id}</h3>
        <div className="text-sm text-slate-500">
          <span className="font-medium text-slate-900">{bar.capacity}mm</span> capacity
          <span className="mx-2">•</span>
          <span className="font-medium text-red-600">{bar.waste}mm</span> scrap
        </div>
      </div>

      {/* Visual Bar */}
      <div className="relative w-full h-12 bg-slate-100 rounded-md border border-slate-300 flex overflow-hidden mb-4">
        {bar.segments.map((seg, idx) => {
          // Calculate width percentage
          const widthPct = (seg.length / bar.capacity) * 100;
          const color = colors[idx % colors.length];
          
          return (
            <div
              key={`${bar.id}-${idx}`}
              style={{ width: `${widthPct}%` }}
              className={`h-full ${color} border-r border-white/20 flex items-center justify-center relative group hover:opacity-90 transition-opacity cursor-default`}
              title={`${seg.label}: ${seg.length}mm`}
            >
              <span className="text-[10px] md:text-xs text-white font-semibold truncate px-1 pointer-events-none">
                {seg.length}
              </span>
              {/* Tooltip fallback for very small segments */}
              <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 hidden group-hover:block z-10 bg-slate-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap shadow-lg">
                {seg.label} ({seg.length}mm)
              </div>
            </div>
          );
        })}
        {/* Scrap representation */}
        <div 
            className="flex-grow h-full bg-stripe-pattern opacity-30" 
            title={`Scrap: ${bar.waste}mm`}
        ></div>
      </div>

      {/* Text Detail */}
      <div className="text-sm text-slate-600 font-mono break-all bg-slate-50 p-3 rounded border border-slate-200">
        <div className="flex flex-wrap gap-y-1 items-center">
           <span className="text-slate-400 mr-2">[Start]</span>
           {bar.segments.map((seg, idx) => (
             <React.Fragment key={idx}>
                {idx > 0 && (
                    <span className="mx-1 text-amber-600 font-bold text-xs flex flex-col items-center leading-none">
                        <span>|</span>
                        <span className="text-[9px] uppercase opacity-70">cut</span>
                    </span>
                )}
                <span className="font-medium text-slate-800">
                    {seg.label} <span className="text-slate-500">({seg.length})</span>
                </span>
             </React.Fragment>
           ))}
           <span className="mx-2 text-slate-300">///</span>
           <span className="text-red-500 font-semibold">SCRAP {bar.waste}</span>
        </div>
      </div>
      
      {/* Custom stripe pattern for scrap */}
      <style>{`
        .bg-stripe-pattern {
          background-image: linear-gradient(45deg, #000000 25%, transparent 25%, transparent 50%, #000000 50%, #000000 75%, transparent 75%, transparent);
          background-size: 10px 10px;
        }
      `}</style>
    </div>
  );
};

export default BarVisual;