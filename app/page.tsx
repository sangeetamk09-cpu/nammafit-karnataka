'use client';
import React, { useState, useMemo } from 'react';
import foods from '../data/karnatakaFoods.json';
import workouts from '../data/workouts.json';
import { calculateTargets, GoalType, Gender } from '../utils/macroCalculator';

export default function KarnatakaFitApp() {
  const [tab, setTab] = useState<'dashboard' | 'meals' | 'workouts'>('dashboard');
  const [goal, setGoal] = useState<GoalType>('fat_loss');
  const [diet, setDiet] = useState<'veg' | 'egg' | 'non-veg'>('veg');
  const [weight, setWeight] = useState(72);
  const [loggedIds, setLoggedIds] = useState<string[]>(['idli-sambar', 'jolada-rotti', 'hesaru-kalu-palya']);

  const targets = useMemo(() => calculateTargets({
    weightKg: weight,
    heightCm: 172,
    age: 28,
    gender: 'male' as Gender,
    activityMultiplier: 1.45,
    goal,
  }), [weight, goal]);

  const loggedFoods = loggedIds.map(id => foods.find(f => f.id === id)!).filter(Boolean);
  const totals = loggedFoods.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fats: acc.fats + item.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  const suggestedMeals = foods.filter(f => f.diet.includes(diet));

  const toggleFood = (id: string) => {
    setLoggedIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center">
      <div className="w-full max-w-md bg-white min-h-screen shadow-lg flex flex-col justify-between">
        <div className="p-5 bg-emerald-700 text-white rounded-b-2xl">
          <h1 className="text-xl font-bold">NammaFit Karnataka</h1>
          <p className="text-xs text-emerald-100">Goal-Based Indian Macro & Workout Tracker</p>

          <div className="grid grid-cols-2 gap-2 mt-4 text-slate-800 text-xs">
            <select value={goal} onChange={e => setGoal(e.target.value as GoalType)} className="p-2 rounded bg-white font-medium">
              <option value="fat_loss">Goal: Fat Loss</option>
              <option value="muscle_gain">Goal: Muscle Gain</option>
              <option value="maintenance">Goal: Maintenance</option>
            </select>
            <select value={diet} onChange={e => setDiet(e.target.value as 'veg' | 'egg' | 'non-veg')} className="p-2 rounded bg-white font-medium">
              <option value="veg">Diet: Pure Veg</option>
              <option value="egg">Diet: Eggetarian</option>
              <option value="non-veg">Diet: Non-Veg</option>
            </select>
          </div>
        </div>

        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {tab === 'dashboard' && (
            <>
              <div className="bg-slate-50 p-4 rounded-xl border">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-slate-700">Daily Calories</span>
                  <span className="text-sm font-bold text-emerald-700">{Math.round(totals.calories)} / {targets.calories} kcal</span>
                </div>
                <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-3" style={{ width: `${Math.min(100, (totals.calories / targets.calories) * 100)}%` }} />
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
                  <div className="bg-white p-2 rounded border">
                    <p className="text-slate-500">Protein</p>
                    <p className="font-bold text-slate-800">{Math.round(totals.protein)}g / {targets.protein}g</p>
                  </div>
                  <div className="bg-white p-2 rounded border">
                    <p className="text-slate-500">Carbs</p>
                    <p className="font-bold text-slate-800">{Math.round(totals.carbs)}g / {targets.carbs}g</p>
                  </div>
                  <div className="bg-white p-2 rounded border">
                    <p className="text-slate-500">Fats</p>
                    <p className="font-bold text-slate-800">{Math.round(totals.fats)}g / {targets.fats}g</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border">
                <label className="text-xs font-semibold text-slate-600 block mb-1">Current Weight (kg): {weight} kg</label>
                <input type="range" min="45" max="130" value={weight} onChange={e => setWeight(Number(e.target.value))} className="w-full accent-emerald-600" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-700 mb-2">Today&apos;s Logged Karnataka Meals</h2>
                {loggedFoods.map(item => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-white border rounded-lg mb-2 text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">{item.name}</p>
                      <p className="text-slate-500">{item.unit} • {item.protein}g Protein</p>
                    </div>
                    <span className="font-bold text-emerald-700">{item.calories} kcal</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'meals' && (
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-slate-700">Tap to Log / Unlog Regional Dishes</h2>
              {suggestedMeals.map(food => {
                const isLogged = loggedIds.includes(food.id);
                return (
                  <div key={food.id} onClick={() => toggleFood(food.id)} className={`p-3 rounded-xl border cursor-pointer flex justify-between items-center ${isLogged ? 'bg-emerald-50 border-emerald-500' : 'bg-white'}`}>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{food.name}</p>
                      <p className="text-xs text-slate-500">{food.unit} | P: {food.protein}g • C: {food.carbs}g • F: {food.fats}g</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-1 rounded bg-slate-100">{isLogged ? 'Added ✓' : `+ ${food.calories}`}</span>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'workouts' && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-700">Recommended Plan ({goal.replace('_', ' ').toUpperCase()})</h2>
              {workouts[goal].map((session, i) => (
                <div key={i} className="p-4 bg-slate-50 border rounded-xl">
                  <h3 className="font-bold text-sm text-emerald-800 mb-2">{session.day}</h3>
                  <ul className="text-xs space-y-1 text-slate-700 list-disc pl-4">
                    {session.exercises.map((ex, idx) => <li key={idx}>{ex}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 border-t bg-white text-xs font-semibold text-slate-600">
          <button onClick={() => setTab('dashboard')} className={`p-3 ${tab === 'dashboard' ? 'text-emerald-700 border-t-2 border-emerald-700' : ''}`}>Dashboard</button>
          <button onClick={() => setTab('meals')} className={`p-3 ${tab === 'meals' ? 'text-emerald-700 border-t-2 border-emerald-700' : ''}`}>Meal Plan</button>
          <button onClick={() => setTab('workouts')} className={`p-3 ${tab === 'workouts' ? 'text-emerald-700 border-t-2 border-emerald-700' : ''}`}>Workouts</button>
        </div>
      </div>
    </div>
  );
}
