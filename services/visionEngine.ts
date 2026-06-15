
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { BoundingBox, Ingredient, Recipe, CuisineType, NutritionalGoal, MissingIngredient } from "../types";
import { STATIC_RECIPES, StaticRecipe } from "../staticRecipes";
import { getIngredientExpiryDate } from "../foodDetectionDataset";

export class VisionEngine {
  private ai: GoogleGenAI | null = null;
  // Note: For a production app, you would obtain this from process.env or a secure vault.
  // We use a placeholder here for the "Online Model" integration demonstration.
  private readonly HF_API_URL = "https://api-inference.huggingface.co/models/valentina/food-object-detection";

  constructor(apiKey: string | null) {
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey });
    }
  }

  setApiKey(apiKey: string) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async validateKey(): Promise<boolean> {
    if (!this.ai) return false;
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: 'ping',
      });
      return !!response.text;
    } catch (e) {
      return false;
    }
  }

  async generateSpeech(text: string): Promise<string> {
    if (!this.ai) throw new Error("API Key not configured");
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Puck' },
          },
        },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("Failed to generate audio");
    return base64Audio;
  }

  private normalizeName(value: string): string {
    return value.trim().toLowerCase();
  }

  private cuisineMatches(staticCuisine: string, targetCuisine: CuisineType): boolean {
    return this.normalizeName(staticCuisine) === this.normalizeName(targetCuisine);
  }

  private difficultyToRecipeDifficulty(value: string): Recipe["difficulty"] {
    const normalized = this.normalizeName(value);
    if (normalized === "easy") return "Beginner";
    if (normalized === "medium") return "Intermediate";
    if (normalized === "hard") return "Advanced";
    return "Beginner";
  }

  private mapStaticCuisine(staticCuisine: string, fallbackCuisine: CuisineType): CuisineType {
    const normalized = this.normalizeName(staticCuisine);
    const match = Object.values(CuisineType).find(
      (cuisine) => this.normalizeName(cuisine) === normalized
    );
    return match ?? fallbackCuisine;
  }

  private buildRecipeImageUrl(imagePrompt: string): string {
    const concisePrompt = imagePrompt
      .replace(/[^a-zA-Z0-9\s,-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);
    const tagQuery = encodeURIComponent(
      concisePrompt
        .toLowerCase()
        .split(/\s+/)
        .filter((token) => token.length > 2)
        .slice(0, 5)
        .join(',') || 'food,recipe'
    );
    return `https://loremflickr.com/1200/800/${tagQuery}/all`;
  }

  private buildPurchaseUrl(ingredientName: string): string {
    return `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(ingredientName)}`;
  }

  private toMissingIngredient(name: string): MissingIngredient {
    return {
      name,
      buyUrl: this.buildPurchaseUrl(name),
    };
  }

  private extractIngredientName(ingredientLine: string): string {
    return ingredientLine.replace(/\s*\([^)]*\)\s*$/, '').trim();
  }

  private cleanIngredientText(value: string): string {
    return value
      .replace(/\bID\s*:\s*ing-[\w-]+\b/gi, '')
      .replace(/^\s*missing\s+/i, '')
      .replace(/\s*\|\s*id\s*:[^,)]*/gi, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[-:,\s]+|[-:,\s]+$/g, '')
      .trim();
  }

  private parseIngredientLine(ingredientLine: string): { name: string; amount: string } | null {
    const cleanedLine = this.cleanIngredientText(ingredientLine);
    if (!cleanedLine) {
      return null;
    }

    const parenthesesMatch = cleanedLine.match(/^(.*?)\s*\((.*?)\)\s*$/);
    if (parenthesesMatch) {
      return {
        name: this.cleanIngredientText(parenthesesMatch[1]),
        amount: this.cleanIngredientText(parenthesesMatch[2]),
      };
    }

    const leadingAmountMatch = cleanedLine.match(/^((?:\d+[\d/.]*|\d*\/\d+)\s*[a-zA-Z][a-zA-Z\s-]*)\s+(.+)$/);
    if (leadingAmountMatch) {
      return {
        amount: this.cleanIngredientText(leadingAmountMatch[1]),
        name: this.cleanIngredientText(leadingAmountMatch[2]),
      };
    }

    return {
      name: cleanedLine,
      amount: '',
    };
  }

  private estimateNutritionFromIngredients(ingredients: Ingredient[]): Recipe['nutrition'] {
    const totals = ingredients.reduce(
      (acc, ingredient) => {
        acc.protein += ingredient.protein || 0;
        acc.carbs += ingredient.carbs || 0;
        acc.fat += ingredient.fat || 0;
        acc.calories += ingredient.calories || 0;
        return acc;
      },
      { protein: 0, carbs: 0, fat: 0, calories: 0 }
    );

    const macroDerivedCalories = Math.round(totals.protein * 4 + totals.carbs * 4 + totals.fat * 9);

    return {
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
      calories: Math.round(totals.calories || macroDerivedCalories),
    };
  }

  private ensureQuantitiesInSteps(steps: string[], ingredients: string[]): string[] {
    const normalizedIngredients = ingredients
      .map((ingredientLine) => this.parseIngredientLine(ingredientLine))
      .filter((value): value is { name: string; amount: string } => Boolean(value && value.name));

    const prepStep = normalizedIngredients.length > 0
      ? `Prepare ingredients: ${normalizedIngredients.map((item) => item.amount ? `${item.amount} ${item.name}` : item.name).join(', ')}.`
      : null;

    const patchedSteps = steps.map((step) => {
      let updatedStep = this.cleanIngredientText(step);

      for (const ingredient of normalizedIngredients) {
        const escapedName = ingredient.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`\\b${escapedName}\\b`, 'i');

        if (ingredient.amount && regex.test(updatedStep) && !updatedStep.toLowerCase().includes(ingredient.amount.toLowerCase())) {
          updatedStep = updatedStep.replace(regex, `${ingredient.amount} ${ingredient.name}`);
        }
      }

      return updatedStep;
    });

    if (!prepStep) {
      return patchedSteps;
    }

    return [prepStep, ...patchedSteps];
  }

  private matchesIngredientName(needle: string, haystack: string[]): boolean {
    // Direct substring match
    if (haystack.some((value) => value.includes(needle) || needle.includes(value))) {
      return true;
    }
    // Fuzzy word-level match: check if any word in needle matches any word in haystack
    const needleWords = needle.split(/\s+/);
    const haystackWords = haystack.flatMap((v) => v.split(/\s+/));
    return needleWords.some((nw) =>
      haystackWords.some((hw) => hw === nw || hw.startsWith(nw) || nw.startsWith(hw))
    );
  }

  private scoreStaticRecipes(
    recipes: StaticRecipe[],
    detectedIngredients: string[]
  ): { recipe: StaticRecipe; score: number; matchedCore: number }[] {
    const OVERLAP_THRESHOLD = 0.3; // 30% threshold for ingredient overlap
    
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

        const score = matchedCore / coreIngredients.length;
        
        // Debug logging for each recipe
        if (score > 0) {
          console.log(`[Recipe Match] ${recipe.title}: ${matchedCore}/${coreIngredients.length} cores matched (${(score * 100).toFixed(1)}%)`);
        }

        return {
          recipe,
          score,
          matchedCore,
        };
      })
      .filter((entry) => entry.score >= OVERLAP_THRESHOLD)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.matchedCore - a.matchedCore;
      });
  }

  private goalFitScore(recipe: Recipe, goal: NutritionalGoal): number {
    const calories = Math.max(1, recipe.nutrition.calories || 1);
    const protein = Math.max(0, recipe.nutrition.protein || 0);
    const carbs = Math.max(0, recipe.nutrition.carbs || 0);
    const fat = Math.max(0, recipe.nutrition.fat || 0);
    const totalMacros = Math.max(1, protein + carbs + fat);

    switch (goal) {
      case NutritionalGoal.LOW_CALORIE:
        return -calories;
      case NutritionalGoal.HIGH_PROTEIN:
        return (protein / totalMacros) * 100 - calories / 1000;
      case NutritionalGoal.LOW_CARB:
        return -(carbs / totalMacros) * 100 - carbs / 100;
      case NutritionalGoal.BALANCED: {
        const proteinPct = protein / totalMacros;
        const carbPct = carbs / totalMacros;
        const fatPct = fat / totalMacros;
        const distance =
          Math.abs(proteinPct - 0.3) +
          Math.abs(carbPct - 0.4) +
          Math.abs(fatPct - 0.3);
        return -distance;
      }
      case NutritionalGoal.NONE:
      default:
        return 0;
    }
  }

  private prioritizeStaticByGoal(
    ranked: { recipe: StaticRecipe; score: number; matchedCore: number }[],
    ingredients: Ingredient[],
    cuisine: CuisineType,
    goal: NutritionalGoal
  ): StaticRecipe[] {
    if (goal === NutritionalGoal.NONE) {
      return ranked.map((entry) => entry.recipe);
    }

    return [...ranked]
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.matchedCore !== a.matchedCore) return b.matchedCore - a.matchedCore;

        const recipeA = this.toRecipe(a.recipe, ingredients, cuisine);
        const recipeB = this.toRecipe(b.recipe, ingredients, cuisine);
        const goalA = this.goalFitScore(recipeA, goal);
        const goalB = this.goalFitScore(recipeB, goal);

        return goalB - goalA;
      })
      .map((entry) => entry.recipe);
  }

  private toRecipe(
    staticRecipe: StaticRecipe,
    detectedIngredients: Ingredient[],
    fallbackCuisine: CuisineType
  ): Recipe {
    const staticIngredientNames = staticRecipe.ingredientsNeeded.map((item) =>
      this.normalizeName(item.name)
    );
    const matchedIngredients = detectedIngredients
      .filter((item) =>
        this.matchesIngredientName(this.normalizeName(item.name), staticIngredientNames)
      );

    const usedIngredientIds = matchedIngredients.map((item) => item.id);
    const estimatedNutrition = this.estimateNutritionFromIngredients(matchedIngredients);
    const ingredientLines = staticRecipe.ingredientsNeeded.map(
      (item) => `${item.name} (${item.amount})`
    );

    const prepTime = Math.max(1, Math.round(staticRecipe.duration * 0.4));
    const cookTime = Math.max(0, staticRecipe.duration - prepTime);

    return {
      id: staticRecipe.id,
      name: staticRecipe.title,
      imagePrompt: staticRecipe.imagePrompt,
      imageUrl: this.buildRecipeImageUrl(staticRecipe.imagePrompt),
      cuisine: this.mapStaticCuisine(staticRecipe.cuisine, fallbackCuisine),
      difficulty: this.difficultyToRecipeDifficulty(staticRecipe.difficulty),
      prepTime,
      cookTime,
      totalTime: staticRecipe.duration,
      nutrition: estimatedNutrition,
      steps: this.ensureQuantitiesInSteps(staticRecipe.steps, ingredientLines),
      molecularProfile: staticRecipe.rationale,
      aromaticProfile: staticRecipe.nutritionalInsight,
      ingredients: ingredientLines,
      usedIngredientIds,
      missingIngredients: staticRecipe.ingredientsNeeded
        .filter((item) => item.missing)
        .map((item) => this.toMissingIngredient(`${item.name} (${item.amount})`)),
      equipment: [],
    };
  }

  /**
   * STAGE 1: Detection with an external Online Model (Hugging Face)
   */
  private async detectWithOnlineModel(imageBase64: string): Promise<{ label: string, box: any }[]> {
    try {
      const response = await fetch(this.HF_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs: imageBase64 }),
      });

      if (!response.ok) throw new Error("Online model detection failed");
      
      const results = await response.json();
      // Handle model response format (standard HF object detection format)
      if (Array.isArray(results)) {
        return results.map((item: any) => ({
          label: item.label,
          box: {
            xmin: item.box.xmin * 10, // Normalize to 0-1000 range if needed
            ymin: item.box.ymin * 10,
            xmax: item.box.xmax * 10,
            ymax: item.box.ymax * 10
          }
        }));
      }
      return [];
    } catch (err) {
      console.warn("Falling back to Gemini for detection due to online model error:", err);
      return [];
    }
  }

  /**
   * Main Vision Processing Pipeline
   */
  async processImage(imageBase64: string): Promise<{ 
    humanDetected: boolean; 
    detections: BoundingBox[]; 
    ingredients: Ingredient[] 
  }> {
    if (!this.ai) throw new Error("API Key not configured");

    // 1. Call the "Online Model" for initial detection
    const onlineDetections = await this.detectWithOnlineModel(imageBase64);
    const hasOnlineResults = onlineDetections.length > 0;

    // 2. STAGE 2: Use Gemini for the "remaining part" (Privacy check + Enrichment)
    const detectedLabelsStr = hasOnlineResults 
      ? `The following items were detected by the online vision model: ${onlineDetections.map(d => d.label).join(", ")}.`
      : "No items detected by the online model, please perform the detection yourself.";

    const prompt = `Analyze this culinary image.
    ${detectedLabelsStr}
    
    1. Check if any humans are visible. If yes, set humanDetected to true.
    2. Identify/Verify food items. ${hasOnlineResults ? "Use the provided list as a baseline but verify them against the image." : ""}
    3. For each ingredient, provide:
       - Bounding box [ymin, xmin, ymax, xmax] (normalized 0-1000). ${hasOnlineResults ? "Match these to the online model detections if possible." : ""}
       - Label/Name.
      - Quantity estimate for this visible item or cluster.
       - Confidence (0-1).
       - Category (e.g., VEGETABLE, FRUIT, PROTEIN).
       - Aromatic Profile (e.g., Earthy, Citrus, Savory).
       - Estimated nutritional values per 100g.
    Return ONLY JSON data.`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            humanDetected: { type: Type.BOOLEAN },
            detections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ymin: { type: Type.NUMBER },
                  xmin: { type: Type.NUMBER },
                  ymax: { type: Type.NUMBER },
                  xmax: { type: Type.NUMBER },
                  label: { type: Type.STRING },
                  quantityEstimate: { type: Type.NUMBER },
                  confidence: { type: Type.NUMBER },
                  category: { type: Type.STRING },
                  aromaticProfile: { type: Type.STRING },
                  calories: { type: Type.NUMBER },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fat: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    
    const detections: BoundingBox[] = (data.detections || []).map((d: any) => ({
      coordinates: { ymin: d.ymin, xmin: d.xmin, ymax: d.ymax, xmax: d.xmax },
      label: d.label,
      confidence: d.confidence
    }));

    const groupedIngredients = new Map<string, Ingredient>();

    (data.detections || []).forEach((d: any, idx: number) => {
      const normalizedName = this.normalizeName(d.label || `ingredient-${idx}`);
      const quantityEstimate = Math.max(1, Math.round(d.quantityEstimate || 1));

      const existing = groupedIngredients.get(normalizedName);
      if (existing) {
        existing.quantity += quantityEstimate;
        existing.calories += d.calories || 0;
        existing.protein += d.protein || 0;
        existing.carbs += d.carbs || 0;
        existing.fat += d.fat || 0;
        return;
      }

      groupedIngredients.set(normalizedName, {
        id: `ing-${Date.now()}-${idx}`,
        name: d.label,
        quantity: quantityEstimate,
        unit: quantityEstimate === 1 ? 'piece' : 'pieces',
        source: 'detected',
        addedDate: new Date().toISOString().slice(0, 10),
        expiryDate: getIngredientExpiryDate(d.label || '', undefined, d.category),
        status: 'pending',
        category: d.category || 'UNKNOWN',
        aromaticProfile: d.aromaticProfile || 'Neutral',
        structuralQuality: 'Solid',
        calories: d.calories || 0,
        protein: d.protein || 0,
        carbs: d.carbs || 0,
        fat: d.fat || 0
      });
    });

    const ingredients: Ingredient[] = Array.from(groupedIngredients.values());

    return {
      humanDetected: !!data.humanDetected,
      detections,
      ingredients
    };
  }

  /**
   * Recipe Synthesis (Gemini remains performing the intelligence part)
   */
  async synthesizeRecipes(ingredients: Ingredient[], cuisine: CuisineType, goal: NutritionalGoal): Promise<Recipe[]> {
    if (!this.ai) throw new Error("API Key not configured");

    const inventoryList = ingredients.map(i => `${i.name} (ID: ${i.id})`).join(", ");
    const prompt = `Generate 3 diverse ${cuisine} recipes using some or all of these inventory items: ${inventoryList}.
    Target goal: ${goal}.
    Include molecular gastronomy insights, precise nutritional data, and step-by-step instructions.
    Every recipe must include an ingredients list with exact quantities and all cooking steps must reference quantities naturally where relevant.
    Include a concise imagePrompt for a generated food image.
    Include a missingIngredients array for any ingredients not in the provided inventory.
    IMPORTANT: Inventory IDs are only for internal mapping; NEVER output IDs in recipe names, ingredient names, missing ingredients, or steps.
    IMPORTANT: NEVER prefix ingredient names with the word "Missing" in ingredients/steps; use plain ingredient names only.
    CRITICAL: For each recipe, you MUST return a "usedIngredientIds" array containing the exact IDs from the list above that were consumed in the recipe.
    Return as a JSON array of recipe objects.`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              name: { type: Type.STRING },
              nativeName: { type: Type.STRING },
              imagePrompt: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              prepTime: { type: Type.NUMBER },
              cookTime: { type: Type.NUMBER },
              totalTime: { type: Type.NUMBER },
              nutrition: {
                type: Type.OBJECT,
                properties: {
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fat: { type: Type.NUMBER },
                  calories: { type: Type.NUMBER }
                }
              },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              molecularProfile: { type: Type.STRING },
              aromaticProfile: { type: Type.STRING },
              ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
              usedIngredientIds: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
              equipment: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      }
    });

    const availableIngredientNames = ingredients.map((item) => this.normalizeName(item.name));
    const generatedRecipes = JSON.parse(response.text || '[]') as Recipe[];
    return generatedRecipes.map((recipe) => {
      const matchedIngredients = ingredients.filter((ingredient) =>
        recipe.usedIngredientIds?.includes(ingredient.id)
      );
      const fallbackNutrition = this.estimateNutritionFromIngredients(matchedIngredients);
      const prompt = recipe.imagePrompt || `Professional food photo of ${recipe.name}, ${cuisine} cuisine`;
      const derivedMissingIngredients = (recipe.missingIngredients && recipe.missingIngredients.length > 0)
        ? recipe.missingIngredients.map((item) => this.cleanIngredientText(typeof item === 'string' ? item : item.name))
        : recipe.ingredients
            .map((ingredientLine) => this.extractIngredientName(ingredientLine))
            .filter((ingredientName) => !this.matchesIngredientName(this.normalizeName(ingredientName), availableIngredientNames));

      const cleanedIngredients = (recipe.ingredients || [])
        .map((ingredientLine) => this.cleanIngredientText(ingredientLine))
        .filter((ingredientLine) => Boolean(ingredientLine));

      return {
        ...recipe,
        imagePrompt: prompt,
        imageUrl: this.buildRecipeImageUrl(prompt),
        nutrition: {
          protein: Math.round(recipe.nutrition?.protein || fallbackNutrition.protein),
          carbs: Math.round(recipe.nutrition?.carbs || fallbackNutrition.carbs),
          fat: Math.round(recipe.nutrition?.fat || fallbackNutrition.fat),
          calories: Math.round(recipe.nutrition?.calories || fallbackNutrition.calories),
        },
        ingredients: cleanedIngredients,
        steps: this.ensureQuantitiesInSteps(recipe.steps || [], cleanedIngredients),
        missingIngredients: Array.from(new Set(derivedMissingIngredients.filter(Boolean)))
          .map((name) => this.toMissingIngredient(name)),
      };
    });
  }

  async synthesizeRecipesHybrid(
    ingredients: Ingredient[],
    cuisine: CuisineType,
    goal: NutritionalGoal
  ): Promise<{ recipes: Recipe[]; usedStatic: boolean }> {
    const detectedIngredients = ingredients.map((item) => this.normalizeName(item.name));
    console.log("[Hybrid] Detected ingredients (normalized):", detectedIngredients);
    console.log("[Hybrid] Target cuisine:", cuisine);

    const cuisineMatches = (STATIC_RECIPES as StaticRecipe[]).filter((recipe) =>
      this.cuisineMatches(recipe.cuisine, cuisine)
    );
    console.log(`[Hybrid] Found ${cuisineMatches.length} recipes matching cuisine ${cuisine}`);

    const rankedMatches = this.scoreStaticRecipes(cuisineMatches, detectedIngredients);
    console.log(`[Hybrid] Ranked matches (>= 30% overlap):`, rankedMatches.map(m => ({ title: m.recipe.title, score: m.score })));

    const staticMatches = this.prioritizeStaticByGoal(rankedMatches, ingredients, cuisine, goal);

    // Offline or API error: return top 3 static matches
    if (!this.ai) {
      const offlineRecipes = staticMatches.slice(0, 3).map((recipe) => this.toRecipe(recipe, ingredients, cuisine));
      return { recipes: offlineRecipes, usedStatic: offlineRecipes.length > 0 };
    }

    // Online + 2+ static matches: prioritize 2 static + 1 AI
    if (staticMatches.length >= 2) {
      console.log("[Hybrid] Using 2 static + 1 AI strategy");
      const topTwoStatic = staticMatches.slice(0, 2).map((recipe) => this.toRecipe(recipe, ingredients, cuisine));

      try {
        const aiRecipes = await this.synthesizeRecipes(ingredients, cuisine, goal);
        console.log("System: Quick-load triggered. Utilizing pre-cached culinary knowledge.");
        return {
          recipes: [...topTwoStatic, aiRecipes[0]],
          usedStatic: true,
        };
      } catch (error) {
        const fallbackStatic = staticMatches[2];
        if (fallbackStatic) {
          topTwoStatic.push(this.toRecipe(fallbackStatic, ingredients, cuisine));
        }
        return { recipes: topTwoStatic, usedStatic: true };
      }
    }

    // Online + 1 static match: return 1 static + 2 AI
    if (staticMatches.length === 1) {
      console.log("[Hybrid] Using 1 static + 2 AI strategy");
      const selectedStatic = staticMatches[0];
      const staticRecipe = this.toRecipe(selectedStatic, ingredients, cuisine);

      try {
        const aiRecipes = await this.synthesizeRecipes(ingredients, cuisine, goal);
        console.log("System: Quick-load triggered. Utilizing pre-cached culinary knowledge.");
        return {
          recipes: [staticRecipe, ...aiRecipes].slice(0, 3),
          usedStatic: true,
        };
      } catch (error) {
        return { recipes: [staticRecipe], usedStatic: true };
      }
    }

    // No static matches: fallback to pure AI
    console.log("[Hybrid] No matching static recipes found. Using pure AI generation.");
    const aiOnlyRecipes = await this.synthesizeRecipes(ingredients, cuisine, goal);
    return { recipes: aiOnlyRecipes, usedStatic: false };
  }
}
