
import React from 'react';
import { Recipe } from '../types';
import { CheckCircle2, RefreshCw, BarChart3, Wind, Zap, Camera, Package, Trash2 } from 'lucide-react';

interface Props {
  recipe: Recipe;
  onRestart: () => void;
  onContinue: () => void;
  onAddNewInput: () => void;
}

const PostCompletion: React.FC<Props> = ({ recipe, onRestart, onContinue, onAddNewInput }) => {
  const protein = recipe.nutrition.protein || 0;
  const carbs = recipe.nutrition.carbs || 0;
  const fat = recipe.nutrition.fat || 0;
  const totalMacros = protein + carbs + fat;
  const calories = recipe.nutrition.calories || Math.round(protein * 4 + carbs * 4 + fat * 9);
  const proteinPercent = totalMacros > 0 ? (protein / totalMacros) * 100 : 0;
  const carbsPercent = totalMacros > 0 ? (carbs / totalMacros) * 100 : 0;
  const fatPercent = totalMacros > 0 ? (fat / totalMacros) * 100 : 0;

  return (
    <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto space-y-12 animate-in zoom-in duration-500">
      <div className="text-center space-y-6">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-500/10 border border-green-500/20 mb-4 animate-bounce">
          <CheckCircle2 className="w-12 h-12 text-green-500" />
        </div>
        <div className="space-y-2">
          <h1 className="text-5xl font-bold tracking-tight text-white">Surgical Synthesis Complete</h1>
          <div className="text-green-500 font-mono text-sm tracking-[0.3em] uppercase">Cognitive Sequence Concluded</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        <div className="glass p-8 rounded-[3rem] space-y-8">
          <div className="flex items-center gap-3">
             <BarChart3 className="w-5 h-5 text-blue-500" />
             <span className="text-xs font-mono uppercase tracking-widest text-slate-500">Molecular Macro Distribution</span>
          </div>
          
          <div className="flex items-center justify-center py-4">
             <div className="relative w-48 h-48">
               <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                 <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#1e293b" strokeWidth="3" />
                 <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#3b82f6" strokeWidth="3" strokeDasharray={`${proteinPercent}, 100`} />
                 <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray={`${carbsPercent}, 100`} strokeDashoffset={-proteinPercent} />
                 <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray={`${fatPercent}, 100`} strokeDashoffset={-(proteinPercent + carbsPercent)} />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <div className="text-2xl font-bold text-white">{calories}</div>
                 <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Kcal Consumed</div>
               </div>
             </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <MacroStat label="Protein" value={`${protein}g`} color="bg-blue-500" />
            <MacroStat label="Carbs" value={`${carbs}g`} color="bg-amber-500" />
            <MacroStat label="Fats" value={`${fat}g`} color="bg-green-500" />
          </div>
        </div>

        <div className="glass p-8 rounded-[3rem] space-y-6 flex flex-col">
          <div className="flex items-center gap-3">
             <Wind className="w-5 h-5 text-purple-500" />
             <span className="text-xs font-mono uppercase tracking-widest text-slate-500">System State Controls</span>
          </div>

          <div className="flex-1 space-y-4">
            <button 
              onClick={onContinue}
              className="w-full flex items-center gap-4 p-5 bg-blue-600 rounded-3xl font-bold text-white hover:bg-blue-500 transition-all group"
            >
              <div className="p-2 bg-white/10 rounded-xl">
                <Package className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm">Resume Manifest Audit</div>
                <div className="text-[10px] font-mono text-white/50 uppercase">Continue with remaining items</div>
              </div>
            </button>

            <button 
              onClick={onAddNewInput}
              className="w-full flex items-center gap-4 p-5 glass rounded-3xl font-bold text-white hover:bg-white/10 transition-all group"
            >
              <div className="p-2 bg-white/10 rounded-xl">
                <Camera className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm">Expand Visual Field</div>
                <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Add more ingredients</div>
              </div>
            </button>

            <button 
              onClick={onRestart}
              className="w-full flex items-center gap-4 p-5 glass rounded-3xl font-bold text-rose-400 border-rose-500/20 hover:bg-rose-950/30 transition-all group"
            >
              <div className="p-2 bg-rose-500/10 rounded-xl">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-sm uppercase tracking-widest">Emergency System Reset</div>
                <div className="text-[10px] font-mono text-rose-500/40 uppercase">Purge all inventory data</div>
              </div>
            </button>
          </div>

          <div className="pt-4 border-t border-white/5">
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">Molecular Efficiency</div>
            <div className="text-xs text-slate-400">Inventory was automatically reduced by {recipe.usedIngredientIds?.length || 0} active nodes.</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 pt-4">
        <div className="text-[10px] font-mono uppercase tracking-[0.5em] text-slate-700">Sequence Terminated Gracefully :: v6.2.x</div>
      </div>
    </div>
  );
};

const MacroStat = ({ label, value, color }: { label: string, value: string, color: string }) => (
  <div className="text-center">
    <div className={`w-2 h-2 rounded-full ${color} mx-auto mb-1`}></div>
    <div className="text-lg font-bold text-white">{value}</div>
    <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{label}</div>
  </div>
);

export default PostCompletion;
