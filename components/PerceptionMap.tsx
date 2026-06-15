
import React from 'react';
import { BoundingBox, Ingredient } from '../types';
import { Activity, LayoutGrid, Database, Percent, RefreshCcw, Check } from 'lucide-react';

interface Props {
  image: string;
  detections: BoundingBox[];
  ingredients: Ingredient[];
  onProceed: () => void;
  onRescan: () => void;
}

const PerceptionMap: React.FC<Props> = ({ image, detections, ingredients, onProceed, onRescan }) => {
  const averageConfidence = detections.length > 0
    ? `${(detections.reduce((sum, detection) => sum + detection.confidence, 0) / detections.length * 100).toFixed(1)}%`
    : '0%';

  return (
    <div className="flex-1 flex flex-col space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold">Perception Map</h2>
          <p className="text-slate-400">Spatial ingredient distribution analysis</p>
        </div>
        <div className="flex gap-4">
          <button onClick={onRescan} className="flex items-center gap-2 px-6 py-3 glass rounded-2xl hover:bg-white/10 transition-colors">
            <RefreshCcw className="w-4 h-4" />
            Rescan
          </button>
          <button onClick={onProceed} className="flex items-center gap-2 px-8 py-3 bg-amber-600 rounded-2xl font-bold hover:bg-amber-500 transition-colors">
            Proceed to Intelligence
            <Check className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative aspect-video w-full rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-slate-900">
        <img src={`data:image/jpeg;base64,${image}`} alt="Food Scan" className="w-full h-full object-cover opacity-60" />
        
        {/* Render Detections */}
        <div className="absolute inset-0">
          {detections.map((d, i) => (
            <div 
              key={i}
              className="absolute border-2 border-amber-500/50 bg-amber-500/10 rounded-lg group cursor-help transition-all hover:bg-amber-500/20"
              style={{
                top: `${d.coordinates.ymin / 10}%`,
                left: `${d.coordinates.xmin / 10}%`,
                width: `${(d.coordinates.xmax - d.coordinates.xmin) / 10}%`,
                height: `${(d.coordinates.ymax - d.coordinates.ymin) / 10}%`,
              }}
            >
              <div className="absolute -top-7 left-0 bg-amber-500 text-black text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase flex items-center gap-1">
                {d.label}
                <span className="opacity-70">{(d.confidence * 100).toFixed(0)}%</span>
              </div>
            </div>
          ))}
        </div>

        {/* HUD Elements */}
        <div className="absolute top-6 left-6 flex flex-col gap-2">
           <div className="flex items-center gap-2 bg-black/40 backdrop-blur-sm border border-white/10 px-3 py-1.5 rounded-lg">
             <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
             <span className="text-[10px] font-mono tracking-widest uppercase">Visual Lock Active</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <DataCard icon={<LayoutGrid className="w-4 h-4 text-amber-500" />} label="Total Signals" value={detections.length.toString()} sub="Verified Nodes" />
        <DataCard icon={<Activity className="w-4 h-4 text-blue-500" />} label="Spatial Engine" value="Fused HUD" sub="Active Analysis" />
        <DataCard icon={<Database className="w-4 h-4 text-purple-500" />} label="Deep Recall" value="Active Audit" sub="Ingredient DB" />
        <DataCard icon={<Percent className="w-4 h-4 text-green-500" />} label="Confidence" value={averageConfidence} sub="Mean Aggregate" />
      </div>

      <div className="glass p-6 rounded-[2rem] border-white/10 space-y-4">
        <div>
          <h3 className="text-lg font-bold text-white">Detected Quantity Summary</h3>
          <p className="text-sm text-slate-400">Grouped totals inferred from the latest scan.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ingredients.map((ingredient) => (
            <div key={ingredient.id} className="rounded-2xl border border-white/5 bg-slate-950/40 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-white">{ingredient.name}</div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-slate-500">{ingredient.category}</div>
                </div>
                <div className="rounded-xl bg-amber-500/10 px-3 py-1 text-xs font-mono uppercase tracking-widest text-amber-400">
                  {ingredient.quantity} {ingredient.unit}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const DataCard = ({ icon, label, value, sub }: { icon: any, label: string, value: string, sub: string }) => (
  <div className="glass p-5 rounded-3xl border-white/5 space-y-1">
    <div className="flex items-center gap-2 mb-2">
      {icon}
      <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500">{label}</span>
    </div>
    <div className="text-xl font-bold">{value}</div>
    <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">{sub}</div>
  </div>
);

export default PerceptionMap;
