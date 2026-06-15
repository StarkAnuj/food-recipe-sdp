
import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Home, Package, CalendarDays, ShoppingCart, Bookmark } from 'lucide-react';
import { Ingredient, Recipe, BoundingBox, CuisineType, NutritionalGoal, UserProfile } from './types';
import { VisionEngine } from './services/visionEngine';
import LandingPage from './components/LandingPage';
import APIConfiguration from './components/APIConfiguration';
import CameraScan from './components/CameraScan';
import ProcessingScreen from './components/ProcessingScreen';
import PerceptionMap from './components/PerceptionMap';
import IngredientList from './components/IngredientList';
import RecipeSelector from './components/RecipeSelector';
import SavedRecipes from './components/SavedRecipes';
import OfflineManualMode from './components/OfflineManualMode';
import CookingMode from './components/CookingMode';
import PostCompletion from './components/PostCompletion';
import SignIn from './components/SignIn';
import ProfilePage from './components/ProfilePage';
import MealPlanner from './components/MealPlanner';
import ShoppingList from './components/ShoppingList';
import { OfflineRecipeEngine } from './services/offlineRecipeEngine';
import { getIngredientExpiryDate } from './foodDetectionDataset';

const App: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [apiKey, setApiKey] = useState<string | null>(localStorage.getItem('culinarylens_api_key'));
  const [isApiConfigured, setIsApiConfigured] = useState<boolean>(
    localStorage.getItem('culinarylens_api_key_configured') === 'true'
  );
  
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [detections, setDetections] = useState<BoundingBox[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [currentCuisine, setCurrentCuisine] = useState<CuisineType>(CuisineType.ITALIAN);
  const [nutritionalGoal, setNutritionalGoal] = useState<NutritionalGoal>(NutritionalGoal.NONE);
  const [error, setError] = useState<string | null>(null);
  const [processingStatus, setProcessingStatus] = useState<string>('Initializing...');
  const [offlineManualIngredients, setOfflineManualIngredients] = useState<string[]>([]);
  const [isOfflineModeActive, setIsOfflineModeActive] = useState<boolean>(false);
  const [isUsingOfflineRecipes, setIsUsingOfflineRecipes] = useState<boolean>(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const raw = localStorage.getItem('culinarylens_user_profile');
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as UserProfile;
      if (!parsed?.name || !parsed?.email) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Pantry', path: '/pantry', icon: Package },
    { label: 'Planner', path: '/planner', icon: CalendarDays },
    { label: 'Shopping', path: '/shopping', icon: ShoppingCart },
    { label: 'Saved', path: '/saved', icon: Bookmark },
  ];

  const engine = useMemo(() => new VisionEngine(apiKey), [apiKey]);
  const offlineEngine = useMemo(() => new OfflineRecipeEngine(), []);

  const withIngredientDates = (value: Ingredient): Ingredient => {
    const addedDate = value.addedDate || new Date().toISOString().slice(0, 10);
    const normalizedSource = value.source || 'manual';
    const computedExpiry = getIngredientExpiryDate(value.name, addedDate, value.category);
    return {
      ...value,
      source: normalizedSource,
      addedDate,
      // Expiry always follows dataset-driven freshness logic.
      expiryDate: computedExpiry,
    };
  };

  // Handle initialization and session restore
  useEffect(() => {
    const savedIngredients = localStorage.getItem('culinarylens_inventory');
    if (savedIngredients) {
      const parsed = JSON.parse(savedIngredients) as Ingredient[];
      setIngredients(parsed.map(withIngredientDates));
    }
  }, []);

  // Persist inventory
  useEffect(() => {
    localStorage.setItem('culinarylens_inventory', JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    if (userProfile) {
      localStorage.setItem('culinarylens_user_profile', JSON.stringify(userProfile));
      return;
    }

    localStorage.removeItem('culinarylens_user_profile');
  }, [userProfile]);

  const activateOfflineMode = (message?: string) => {
    const preloadNames = Array.from(new Set(ingredients.map((item) => item.name).filter(Boolean)));
    setOfflineManualIngredients((prev) => (prev.length > 0 ? prev : preloadNames));
    setIsOfflineModeActive(true);
    if (message) {
      setError(message);
    }
    navigate('/offline');
  };

  useEffect(() => {
    const onOffline = () => {
      activateOfflineMode('Network unavailable. Switched to Offline Mode.');
    };

    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('offline', onOffline);
    };
  }, [ingredients, navigate]);

  const handleCapture = async (image: string) => {
    if (!navigator.onLine) {
      activateOfflineMode('Network unavailable. Switched to Offline Mode.');
      return;
    }

    setCapturedImage(image);
    navigate('/processing');
    setProcessingStatus('SPECTRAL ANALYSIS ACTIVE');
    setError(null);
    
    try {
      const result = await engine.processImage(image);
      if (result.humanDetected) {
        setError('Privacy shield active: Human presence detected. Please scan food items only.');
        navigate('/scan');
        return;
      }
      setDetections(result.detections);
      // Append new ingredients to existing ones
      setIngredients(prev => [...prev, ...result.ingredients]);
      setIsUsingOfflineRecipes(false);
      navigate('/perception');
    } catch (err: any) {
      activateOfflineMode(err?.message || 'Vision processing unavailable. Switched to Offline Mode.');
    }
  };

  const handleSynthesize = async () => {
    if (!navigator.onLine) {
      activateOfflineMode('Network unavailable. Switched to Offline Mode.');
      return;
    }

    navigate('/processing');
    setProcessingStatus('SYNTHESIZING RECIPE SEQUENCE');
    setError(null);
    try {
      const result = await engine.synthesizeRecipesHybrid(
        ingredients.filter(i => i.status !== 'rejected'),
        currentCuisine,
        nutritionalGoal
      );
      if (result.usedStatic) {
        console.log("System: Quick-load triggered. Utilizing pre-cached culinary knowledge.");
      }
      setRecipes(result.recipes);
      setIsUsingOfflineRecipes(false);
      navigate('/recipes');
    } catch (err: any) {
      activateOfflineMode(err?.message || 'Gemini unavailable. Switched to Offline Mode.');
    }
  };

  const handleGoalChange = (goal: NutritionalGoal) => {
    if (goal === nutritionalGoal) return;

    setNutritionalGoal(goal);

    if (!navigator.onLine) {
      activateOfflineMode('Network unavailable. Switched to Offline Mode.');
      return;
    }

    navigate('/processing');
    setProcessingStatus('RE-SYNTHESIZING FOR SELECTED NUTRITION GOAL');
    setError(null);

    void (async () => {
      try {
        const result = await engine.synthesizeRecipesHybrid(
          ingredients.filter(i => i.status !== 'rejected'),
          currentCuisine,
          goal
        );

        if (result.usedStatic) {
          console.log("System: Quick-load triggered. Utilizing pre-cached culinary knowledge.");
        }

        setRecipes(result.recipes);
        setIsUsingOfflineRecipes(false);
        navigate('/recipes');
      } catch (err: any) {
        activateOfflineMode(err?.message || 'Gemini unavailable. Switched to Offline Mode.');
      }
    })();
  };

  const handleGenerateOfflineRecipes = (ingredientNames: string[], cuisine: CuisineType) => {
    const localRecipes = offlineEngine.generateRecipes(ingredientNames, cuisine);
    setCurrentCuisine(cuisine);
    setOfflineManualIngredients(ingredientNames);
    setRecipes(localRecipes);
    setNutritionalGoal(NutritionalGoal.NONE);
    setIsOfflineModeActive(true);
    setIsUsingOfflineRecipes(true);
    setError(null);
    navigate('/recipes');
  };

  const handleRecipeCompletion = () => {
    if (selectedRecipe) {
      // Deduct used ingredients from inventory
      setIngredients(prev => 
        prev.filter(ing => !selectedRecipe.usedIngredientIds?.includes(ing.id))
      );
    }
    navigate('/post-completion');
  };

  const resetWorkflow = () => {
    setCapturedImage(null);
    setDetections([]);
    setIngredients([]);
    setRecipes([]);
    setSelectedRecipe(null);
    setOfflineManualIngredients([]);
    setIsOfflineModeActive(false);
    setIsUsingOfflineRecipes(false);
    setError(null);
    localStorage.removeItem('culinarylens_inventory');
    navigate('/');
  };

  const renderRoute = () => {
    switch (location.pathname) {
      case '/settings':
        return (
          <APIConfiguration
            onSuccess={(key) => {
              setApiKey(key);
              setIsApiConfigured(true);
              navigate('/');
            }}
            onCancel={() => navigate('/')}
          />
        );
      case '/signin':
        return (
          <SignIn
            onBack={() => navigate('/')}
            onSignIn={(name, email) => {
              setUserProfile({
                name,
                email,
                spiceLevel: 5,
                skillLevel: 'Beginner',
                dietMode: 'Any',
              });
              navigate('/profile');
            }}
          />
        );
      case '/profile':
        return userProfile ? (
          <ProfilePage
            user={userProfile}
            onBack={() => navigate('/')}
            onSaveProfile={(nextUser) => setUserProfile(nextUser)}
            onSignOut={() => {
              setUserProfile(null);
              navigate('/');
            }}
          />
        ) : (
          <SignIn
            onBack={() => navigate('/')}
            onSignIn={(name, email) => {
              setUserProfile({
                name,
                email,
                spiceLevel: 5,
                skillLevel: 'Beginner',
                dietMode: 'Any',
              });
              navigate('/profile');
            }}
          />
        );
      case '/scan':
        return <CameraScan onCapture={handleCapture} onBack={() => navigate('/')} />;
      case '/processing':
        return <ProcessingScreen status={processingStatus} />;
      case '/perception':
        return capturedImage ? (
          <PerceptionMap
            image={capturedImage}
            detections={detections}
            ingredients={ingredients}
            onProceed={() => navigate('/pantry')}
            onRescan={() => navigate('/scan')}
          />
        ) : (
          <div className="glass rounded-3xl border border-white/10 p-8 text-center">
            <p className="text-slate-300">No scan data available. Start a new scan.</p>
            <button onClick={() => navigate('/scan')} className="mt-4 rounded-xl bg-amber-600 px-4 py-2 text-white">Go to Scan</button>
          </div>
        );
      case '/pantry':
        return (
          <IngredientList
            ingredients={ingredients}
            detections={detections}
            setIngredients={setIngredients}
            cuisine={currentCuisine}
            setCuisine={setCurrentCuisine}
            onSynthesize={handleSynthesize}
            onBack={() => navigate('/')}
          />
        );
      case '/offline':
        return (
          <OfflineManualMode
            onBack={() => navigate('/')}
            onGenerate={handleGenerateOfflineRecipes}
            initialIngredients={offlineManualIngredients}
          />
        );
      case '/recipes':
        return (
          <RecipeSelector
            recipes={recipes}
            goal={nutritionalGoal}
            setGoal={handleGoalChange}
            offlineMode={isUsingOfflineRecipes}
            hideGoalControls={isUsingOfflineRecipes}
            emptyMessage={isUsingOfflineRecipes ? 'No direct matches found. Try adding more ingredients.' : undefined}
            onSelect={(recipe) => {
              setSelectedRecipe(recipe);
              navigate('/cooking');
            }}
            onBack={() => navigate(isUsingOfflineRecipes ? '/offline' : '/pantry')}
          />
        );
      case '/saved':
        return (
          <SavedRecipes
            onBack={() => navigate('/')}
            onSelectRecipe={(recipe) => {
              setSelectedRecipe(recipe);
              navigate('/cooking');
            }}
          />
        );
      case '/planner':
        return <MealPlanner onBack={() => navigate('/')} currentRecipes={recipes} />;
      case '/shopping':
        return <ShoppingList onBack={() => navigate('/')} />;
      case '/cooking':
        return selectedRecipe ? (
          <CookingMode
            recipe={selectedRecipe}
            engine={engine}
            onComplete={handleRecipeCompletion}
            onBack={() => navigate('/recipes')}
          />
        ) : (
          <div className="glass rounded-3xl border border-white/10 p-8 text-center">
            <p className="text-slate-300">No recipe selected for cooking.</p>
            <button onClick={() => navigate('/recipes')} className="mt-4 rounded-xl bg-amber-600 px-4 py-2 text-white">Browse Recipes</button>
          </div>
        );
      case '/post-completion':
        return selectedRecipe ? (
          <PostCompletion
            recipe={selectedRecipe}
            onRestart={resetWorkflow}
            onContinue={() => navigate('/pantry')}
            onAddNewInput={() => navigate('/scan')}
          />
        ) : (
          <div className="glass rounded-3xl border border-white/10 p-8 text-center">
            <p className="text-slate-300">Recipe completion view is available after cooking.</p>
            <button onClick={() => navigate('/')} className="mt-4 rounded-xl bg-amber-600 px-4 py-2 text-white">Back Home</button>
          </div>
        );
      default:
        return (
          <LandingPage
            onInitialize={() => navigate(isApiConfigured ? '/scan' : '/settings')}
            onUpload={(image) => {
              if (!isApiConfigured) {
                setError('API key not configured. Configure API or switch to Offline Mode.');
                navigate('/settings');
                return;
              }
              void handleCapture(image);
            }}
            onOpenSettings={() => navigate('/settings')}
            hasInventory={ingredients.length > 0}
            onContinueInventory={() => navigate('/pantry')}
            onViewSavedRecipes={() => navigate('/saved')}
            onSwitchToOfflineMode={() => activateOfflineMode()}
            onOpenProfile={() => navigate(userProfile ? '/profile' : '/signin')}
            onOpenPlanner={() => navigate('/planner')}
            onOpenShoppingList={() => navigate('/shopping')}
          />
        );
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center">
      <div className="fixed inset-0 bg-slate-950 pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-900/20 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full"></div>
      </div>

      <main className="w-full max-w-6xl px-4 py-6 md:py-8 flex-1 flex flex-col">
        <header className="mb-6 rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur px-4 py-3 md:px-6 md:py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h1 className="text-lg md:text-xl font-bold">Culinary Lens Workspace</h1>
              <p className="text-xs md:text-sm text-slate-400">Feature pages with direct routes, faster navigation, and persistent planning tools.</p>
            </div>
            <nav className="flex flex-wrap gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? 'bg-amber-600/20 border border-amber-500/40 text-amber-300'
                          : 'bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </header>

        {error && (
          <div className="mb-6 bg-rose-900/30 border border-rose-500/50 text-rose-200 p-4 rounded-xl animate-in fade-in slide-in-from-top duration-300">
            <div className="flex justify-between items-center gap-4">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="text-rose-400 hover:text-white">&times;</button>
            </div>
            <div className="mt-3">
              <button
                onClick={() => activateOfflineMode()}
                className="rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/20"
              >
                Switch to Offline Mode
              </button>
            </div>
          </div>
        )}
        {renderRoute()}
      </main>
    </div>
  );
};

export default App;
