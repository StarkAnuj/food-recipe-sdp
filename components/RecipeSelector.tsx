
import React, { useMemo, useState } from 'react';
import { Recipe, NutritionalGoal } from '../types';
import { Clock, ChefHat, Scale, ArrowLeft, ArrowRight, Bookmark, WifiOff } from 'lucide-react';
import { recipeStorageService } from '../services/recipeStorageService';

interface Props {
  recipes: Recipe[];
  goal: NutritionalGoal;
  setGoal: (g: NutritionalGoal) => void;
  onSelect: (r: Recipe) => void;
  onBack: () => void;
  offlineMode?: boolean;
  hideGoalControls?: boolean;
  emptyMessage?: string;
}

const createRecipeFallbackImage = (title: string, subtitle?: string) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="#172554" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#bg)" rx="48" />
      <circle cx="950" cy="180" r="180" fill="#f59e0b" opacity="0.15" />
      <circle cx="250" cy="650" r="220" fill="#3b82f6" opacity="0.18" />
      <text x="80" y="500" fill="#f8fafc" font-size="74" font-family="Arial, Helvetica, sans-serif" font-weight="700">${title}</text>
      <text x="82" y="565" fill="#fbbf24" font-size="28" font-family="Arial, Helvetica, sans-serif" letter-spacing="5">${subtitle || 'Generated recipe preview'}</text>
    </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const RecipeImage: React.FC<{ recipe: Recipe; offlineMode: boolean }> = ({ recipe, offlineMode }) => {
  const candidates = useMemo(() => {
    if (offlineMode) {
      return [createRecipeFallbackImage(recipe.name, recipe.nativeName)];
    }

    const fallbackPrompt = encodeURIComponent(`plated ${recipe.name} food photography`);
    const tagQuery = encodeURIComponent(
      `${recipe.name} ${recipe.cuisine} food`
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((token) => token.length > 2)
        .slice(0, 5)
        .join(',')
    );

    return [
      recipe.imageUrl,
      `https://loremflickr.com/1200/800/${tagQuery}/all`,
      `https://source.unsplash.com/1200x800/?${tagQuery}`,
      `https://image.pollinations.ai/prompt/${fallbackPrompt}?width=1200&height=800&model=flux&seed=7&nologo=true`,
      createRecipeFallbackImage(recipe.name, recipe.nativeName),
    ].filter((value): value is string => Boolean(value));
  }, [offlineMode, recipe]);

  const [imageIndex, setImageIndex] = useState(0);

  return (
    <img
      src={candidates[imageIndex]}
      alt={recipe.name}
      className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-1000"
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        setImageIndex((current) => Math.min(current + 1, candidates.length - 1));
      }}
    />
  );
};

