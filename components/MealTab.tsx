'use client';
import React, { useState } from 'react';

export interface FoodItem {
  id: string; name: string; unit: string;
  calories: number; protein: number; carbs: number; fats: number;
  diet: string[]; meal: string[];
}

interface Props {
  foods: FoodItem[];
  loggedMap: Record<string, number>;
  updatePortion: (id: string, delta: number) => void;
  generateDayPlan: () => void;
}

export default function MealTab({ foods, loggedMap, updatePortion, generateDayPlan }: Props) {
  const [search, setSearch] = useState('');
  const [mealFilter, setMealFilter] = useState('all');

  const filtered = foods.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) &&
    (mealFilter === 'all' || f.meal.includes(mealFilter))
  );

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-bold text-slate-700">Karnataka Food Explorer</h2>
        <button onClick={generateDayPlan} className="text-xs bg-emerald-700 text-white px-3 py-1.5 rounded-lg font-semibold">
          Auto-Fill Day ✨
        </button>
      </div>
      <input
        type="text"
        placeholder="Search Jolada Rotti, Ragi Mudde, Girmit..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full p-2.5 text-xs border rounded-xl bg-slate-50"
      />
      <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
        {['all', 'breakfast', 'lunch', 'dinner', 'snack'].map(m => (
          <button key={m} onClick={() => setMealFilter(m)} className={`px-3 py-1 rounded-full capitalize font-medium ${mealFilter === m ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {m}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {filtered.map(food => {
          const qty = loggedMap[food.id] || 0;
          return (
            <div key={food.id} className={`p-3 rounded-xl border flex justify-between items-center ${qty > 0 ? 'bg-emerald-50 border-emerald-500' : 'bg-white'}`}>
              <div className="pr-2">
                <p className="text-sm font-semibold text-slate-800">{food.name}</p>
                <p className="text-xs text-slate-500">{food.unit}</p>
                <p className="text-[11px] text-slate-600 mt-0.5">{food.calories} kcal • P:{food.protein}g • C:{food.carbs}g • F:{food.fats}g</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {qty > 0 ? (
                  <>
                    <button onClick={() => updatePortion(food.id, -0.5)} className="w-7 h-7 rounded-lg bg-white border font-bold">-</button>
                    <span className="text-xs font-bold text-emerald-800 w-7 text-center">{qty}x</span>
                    <button onClick={() => updatePortion(food.id, 0.5)} className="w-7 h-7 rounded-lg bg-emerald-700 text-white font-bold">+</button>
                  </>
                ) : (
                  <button onClick={() => updatePortion(food.id, 1)} className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100">+ Add</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
