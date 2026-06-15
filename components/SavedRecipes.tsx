import React, { useState, useEffect } from 'react';
import { ArrowLeft, Trash2, ChefHat, Clock, Scale } from 'lucide-react';
import { SavedRecipe, recipeStorageService } from '../services/recipeStorageService';

interface Props {
  onBack: () => void;
  onSelectRecipe?: (recipe: SavedRecipe) => void;
}

const SavedRecipes: React.FC<Props> = ({ onBack, onSelectRecipe }) => {
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);

  useEffect(() => {
    setSavedRecipes(recipeStorageService.getSavedRecipes());
  }, []);

  const handleDelete = (recipeId: string) => {
    if (confirm('Are you sure you want to delete this recipe?')) {
      recipeStorageService.deleteRecipe(recipeId);
      setSavedRecipes(recipeStorageService.getSavedRecipes());
    }
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to delete all saved recipes? This action cannot be undone.')) {
      recipeStorageService.clearAll();
      setSavedRecipes([]);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex-1 flex flex-col space-y-8 animate-in fade-in slide-in-from-bottom duration-500">
      <div className="flex justify-between items-end">
        <div>
          <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center gap-2 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Main Menu
          </button>
          <h2 className="text-3xl font-bold">Culinary Archive</h2>
          <p className="text-slate-400">Your personally curated recipe collection</p>
        </div>
        {savedRecipes.length > 0 && (
          <button
            onClick={handleClearAll}
            className="px-4 py-2 rounded-lg text-sm font-mono uppercase tracking-widest text-red-400 hover:bg-red-500/10 border border-red-500/30 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {savedRecipes.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <ChefHat className="w-16 h-16 mx-auto text-slate-600" />
            <h3 className="text-xl text-slate-400">No saved recipes yet</h3>
            <p className="text-slate-500 max-w-xs">
              Start by synthesizing recipes and clicking the Save button on your favorite dishes.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedRecipes.map((recipe) => (
            <div
              key={recipe.id}
              className="glass flex flex-col rounded-[2.5rem] overflow-hidden border-white/5 hover:border-amber-500/30 transition-all group"
            >
              {/* Recipe Header */}
              <div className="p-6 space-y-3 border-b border-white/5">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-500 mb-1">
                      {recipe.difficulty} Complexity
                    </div>
                    <h3 className="text-lg font-bold italic">{recipe.name}</h3>
                    {recipe.nativeName && (
                      <div className="text-xs text-slate-400 font-light">{recipe.nativeName}</div>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(recipe.id)}
                    className="p-2 rounded-lg text-red-400/60 hover:bg-red-500/10 hover:text-red-400 transition-colors flex-shrink-0"
                    title="Delete recipe"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Metadata */}
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 tracking-widest">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3" /> {recipe.totalTime}M
                  </div>
                  <div className="flex items-center gap-2">
                    <ChefHat className="w-3 h-3" /> {recipe.ingredients.length} ELM
                  </div>
                  <div className="flex items-center gap-2 text-blue-400">
                    <Scale className="w-3 h-3" /> {recipe.nutrition.calories} KCAL
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4 flex-1">
                <div className="space-y-3">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-slate-600">
                    Cuisine Type
                  </div>
                  <p className="text-sm text-slate-400">{recipe.cuisine}</p>
                </div>

                <div className="space-y-3">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-slate-600">
                    Ingredients Used
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recipe.ingredients.slice(0, 5).map((ingredient, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 rounded-lg bg-slate-900 border border-white/5 text-[9px] font-mono text-slate-400 uppercase"
                        title={ingredient}
                      >
                        {ingredient.split(' ')[0]}
                      </span>
                    ))}
                    {recipe.ingredients.length > 5 && (
                      <span className="px-2 py-1 text-[9px] font-mono text-slate-500">
                        +{recipe.ingredients.length - 5} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 border-t border-white/5 pt-4">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-slate-600">
                    Saved
                  </div>
                  <p className="text-[11px] text-slate-500">{formatDate(recipe.savedAt)}</p>
                </div>
              </div>

              {/* Cooking Steps */}
              <div className="p-6 space-y-3 border-t border-white/5">
                <div className="text-[10px] font-mono uppercase tracking-widest text-slate-600 mb-3">
                  Execution Steps
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {recipe.steps.map((step, idx) => (
                    <div key={idx} className="text-[11px] text-slate-400 leading-relaxed flex gap-3">
                      <span className="text-amber-500 font-bold flex-shrink-0">{idx + 1}.</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* View Button */}
              {onSelectRecipe && (
                <button
                  onClick={() => onSelectRecipe(recipe)}
                  className="w-full py-5 bg-white/5 hover:bg-blue-600 hover:text-white transition-all font-bold text-sm"
                >
                  View Full Recipe
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedRecipes;
