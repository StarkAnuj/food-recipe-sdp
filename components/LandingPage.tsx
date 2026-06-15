
import React, { useRef } from 'react';
import { Camera, Settings, ShieldCheck, Zap, Upload, Package, Bookmark, WifiOff, UserCircle2, CalendarDays, ShoppingCart } from 'lucide-react';

interface Props {
  onInitialize: () => void;
  onUpload: (base64: string) => void;
  onOpenSettings: () => void;
  hasInventory?: boolean;
  onContinueInventory?: () => void;
  onViewSavedRecipes?: () => void;
  onSwitchToOfflineMode?: () => void;
  onOpenProfile?: () => void;
  onOpenPlanner?: () => void;
  onOpenShoppingList?: () => void;
}

const LandingPage: React.FC<Props> = ({ onInitialize, onUpload, onOpenSettings, hasInventory, onContinueInventory, onViewSavedRecipes, onSwitchToOfflineMode, onOpenProfile, onOpenPlanner, onOpenShoppingList }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        onUpload(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-12">
      {onOpenProfile && (
        <button
          onClick={onOpenProfile}
          className="absolute top-8 left-8 p-3 glass rounded-2xl hover:bg-white/10 transition-colors"
          aria-label="Open profile"
        >
          <UserCircle2 className="w-6 h-6 text-slate-400" />
        </button>
      )}

      <button 
        onClick={onOpenSettings}
        className="absolute top-8 right-8 p-3 glass rounded-2xl hover:bg-white/10 transition-colors"
      >
        <Settings className="w-6 h-6 text-slate-400" />
      </button>

      <div className="relative group">
        <div className="absolute inset-0 bg-amber-500/20 blur-[60px] rounded-full group-hover:bg-amber-500/30 transition-all duration-1000"></div>
        <div className="relative glass w-32 h-32 rounded-[2.5rem] flex items-center justify-center border-white/20 shadow-2xl">
          <Camera className="w-12 h-12 text-amber-500" />
        </div>
      </div>

      <div className="space-y-4 max-w-2xl">
        <h1 className="text-5xl sm:text-7xl font-bold tracking-tight">
          Culinary <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500">Cognitive</span> Lens
        </h1>
        <p className="text-lg sm:text-xl text-slate-400 font-light leading-relaxed">
          Bridging visual perception and molecular gastronomy. <br className="hidden sm:block" />
          Analyze ingredients with machine intelligence.
        </p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-lg">
        <div className="flex flex-col sm:flex-row gap-4">
          <button 
            onClick={onInitialize}
            className="flex-1 group relative flex items-center justify-center gap-3 px-8 py-5 bg-gradient-to-r from-amber-600 to-orange-600 rounded-3xl font-bold text-lg hover:shadow-2xl hover:shadow-orange-600/40 transition-all active:scale-95"
          >
            Scan Ingredients
            <Zap className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          
          <button 
            onClick={triggerUpload}
            className="flex-1 flex items-center justify-center gap-3 px-8 py-5 glass rounded-3xl font-bold text-lg hover:bg-white/10 transition-all border border-white/10"
          >
            Upload Image
            <Upload className="w-5 h-5" />
          </button>
        </div>

        {hasInventory && (
          <button 
            onClick={onContinueInventory}
            className="w-full flex items-center justify-center gap-3 px-10 py-5 glass rounded-3xl font-bold text-lg hover:bg-blue-600/20 border border-blue-500/30 text-blue-400 transition-all"
          >
            Continue with Manifest
            <Package className="w-5 h-5" />
          </button>
        )}

        {onViewSavedRecipes && (
          <button 
            onClick={onViewSavedRecipes}
            className="w-full flex items-center justify-center gap-3 px-10 py-5 glass rounded-3xl font-bold text-lg hover:bg-blue-600/20 border border-blue-500/30 text-blue-400 transition-all"
          >
            View Saved Recipes
            <Bookmark className="w-5 h-5" />
          </button>
        )}

        {(onOpenPlanner || onOpenShoppingList) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {onOpenPlanner && (
              <button
                onClick={onOpenPlanner}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 glass rounded-3xl font-bold text-base hover:bg-white/10 border border-white/10 text-slate-200 transition-all"
              >
                Meal Planner
                <CalendarDays className="w-5 h-5" />
              </button>
            )}
            {onOpenShoppingList && (
              <button
                onClick={onOpenShoppingList}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 glass rounded-3xl font-bold text-base hover:bg-white/10 border border-white/10 text-slate-200 transition-all"
              >
                Shopping List
                <ShoppingCart className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {onSwitchToOfflineMode && (
          <button
            onClick={onSwitchToOfflineMode}
            className="w-full flex items-center justify-center gap-3 px-10 py-5 glass rounded-3xl font-bold text-lg hover:bg-slate-700/40 border border-slate-500/40 text-slate-200 transition-all"
          >
            Switch to Offline Mode
            <WifiOff className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-12">
        <Metric icon={<ShieldCheck className="w-5 h-5" />} label="Accuracy" value="98.2%" />
        <Metric icon={<ShieldCheck className="w-5 h-5" />} label="Privacy" value="Encrypted" />
        <Metric icon={<ShieldCheck className="w-5 h-5" />} label="Engine" value="v6.2.0" />
      </div>
    </div>
  );
};

const Metric = ({ icon, label, value }: { icon: any, label: string, value: string }) => (
  <div className="flex flex-col items-center space-y-1">
    <div className="text-slate-500 flex items-center gap-2 mb-1">
      {icon}
      <span className="text-[10px] uppercase tracking-[0.2em] font-mono">{label}</span>
    </div>
    <div className="text-xl font-medium">{value}</div>
  </div>
);

export default LandingPage;