const RecipeSelector: React.FC<Props> = ({ recipes, goal, setGoal, onSelect, onBack, offlineMode = false, hideGoalControls = false, emptyMessage }) => {
  const [savedRecipeIds, setSavedRecipeIds] = useState<Set<string>>(
    new Set(recipeStorageService.getSavedRecipes().map(r => r.id))
  );

  const handleSaveRecipe = (recipe: Recipe, e: React.MouseEvent) => {
    e.stopPropagation();
    if (savedRecipeIds.has(recipe.id)) {
      recipeStorageService.deleteRecipe(recipe.id);
      setSavedRecipeIds(prev => {
        const next = new Set(prev);
        next.delete(recipe.id);
        return next;
      });
    } else {
      recipeStorageService.saveRecipe(recipe);
      setSavedRecipeIds(prev => new Set(prev).add(recipe.id));
    }
  };

  return (
    <div className="flex-1 flex flex-col space-y-8 animate-in fade-in slide-in-from-bottom duration-500">
      {offlineMode && (
        <div className="rounded-2xl border border-blue-500/40 bg-blue-900/20 px-4 py-3 text-sm text-blue-200 flex items-center gap-2">
          <WifiOff className="w-4 h-4" />
          Offline Mode: Using local recipes only
        </div>
      )}

      <div className="flex justify-between items-end">
        <div>
          <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center gap-2 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Manifest
          </button>
          <h2 className="text-3xl font-bold">Recipe Intelligence</h2>
          <p className="text-slate-400">Synthesized culinary sequences based on visual audit</p>
        </div>
        {!hideGoalControls && <div className="flex gap-2">
          {Object.values(NutritionalGoal).map(g => (
            <button 
              key={g}
              onClick={() => setGoal(g)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-widest transition-all ${goal === g ? 'bg-blue-600 text-white' : 'glass text-slate-500 hover:text-slate-300'}`}
            >
              {g === NutritionalGoal.NONE ? 'ALL' : g.replace('_', ' ')}
            </button>
          ))}
        </div>}
      </div>

      {recipes.length === 0 && emptyMessage && (
        <div className="glass rounded-3xl border border-white/10 px-6 py-5 text-sm text-slate-300">
          {emptyMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {recipes.map((recipe) => (
          <div 
            key={recipe.id}
            className="glass flex flex-col rounded-[2.5rem] overflow-hidden border-white/5 hover:border-amber-500/30 transition-all group"
          >
            <div className="relative h-48 bg-slate-800 overflow-hidden">
              <RecipeImage recipe={recipe} offlineMode={offlineMode} />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent"></div>
              <div className="absolute bottom-4 left-6 right-6">
                <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-500 mb-1">{recipe.difficulty} Complexity</div>
                <h3 className="text-xl font-bold italic">{recipe.name}</h3>
                {recipe.nativeName && <div className="text-xs text-slate-400 font-light">{recipe.nativeName}</div>}
              </div>
            </div>

            <div className="p-6 space-y-4 flex-1">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 tracking-widest border-b border-white/5 pb-4">
                <div className="flex items-center gap-2"><Clock className="w-3 h-3" /> {recipe.totalTime}M</div>
                <div className="flex items-center gap-2"><ChefHat className="w-3 h-3" /> {recipe.ingredients.length} ELM</div>
                <div className="flex items-center gap-2 text-blue-400"><Scale className="w-3 h-3" /> {recipe.nutrition.calories} KCAL</div>
              </div>

              <div className="space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-600">Molecular Profile</div>
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">{recipe.molecularProfile}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {recipe.equipment.slice(0, 3).map(eq => (
                  <span key={eq} className="px-2 py-1 rounded bg-slate-900 border border-white/5 text-[9px] font-mono text-slate-500 uppercase">{eq}</span>
                ))}
              </div>

              {recipe.missingIngredients && recipe.missingIngredients.length > 0 && (
                <div className="space-y-2 border-t border-white/5 pt-4">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-amber-500">Missing Ingredients</div>
                  <div className="flex flex-wrap gap-2">
                    {recipe.missingIngredients.map((ingredient) => (
                      <a
                        key={`${recipe.id}-${ingredient.name}`}
                        href={ingredient.buyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-amber-300 transition-colors hover:bg-amber-500/20"
                      >
                        Buy {ingredient.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={() => onSelect(recipe)}
              className="w-full py-5 bg-white/5 hover:bg-amber-600 hover:text-black transition-all font-bold text-sm flex items-center justify-center gap-2 group/btn"
            >
              Initiate Execution Loop
              <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={(e) => handleSaveRecipe(recipe, e)}
              className={`w-full py-3 font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                savedRecipeIds.has(recipe.id)
                  ? 'bg-blue-600/30 text-blue-300 border-t border-white/5'
                  : 'bg-slate-900/50 text-slate-400 hover:bg-slate-900/80 border-t border-white/5'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${savedRecipeIds.has(recipe.id) ? 'fill-current' : ''}`} />
              {savedRecipeIds.has(recipe.id) ? 'Saved' : 'Save Recipe'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecipeSelector;
