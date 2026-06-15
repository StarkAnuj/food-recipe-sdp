
import React, { useState } from 'react';
import { Ingredient, CuisineType, BoundingBox } from '../types';
import { Trash2, Plus, Zap, ArrowLeft } from 'lucide-react';
import { getIngredientExpiryDate } from '../foodDetectionDataset';

interface Props {
  ingredients: Ingredient[];
  detections: BoundingBox[];
  setIngredients: React.Dispatch<React.SetStateAction<Ingredient[]>>;
  cuisine: CuisineType;
  setCuisine: (c: CuisineType) => void;
  onSynthesize: () => void;
  onBack: () => void;
}

const IngredientList: React.FC<Props> = ({ ingredients, detections, setIngredients, cuisine, setCuisine, onSynthesize, onBack }) => {
  const today = new Date().toISOString().slice(0, 10);
  const [isManualFormOpen, setIsManualFormOpen] = useState(false);
  const [basketItemName, setBasketItemName] = useState('');
  const [basketScannedDate, setBasketScannedDate] = useState(today);
  const [manualIngredient, setManualIngredient] = useState({
    name: '',
    category: 'MISC',
    quantity: '1',
    unit: 'pieces',
    addedDate: today,
    aromaticProfile: '',
    calories: '0',
  });

  const addIngredientManually = () => {
    if (!manualIngredient.name.trim()) {
      return;
    }

    const quantity = Math.max(1, Number.parseInt(manualIngredient.quantity, 10) || 1);
    const calories = Math.max(0, Number.parseInt(manualIngredient.calories, 10) || 0);

    const newIngredient: Ingredient = {
      id: `ing-manual-${Date.now()}`,
      name: manualIngredient.name.trim(),
      quantity,
      unit: manualIngredient.unit.trim() || (quantity === 1 ? 'piece' : 'pieces'),
      source: 'manual',
      addedDate: manualIngredient.addedDate,
      expiryDate: getIngredientExpiryDate(
        manualIngredient.name,
        manualIngredient.addedDate,
        manualIngredient.category.trim() || 'MISC'
      ),
      status: 'confirmed',
      category: manualIngredient.category.trim().toUpperCase() || 'MISC',
      aromaticProfile: manualIngredient.aromaticProfile.trim() || 'Custom',
      structuralQuality: 'Manual',
      calories,
      protein: 0,
      carbs: 0,
      fat: 0,
    };

    setIngredients((prev) => [...prev, newIngredient]);
    setManualIngredient({
      name: '',
      category: 'MISC',
      quantity: '1',
      unit: 'pieces',
      addedDate: today,
      aromaticProfile: '',
      calories: '0',
    });
    setIsManualFormOpen(false);
  };

  const addBasketItem = () => {
    const trimmedName = basketItemName.trim();
    if (!trimmedName) {
      return;
    }

    const addedDate = basketScannedDate || today;
    const expiryDate = getIngredientExpiryDate(trimmedName, addedDate, 'Pantry Staples');

    const newIngredient: Ingredient = {
      id: `ing-basket-${Date.now()}`,
      name: trimmedName,
      quantity: 1,
      unit: 'item',
      source: 'manual',
      addedDate,
      expiryDate,
      status: 'confirmed',
      category: 'PANTRY STAPLES',
      aromaticProfile: 'Custom',
      structuralQuality: 'Manual',
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    };

    setIngredients((prev) => [...prev, newIngredient]);
    setBasketItemName('');
    setBasketScannedDate(today);
  };

  const toggleStatus = (index: number) => {
    setIngredients(prev => prev.map((ing, i) => {
      if (i === index) {
        return { ...ing, status: ing.status === 'confirmed' ? 'rejected' : 'confirmed' };
      }
      return ing;
    }));
  };

  const removeIngredient = (index: number) => {
    setIngredients(prev => prev.filter((_, i) => i !== index));
  };

  const normalize = (value: string) => value.trim().toLowerCase();

  const getIngredientConfidence = (ingredientName: string): number | null => {
    const normalizedName = normalize(ingredientName);
    const matchingDetections = detections.filter((detection) => {
      const label = normalize(detection.label);
      return label.includes(normalizedName) || normalizedName.includes(label);
    });

    if (matchingDetections.length === 0) {
      return null;
    }

    return Math.max(...matchingDetections.map((detection) => detection.confidence));
  };

  const getConfidenceColorClass = (confidence: number | null): string => {
    if (confidence === null) return 'bg-slate-500';
    if (confidence > 0.8) return 'bg-emerald-500';
    if (confidence >= 0.5) return 'bg-amber-400';
    return 'bg-rose-500';
  };

  const totalItems = ingredients.length;
  const detectedItems = ingredients.filter((item) => item.source === 'detected').length;
  const manualItems = totalItems - detectedItems;

  const formatDate = (value?: string): string => {
    if (!value) return 'N/A';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return 'N/A';
    return parsed.toLocaleDateString();
  };

  const getExpiryStatusClass = (value?: string): string => {
    if (!value) return 'text-slate-400';
    const now = new Date(today);
    const expiry = new Date(value);
    if (Number.isNaN(expiry.getTime())) return 'text-slate-400';

    const deltaMs = expiry.getTime() - now.getTime();
    const deltaDays = Math.floor(deltaMs / (1000 * 60 * 60 * 24));
    if (deltaDays < 0) return 'text-rose-400';
    if (deltaDays <= 2) return 'text-amber-300';
    return 'text-emerald-300';
  };

  const sortedByExpiry = [...ingredients].sort((a, b) => {
    const aTime = a.expiryDate ? new Date(a.expiryDate).getTime() : Number.MAX_SAFE_INTEGER;
    const bTime = b.expiryDate ? new Date(b.expiryDate).getTime() : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });

  return (
    <div className="flex-1 flex flex-col space-y-8 animate-in fade-in duration-500">
      <div className="glass rounded-3xl border border-white/10 p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-2xl font-bold">Smart Basket</h3>
          <p className="text-slate-400">Scanned items land here automatically. Add custom pantry items with scanned date only. Expiry is auto-assigned from dataset freshness rules.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.5fr,1fr,auto] gap-3">
          <input
            value={basketItemName}
            onChange={(event) => setBasketItemName(event.target.value)}
            placeholder="Add pantry item (e.g., Olive Oil, Flour)..."
            className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
          />
          <input
            value={basketScannedDate}
            onChange={(event) => setBasketScannedDate(event.target.value)}
            type="date"
            aria-label="Scanned date"
            className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
          />
          <button
            onClick={addBasketItem}
            className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Add
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
            <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Total</p>
            <p className="text-xl font-bold">{totalItems}</p>
          </div>
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center">
            <p className="text-[10px] uppercase tracking-[0.16em] text-emerald-300">Detected</p>
            <p className="text-xl font-bold">{detectedItems}</p>
          </div>
          <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 p-3 text-center">
            <p className="text-[10px] uppercase tracking-[0.16em] text-blue-300">Manual</p>
            <p className="text-xl font-bold">{manualItems}</p>
          </div>
        </div>

        <div className="rounded-3xl border border-dashed border-white/20 p-3 max-h-72 overflow-y-auto">
          {sortedByExpiry.length === 0 ? (
            <div className="px-3 py-10 text-center text-slate-400">Your basket is empty.</div>
          ) : (
            <div className="space-y-2">
              {sortedByExpiry.map((item) => (
                <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-slate-400">
                      {item.source === 'detected' ? 'Scanned' : 'Manual'} | Qty {item.quantity} {item.unit}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Expiry</p>
                    <p className={`text-sm font-semibold ${getExpiryStatusClass(item.expiryDate)}`}>
                      {formatDate(item.expiryDate)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between items-end">
        <div>
          <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center gap-2 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Perception
          </button>
          <h2 className="text-3xl font-bold">Inventory Manifest</h2>
          <p className="text-slate-400">Technical audit of detected culinary components</p>
        </div>
        <button 
          onClick={onSynthesize}
          className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl font-bold shadow-xl shadow-orange-600/20 hover:scale-105 transition-all"
        >
          Synthesize Sequence
          <Zap className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-4">
          {ingredients.map((ing, i) => (
            <div 
              key={i} 
              className={`glass flex items-center justify-between p-5 rounded-3xl border border-white/5 transition-all ${ing.status === 'rejected' ? 'opacity-40 grayscale' : ''}`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-3 h-3 rounded-full ${ing.status === 'confirmed' ? 'bg-green-500' : 'bg-slate-600'}`}></div>
                <div>
                  <div className="font-bold flex items-center gap-2">
                    {ing.name}
                    <span
                      className={`inline-block w-2.5 h-2.5 rounded-full ${getConfidenceColorClass(getIngredientConfidence(ing.name))}`}
                      title={(() => {
                        const confidence = getIngredientConfidence(ing.name);
                        return confidence === null
                          ? 'Detection confidence: N/A'
                          : `Detection confidence: ${(confidence * 100).toFixed(0)}%`;
                      })()}
                    ></span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 uppercase tracking-widest">{ing.category}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 uppercase tracking-widest">{ing.quantity} {ing.unit}</span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono mt-1">
                    AROMA: {ing.aromaticProfile} | CAL: {ing.calories}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => toggleStatus(i)}
                  className={`p-2 rounded-xl transition-colors ${ing.status === 'confirmed' ? 'bg-green-900/20 text-green-500 hover:bg-green-900/40' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                >
                  {ing.status === 'confirmed' ? 'Verified' : 'Verify'}
                </button>
                <button 
                  onClick={() => removeIngredient(i)}
                  className="p-2 rounded-xl bg-rose-900/20 text-rose-500 hover:bg-rose-900/40 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {isManualFormOpen && (
            <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  value={manualIngredient.name}
                  onChange={(event) => setManualIngredient((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="Ingredient name"
                  className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
                />
                <input
                  value={manualIngredient.category}
                  onChange={(event) => setManualIngredient((prev) => ({ ...prev, category: event.target.value }))}
                  placeholder="Category"
                  className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
                />
                <input
                  value={manualIngredient.quantity}
                  onChange={(event) => setManualIngredient((prev) => ({ ...prev, quantity: event.target.value }))}
                  placeholder="Quantity"
                  type="number"
                  min="1"
                  className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
                />
                <input
                  value={manualIngredient.unit}
                  onChange={(event) => setManualIngredient((prev) => ({ ...prev, unit: event.target.value }))}
                  placeholder="Unit (pieces, cups, tbsp)"
                  className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
                />
                <input
                  value={manualIngredient.addedDate}
                  onChange={(event) => setManualIngredient((prev) => ({ ...prev, addedDate: event.target.value }))}
                  type="date"
                  className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
                />
                <input
                  value={manualIngredient.aromaticProfile}
                  onChange={(event) => setManualIngredient((prev) => ({ ...prev, aromaticProfile: event.target.value }))}
                  placeholder="Aroma profile"
                  className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
                />
                <input
                  value={manualIngredient.calories}
                  onChange={(event) => setManualIngredient((prev) => ({ ...prev, calories: event.target.value }))}
                  placeholder="Calories"
                  type="number"
                  min="0"
                  className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setIsManualFormOpen(false)}
                  className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  onClick={addIngredientManually}
                  className="rounded-2xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-500"
                >
                  Save Component
                </button>
              </div>
            </div>
          )}

          <button
            onClick={() => setIsManualFormOpen((prev) => !prev)}
            className="w-full p-4 border-2 border-dashed border-white/10 rounded-3xl text-slate-500 hover:text-white hover:border-white/20 transition-all flex items-center justify-center gap-2 font-mono uppercase text-xs tracking-widest"
          >
            <Plus className="w-4 h-4" /> Add Component Manually
          </button>
        </div>

        <div className="w-full lg:w-80 space-y-6">
          <div className="glass p-6 rounded-3xl border-white/10">
            <h3 className="text-sm font-mono uppercase tracking-[0.2em] text-slate-500 mb-6">Cuisine Architecture</h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(CuisineType).map(type => (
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
                <Zap className="w-4 h-4" />
                <span className="text-[10px] font-mono tracking-widest uppercase">System Intelligence</span>
             </div>
             <p className="text-xs text-slate-400 leading-relaxed">
               Flavor matrix alignment optimized for {cuisine} palette. 
               Cross-referencing {ingredients.length} active culinary nodes with molecular heritage.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IngredientList;
