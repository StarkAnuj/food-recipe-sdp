import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Plus, Trash2, XCircle } from 'lucide-react';

interface Props {
  onBack: () => void;
}

interface ShoppingItem {
  id: string;
  name: string;
  qty: number;
  unit: string;
  bought: boolean;
  addedAt: number;
}

const STORAGE_KEY = 'culinarylens_shopping_list';

const ShoppingList: React.FC<Props> = ({ onBack }) => {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [name, setName] = useState('');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState('unit');

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as ShoppingItem[];
      setItems(parsed);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = () => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const newItem: ShoppingItem = {
      id: `shop-${Date.now()}`,
      name: trimmed,
      qty: Math.max(1, Number.parseInt(qty, 10) || 1),
      unit: unit.trim() || 'unit',
      bought: false,
      addedAt: Date.now(),
    };

    setItems((prev) => [newItem, ...prev]);
    setName('');
    setQty('1');
    setUnit('unit');
  };

  const toggleBought = (id: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, bought: !item.bought } : item)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearBought = () => {
    setItems((prev) => prev.filter((item) => !item.bought));
  };

  const stats = useMemo(() => {
    const total = items.length;
    const bought = items.filter((item) => item.bought).length;
    const pending = total - bought;
    const completion = total === 0 ? 0 : Math.round((bought / total) * 100);
    return { total, bought, pending, completion };
  }, [items]);

  return (
    <div className="flex-1 flex flex-col space-y-6 animate-in fade-in duration-300">
      <div className="flex items-end justify-between gap-3">
        <div>
          <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center gap-2 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Main Menu
          </button>
          <h2 className="text-3xl font-bold">Shopping List</h2>
          <p className="text-slate-400">Add items and tick mark what you have bought.</p>
        </div>
        <div className="px-4 py-3 rounded-2xl bg-slate-900 border border-white/10 text-sm text-slate-300">
          Completion <span className="text-emerald-300 font-bold">{stats.completion}%</span>
        </div>
      </div>

      <div className="glass rounded-3xl border border-white/10 p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-xs text-slate-400">Total</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3">
            <p className="text-xs text-amber-300">Pending</p>
            <p className="text-2xl font-bold">{stats.pending}</p>
          </div>
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3">
            <p className="text-xs text-emerald-300">Bought</p>
            <p className="text-2xl font-bold">{stats.bought}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[2fr,0.8fr,0.8fr,auto] gap-3">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Add a new item..."
            className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm"
          />
          <input
            value={qty}
            onChange={(event) => setQty(event.target.value)}
            placeholder="Qty"
            type="number"
            min="1"
            className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm"
          />
          <input
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
            placeholder="unit"
            className="rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm"
          />
          <button
            onClick={addItem}
            className="rounded-2xl bg-blue-600 px-4 py-3 hover:bg-blue-500 inline-flex items-center justify-center"
            aria-label="Add shopping item"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="glass rounded-3xl border border-white/10 p-5 sm:p-6">
        {items.length === 0 ? (
          <div className="text-center text-slate-400 py-14">Your shopping list is empty.</div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 ${
                  item.bought
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : 'border-white/10 bg-white/5'
                }`}
              >
                <div>
                  <p className={`font-semibold ${item.bought ? 'line-through text-slate-400' : ''}`}>{item.name}</p>
                  <p className="text-xs text-slate-400">Qty {item.qty} {item.unit}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleBought(item.id)}
                    className={`px-3 py-2 rounded-xl text-xs inline-flex items-center gap-1 ${
                      item.bought
                        ? 'bg-slate-800 text-slate-300'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {item.bought ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                    {item.bought ? 'Unmark' : 'Bought'}
                  </button>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="px-3 py-2 rounded-xl bg-rose-900/30 text-rose-300 inline-flex items-center"
                    aria-label={`Delete ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {items.some((item) => item.bought) && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <button
              onClick={clearBought}
              className="text-sm px-4 py-2 rounded-xl border border-rose-500/30 text-rose-300 hover:bg-rose-900/20"
            >
              Remove Bought Items
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShoppingList;
