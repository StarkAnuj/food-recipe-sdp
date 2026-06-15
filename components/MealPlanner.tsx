import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Recipe } from '../types';
import { recipeStorageService } from '../services/recipeStorageService';

interface Props {
  onBack: () => void;
  currentRecipes: Recipe[];
}

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

interface MealPlanEntry {
  recipeId: string;
  recipeName: string;
}

type DailyPlan = Record<MealType, MealPlanEntry | null>;
type PlannerData = Record<string, DailyPlan>;

const STORAGE_KEY = 'culinarylens_meal_planner';

const MEALS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

const emptyPlan = (): DailyPlan => ({
  breakfast: null,
  lunch: null,
  dinner: null,
  snack: null,
});

const toDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDateLabel = (date: Date): { dayName: string; dateText: string } => {
  return {
    dayName: date.toLocaleDateString(undefined, { weekday: 'long' }).toUpperCase(),
    dateText: date.toLocaleDateString(undefined, { month: 'long', day: 'numeric' }),
  };
};

const normalizeRecipes = (recipes: Recipe[]): { id: string; name: string }[] => {
  const unique = new Map<string, { id: string; name: string }>();
  recipes.forEach((recipe, index) => {
    const id = recipe.id || `${recipe.name}-${index}`;
    if (!unique.has(id)) {
      unique.set(id, { id, name: recipe.name });
    }
  });
  return Array.from(unique.values());
};

const MealPlanner: React.FC<Props> = ({ onBack, currentRecipes }) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [planner, setPlanner] = useState<PlannerData>({});

  const savedRecipes = recipeStorageService.getSavedRecipes();
  const availableRecipes = useMemo(
    () => normalizeRecipes([...savedRecipes, ...currentRecipes]),
    [savedRecipes, currentRecipes]
  );

  const dateKey = toDateKey(selectedDate);
  const selectedDayPlan = planner[dateKey] || emptyPlan();
  const label = formatDateLabel(selectedDate);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as PlannerData;
      setPlanner(parsed);
    } catch {
      setPlanner({});
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(planner));
  }, [planner]);

  const moveDate = (delta: number) => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + delta);
      return next;
    });
  };

  const updateMeal = (meal: MealType, recipeId: string) => {
    const match = availableRecipes.find((item) => item.id === recipeId);
    setPlanner((prev) => {
      const existing = prev[dateKey] || emptyPlan();
      return {
        ...prev,
        [dateKey]: {
          ...existing,
          [meal]: recipeId
            ? {
                recipeId,
                recipeName: match?.name || 'Unknown Recipe',
              }
            : null,
        },
      };
    });
  };

  const clearDatePlan = () => {
    setPlanner((prev) => ({
      ...prev,
      [dateKey]: emptyPlan(),
    }));
  };

  return (
    <div className="flex-1 flex flex-col space-y-6 animate-in fade-in duration-300">
      <div className="flex items-end justify-between gap-3">
        <div>
          <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center gap-2 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Main Menu
          </button>
          <h2 className="text-3xl font-bold">Meal Planner</h2>
          <p className="text-slate-400">Plan breakfast, lunch, dinner, and snack by date.</p>
        </div>
        <button
          onClick={clearDatePlan}
          className="px-4 py-2 rounded-xl border border-rose-400/30 text-rose-300 hover:bg-rose-900/20 text-sm"
        >
          Clear Day
        </button>
      </div>

      <div className="glass rounded-3xl border border-white/10 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => moveDate(-1)}
            className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-5 h-5 text-slate-300" />
          </button>

          <div className="text-center">
            <div className="text-xs tracking-[0.16em] text-slate-500 font-mono uppercase">{label.dayName}</div>
            <div className="text-3xl font-bold">{label.dateText}</div>
            <div className="mt-2 text-xs text-slate-500 inline-flex items-center gap-2">
              <CalendarDays className="w-3 h-3" />
              {dateKey}
            </div>
          </div>

          <button
            onClick={() => moveDate(1)}
            className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center"
            aria-label="Next day"
          >
            <ChevronRight className="w-5 h-5 text-slate-300" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {MEALS.map((meal) => {
          const current = selectedDayPlan[meal];
          return (
            <div key={meal} className="glass rounded-2xl border border-white/10 p-4 sm:p-5">
              <div className="flex justify-between items-center gap-2 mb-3">
                <h3 className="text-sm font-mono tracking-[0.16em] text-slate-400 uppercase">{meal}</h3>
                {current && <span className="text-xs text-emerald-300">Planned</span>}
              </div>

              <select
                value={current?.recipeId || ''}
                onChange={(event) => updateMeal(meal, event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm"
              >
                <option value="">No {meal} planned</option>
                {availableRecipes.map((recipe) => (
                  <option key={recipe.id} value={recipe.id}>
                    {recipe.name}
                  </option>
                ))}
              </select>

              {availableRecipes.length === 0 && (
                <p className="text-xs text-slate-500 mt-2">No recipes available yet. Generate or save recipes first.</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MealPlanner;
