import React, { useMemo, useState } from 'react';
import { ArrowLeft, Plus, Trash2, Zap, WifiOff } from 'lucide-react';
import { CuisineType } from '../types';

interface Props {
  onBack: () => void;
  onGenerate: (ingredientNames: string[], cuisine: CuisineType) => void;
  initialIngredients?: string[];
}

const OfflineManualMode: React.FC<Props> = ({ onBack, onGenerate, initialIngredients = [] }) => {
  const [ingredientInput, setIngredientInput] = useState('');
  const [manualIngredients, setManualIngredients] = useState<string[]>(initialIngredients);
  const [cuisine, setCuisine] = useState<CuisineType>(CuisineType.ITALIAN);

  const uniqueIngredients = useMemo(
    () => Array.from(new Set(manualIngredients.map((name) => name.trim()).filter(Boolean))),
    [manualIngredients]
  );

  const addIngredient = () => {
    const next = ingredientInput.trim();
    if (!next) return;
    setManualIngredients((prev) => [...prev, next]);
    setIngredientInput('');
  };

  const removeIngredient = (index: number) => {
    setManualIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex-1 flex flex-col space-y-8 animate-in fade-in duration-500">
      <div className="rounded-2xl border border-blue-500/40 bg-blue-900/20 px-4 py-3 text-sm text-blue-200 flex items-center gap-2">
        <WifiOff className="w-4 h-4" />
        Offline Mode: Using local recipes only
      </div>

      <div className="flex justify-between items-end">
        <div>
          <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center gap-2 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <h2 className="text-3xl font-bold">Offline Manual Mode</h2>
          <p className="text-slate-400">Add ingredients manually and generate recipes from local dataset</p>
        </div>

        <button
          onClick={() => onGenerate(uniqueIngredients, cuisine)}
          disabled={uniqueIngredients.length === 0}
          className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl font-bold shadow-xl shadow-orange-600/20 hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100"
        >
          Generate Recipes
          <Zap className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-4">
          <div className="glass rounded-3xl border border-white/5 p-4 flex gap-3">
            <input
              value={ingredientInput}
              onChange={(event) => setIngredientInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addIngredient();
                }
              }}
              placeholder="Type ingredient (e.g., tomato)"
              className="flex-1 rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
            />
            <button
              onClick={addIngredient}
              className="px-5 py-3 rounded-2xl bg-amber-600 text-white font-semibold hover:bg-amber-500 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>

          {manualIngredients.length === 0 ? (
            <div className="glass rounded-3xl border border-white/5 p-6 text-sm text-slate-400">
              No ingredients added yet. Add ingredients manually to generate local recipe suggestions.
            </div>
          ) : (
            <div className="space-y-3">
              {manualIngredients.map((name, index) => (
                <div key={`${name}-${index}`} className="glass rounded-2xl border border-white/5 px-5 py-4 flex items-center justify-between">
                  <span className="font-medium">{name}</span>
                  <button
                    onClick={() => removeIngredient(index)}
                    className="p-2 rounded-xl bg-rose-900/20 text-rose-500 hover:bg-rose-900/40 transition-colors"
                    title="Remove ingredient"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="w-full lg:w-80 space-y-6">
          <div className="glass p-6 rounded-3xl border-white/10">
            <h3 className="text-sm font-mono uppercase tracking-[0.2em] text-slate-500 mb-6">Cuisine Architecture</h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(CuisineType).map((type) => (
                <button
                  key={type}
                  onClick={() => setCuisine(type)}
                  className={`p-3 rounded-xl text-xs font-bold transition-all border ${cuisine === type ? 'bg-amber-600/20 border-amber-500 text-amber-500' : 'bg-slate-900 border-white/5 text-slate-500 hover:border-white/10'}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="glass p-6 rounded-3xl border-white/10 bg-gradient-to-br from-blue-900/10 to-transparent">
            <div className="flex items-center gap-2 text-blue-400 mb-2">
              <WifiOff className="w-4 h-4" />
              <span className="text-[10px] font-mono tracking-widest uppercase">Offline Static Engine</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              No external API calls are used in this mode. Recipes are selected only from the local static dataset.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfflineManualMode;
