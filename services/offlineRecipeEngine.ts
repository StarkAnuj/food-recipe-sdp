import { CuisineType, Recipe } from '../types';
import { STATIC_RECIPES, StaticRecipe } from '../staticRecipes';

type MacroProfile = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

// Approximate per-serving macros for common static dataset ingredients.
const BASE_MACROS: Record<string, MacroProfile> = {
  egg: { calories: 72, protein: 6, carbs: 0.4, fat: 5 },
  tomato: { calories: 22, protein: 1, carbs: 4.8, fat: 0.2 },
  onion: { calories: 44, protein: 1.2, carbs: 10.3, fat: 0.1 },
  garlic: { calories: 4, protein: 0.2, carbs: 1, fat: 0 },
  pasta: { calories: 210, protein: 7, carbs: 42, fat: 1.3 },
  rice: { calories: 205, protein: 4.3, carbs: 44.5, fat: 0.4 },
  bread: { calories: 80, protein: 3, carbs: 15, fat: 1 },
  milk: { calories: 103, protein: 8, carbs: 12, fat: 2.4 },
  butter: { calories: 102, protein: 0.1, carbs: 0, fat: 11.5 },
  'olive oil': { calories: 119, protein: 0, carbs: 0, fat: 13.5 },
  'soy sauce': { calories: 10, protein: 1, carbs: 1, fat: 0 },
  tortilla: { calories: 120, protein: 3, carbs: 22, fat: 2.5 },
  potato: { calories: 163, protein: 4.3, carbs: 37, fat: 0.2 },
  chicken: { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  tofu: { calories: 94, protein: 10, carbs: 2.3, fat: 5.9 },
  cheese: { calories: 113, protein: 7, carbs: 0.9, fat: 9.3 },
  spinach: { calories: 7, protein: 0.9, carbs: 1.1, fat: 0.1 },
  carrot: { calories: 25, protein: 0.6, carbs: 6, fat: 0.1 },
  'bell pepper': { calories: 31, protein: 1, carbs: 6, fat: 0.3 },
  broccoli: { calories: 31, protein: 2.5, carbs: 6, fat: 0.3 },
};

const FALLBACK_MACROS: MacroProfile = {
  calories: 35,
  protein: 1,
  carbs: 5,
  fat: 1,
};

export class OfflineRecipeEngine {
  private normalizeName(value: string): string {
    return value.trim().toLowerCase();
  }

  private cuisineMatches(staticCuisine: string, targetCuisine: CuisineType): boolean {
    return this.normalizeName(staticCuisine) === this.normalizeName(targetCuisine);
  }

  private matchesIngredientName(needle: string, haystack: string[]): boolean {
    if (haystack.some((value) => value.includes(needle) || needle.includes(value))) {
      return true;
    }

    const needleWords = needle.split(/\s+/);
    const haystackWords = haystack.flatMap((v) => v.split(/\s+/));
    return needleWords.some((nw) =>
      haystackWords.some((hw) => hw === nw || hw.startsWith(nw) || nw.startsWith(hw))
    );
  }

  private difficultyToRecipeDifficulty(value: string): Recipe['difficulty'] {
    const normalized = this.normalizeName(value);
    if (normalized === 'easy') return 'Beginner';
    if (normalized === 'medium') return 'Intermediate';
    if (normalized === 'hard') return 'Advanced';
    return 'Beginner';
  }

  private mapStaticCuisine(staticCuisine: string, fallbackCuisine: CuisineType): CuisineType {
    const normalized = this.normalizeName(staticCuisine);
    const match = Object.values(CuisineType).find(
      (cuisine) => this.normalizeName(cuisine) === normalized
    );
    return match ?? fallbackCuisine;
  }

  private scoreStaticRecipes(
    recipes: StaticRecipe[],
    detectedIngredients: string[]
  ): { recipe: StaticRecipe; score: number; matchedCore: number }[] {
    const OVERLAP_THRESHOLD = 0.3;

    return recipes
      .map((recipe) => {
        const coreIngredients = recipe.ingredientsNeeded
          .filter((item) => !item.missing)
          .map((item) => this.normalizeName(item.name));

        if (coreIngredients.length === 0) {
          return { recipe, score: 0, matchedCore: 0 };
        }

        const matchedCore = coreIngredients.filter((core) =>
          this.matchesIngredientName(core, detectedIngredients)
        ).length;

        return {
          recipe,
          score: matchedCore / coreIngredients.length,
          matchedCore,
        };
      })
      .filter((entry) => entry.score >= OVERLAP_THRESHOLD)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.matchedCore - a.matchedCore;
      });
  }

  private extractAmountValue(amount: string): number {
    const normalized = this.normalizeName(amount);
    const fractionMatch = normalized.match(/(\d+)\s*\/\s*(\d+)/);
    if (fractionMatch) {
      const numerator = Number.parseFloat(fractionMatch[1]);
      const denominator = Number.parseFloat(fractionMatch[2]);
      if (denominator > 0) {
        return numerator / denominator;
      }
    }

    const numberMatch = normalized.match(/\d+(?:\.\d+)?/);
    if (!numberMatch) return 1;

    return Number.parseFloat(numberMatch[0]);
  }

  private amountToMultiplier(amount: string): number {
    const normalized = this.normalizeName(amount);
    const value = this.extractAmountValue(normalized);

    if (normalized.includes('kg')) return value * 10;
    if (normalized.includes('g')) return value / 100;
    if (normalized.includes('ml')) return value / 240;
    if (normalized.includes('cup')) return value;
    if (normalized.includes('tbsp')) return value / 16;
    if (normalized.includes('tsp')) return value / 48;
    if (normalized.includes('clove')) return value / 3;

    return value;
  }

  private macroForIngredient(name: string): MacroProfile {
    const normalized = this.normalizeName(name);

    for (const [key, macro] of Object.entries(BASE_MACROS)) {
      if (normalized.includes(key) || key.includes(normalized)) {
        return macro;
      }
    }

    return FALLBACK_MACROS;
  }

  private estimateNutrition(staticRecipe: StaticRecipe): Recipe['nutrition'] {
    const totals = staticRecipe.ingredientsNeeded.reduce(
      (acc, ingredient) => {
        const base = this.macroForIngredient(ingredient.name);
        const multiplier = Math.max(0.2, this.amountToMultiplier(ingredient.amount));

        acc.protein += base.protein * multiplier;
        acc.carbs += base.carbs * multiplier;
        acc.fat += base.fat * multiplier;
        acc.calories += base.calories * multiplier;

        return acc;
      },
      { protein: 0, carbs: 0, fat: 0, calories: 0 }
    );

    return {
      protein: Math.max(1, Math.round(totals.protein)),
      carbs: Math.max(1, Math.round(totals.carbs)),
      fat: Math.max(1, Math.round(totals.fat)),
      calories: Math.max(20, Math.round(totals.calories)),
    };
  }

  private toRecipe(staticRecipe: StaticRecipe, fallbackCuisine: CuisineType): Recipe {
    const ingredientLines = staticRecipe.ingredientsNeeded.map(
      (item) => `${item.name} (${item.amount})`
    );

    const prepTime = Math.max(1, Math.round(staticRecipe.duration * 0.4));
    const cookTime = Math.max(0, staticRecipe.duration - prepTime);

    return {
      id: `offline-${staticRecipe.id}`,
      name: staticRecipe.title,
      imagePrompt: staticRecipe.imagePrompt,
      cuisine: this.mapStaticCuisine(staticRecipe.cuisine, fallbackCuisine),
      difficulty: this.difficultyToRecipeDifficulty(staticRecipe.difficulty),
      prepTime,
      cookTime,
      totalTime: staticRecipe.duration,
      nutrition: this.estimateNutrition(staticRecipe),
      steps: staticRecipe.steps,
      molecularProfile: staticRecipe.rationale,
      aromaticProfile: staticRecipe.nutritionalInsight,
      ingredients: ingredientLines,
      usedIngredientIds: [],
      missingIngredients: staticRecipe.ingredientsNeeded
        .filter((item) => item.missing)
        .map((item) => ({
          name: `${item.name} (${item.amount})`,
          buyUrl: '',
        })),
      equipment: [],
    };
  }

  generateRecipes(manualIngredients: string[], cuisine: CuisineType): Recipe[] {
    const normalizedIngredients = manualIngredients
      .map((name) => this.normalizeName(name))
      .filter(Boolean);

    if (normalizedIngredients.length === 0) {
      return [];
    }

    const cuisineRecipes = STATIC_RECIPES.filter((recipe) =>
      this.cuisineMatches(recipe.cuisine, cuisine)
    );

    const ranked = this.scoreStaticRecipes(cuisineRecipes, normalizedIngredients).slice(0, 3);

    return ranked.map(({ recipe }) => this.toRecipe(recipe, cuisine));
  }
}
