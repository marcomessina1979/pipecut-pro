import React from 'react';
import { Layers, Scissors, Trash2, Box, Scale } from 'lucide-react';
import { OptimizationResult } from '../types';

interface SummaryStatsProps {
  data: OptimizationResult['summary'];
}

const StatCard: React.FC<{ title: string; value: string; sub?: string; icon: React.ReactNode; colorClass: string }> = ({ title, value, sub, icon, colorClass }) => (
  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
    <div>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
    <div className={`p-2 rounded-lg ${colorClass} bg-opacity-10`}>
      {React.cloneElement(icon as React.ReactElement, { className: `w-5 h-5 ${colorClass.replace('bg-', 'text-')}` })}
    </div>
  </div>
);

const SummaryStats: React.FC<SummaryStatsProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="Total Bars"
        value={data.barsUsed.toString()}
        sub="Stock Required"
        icon={<Layers />}
        colorClass="bg-blue-600"
      />
      <StatCard
        title="Total Scrap"
        value={`${data.totalScrap.toLocaleString()} mm`}
        sub={`${data.scrapPercentage.toFixed(1)}% wasted`}
        icon={<Trash2 />}
        colorClass="bg-red-500"
      />
      <StatCard
        title="Total Cuts"
        value={data.totalCuts.toString()}
        sub={`${data.totalKerfAdded} mm lost to kerf`}
        icon={<Scissors />}
        colorClass="bg-amber-500"
      />
      <StatCard
        title="Net Material"
        value={`${(data.totalMaterialNeeded / 1000).toFixed(2)} m`}
        sub={`${data.totalPieces} segments`}
        icon={<Scale />}
        colorClass="bg-emerald-500"
      />
    </div>
  );
};

export default SummaryStats;