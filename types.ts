
export enum WorkflowStep {
  LANDING = 'LANDING',
  SIGN_IN = 'SIGN_IN',
  PROFILE = 'PROFILE',
  PLANNER = 'PLANNER',
  SHOPPING_LIST = 'SHOPPING_LIST',
  SCAN = 'SCAN',
  PROCESSING = 'PROCESSING',
  PERCEPTION = 'PERCEPTION',
  INGREDIENTS = 'INGREDIENTS',
  OFFLINE_MANUAL = 'OFFLINE_MANUAL',
  RECIPES = 'RECIPES',
  SAVED_RECIPES = 'SAVED_RECIPES',
  COOKING = 'COOKING',
  POST_COMPLETION = 'POST_COMPLETION',
  API_CONFIG = 'API_CONFIG'
}

export enum CuisineType {
  ITALIAN = 'ITALIAN',
  INDIAN = 'INDIAN',
  JAPANESE = 'JAPANESE',
  MEXICAN = 'MEXICAN',
  FRENCH = 'FRENCH',
  THAI = 'THAI',
  CHINESE = 'CHINESE'
}

export enum NutritionalGoal {
  NONE = 'NONE',
  LOW_CALORIE = 'LOW_CALORIE',
  HIGH_PROTEIN = 'HIGH_PROTEIN',
  LOW_CARB = 'LOW_CARB',
  BALANCED = 'BALANCED'
}

export interface BoundingBox {
  coordinates: {
    ymin: number;
    xmin: number;
    ymax: number;
    xmax: number;
  };
  label: string;
  confidence: number;
}

export interface MissingIngredient {
  name: string;
  buyUrl: string;
}

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  source?: 'detected' | 'manual';
  addedDate?: string;
  expiryDate?: string;
  status: 'pending' | 'confirmed' | 'rejected';
  category: string;
  aromaticProfile: string;
  structuralQuality: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Recipe {
  id: string;
  name: string;
  nativeName?: string;
  imageUrl?: string;
  imagePrompt?: string;
  cuisine: CuisineType;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  prepTime: number;
  cookTime: number;
  totalTime: number;
  nutrition: {
    protein: number;
    carbs: number;
    fat: number;
    calories: number;
  };
  steps: string[];
  molecularProfile: string;
  aromaticProfile: string;
  ingredients: string[]; // Human readable ingredient list with quantities
  usedIngredientIds: string[]; // Mapping back to the Inventory IDs
  missingIngredients?: MissingIngredient[];
  equipment: string[];
}

export interface UserProfile {
  name: string;
  email: string;
  spiceLevel: number;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  dietMode: 'Any' | 'Vegetarian' | 'High Protein' | 'Low Carb';
}
