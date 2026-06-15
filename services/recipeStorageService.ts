import { Recipe } from '../types';

const SAVED_RECIPES_KEY = 'culinarylens_saved_recipes';

export interface SavedRecipe extends Recipe {
  savedAt: number; // timestamp
}

export const recipeStorageService = {
  /**
   * Save a recipe to localStorage
   */
  saveRecipe: (recipe: Recipe): SavedRecipe => {
    const savedRecipe: SavedRecipe = {
      ...recipe,
      savedAt: Date.now(),
    };

    const saved = recipeStorageService.getSavedRecipes();
    
    // Check if recipe already exists
    const exists = saved.some(r => r.id === recipe.id);
    if (!exists) {
      saved.push(savedRecipe);
      localStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(saved));
    }

    return savedRecipe;
  },

  /**
   * Get all saved recipes from localStorage
   */
  getSavedRecipes: (): SavedRecipe[] => {
    const stored = localStorage.getItem(SAVED_RECIPES_KEY);
    if (!stored) return [];
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  },

  /**
   * Delete a saved recipe by ID
   */
  deleteRecipe: (recipeId: string): void => {
    const saved = recipeStorageService.getSavedRecipes();
    const filtered = saved.filter(r => r.id !== recipeId);
    localStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(filtered));
  },

  /**
   * Clear all saved recipes
   */
  clearAll: (): void => {
    localStorage.removeItem(SAVED_RECIPES_KEY);
  },

  /**
   * Check if a recipe is already saved
   */
  isRecipeSaved: (recipeId: string): boolean => {
    const saved = recipeStorageService.getSavedRecipes();
    return saved.some(r => r.id === recipeId);
  },

  /**
   * Get a saved recipe by ID
   */
  getRecipeById: (recipeId: string): SavedRecipe | null => {
    const saved = recipeStorageService.getSavedRecipes();
    return saved.find(r => r.id === recipeId) || null;
  },
};
