'use client';
import React, { useState, useMemo, useEffect } from 'react';
import foods from '../data/karnatakaFoods.json';
import workouts from '../data/workouts.json';
import { calculateTargets, GoalType, Gender } from '../utils/macroCalculator';
import ProfileModal from '../components/ProfileModal';
import MealTab from '../components/MealTab';

export default function KarnatakaFitApp() {
  const [tab, setTab] = useState<'dashboard' | 'meals' | 'workouts'>('dashboard');
  const [showProfile, setShowProfile] = useState(false);
  const [name, setName] = useState('Sangeeta');
  const [age, setAge] = useState(26);
  const [heightCm, setHeightCm] = useState(165);
  const [weight, setWeight] = useState(65);
  const [gender, setGender] = useState<Gender>('female');
  const [activity, setActivity] = useState(1.45);
  const [goal, setGoal] = useState<GoalType>('fat_loss');
  const [diet, setDiet] = useState<'veg' | 'egg' | 'non-veg'>('veg');
  const [loggedMap, setLoggedMap] = useState<Record<string, number>>({ 'idli-sambar': 1, 'jolada-rotti': 2, 'togari-bele-dal': 1 });
  const [water, setWater] = useState(5);
  const [steps, setSteps] = useState(5500);
  const [doneEx, setDoneEx] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const saved = localStorage.getItem('nammafit_profile');
    if (saved) {
      const p = JSON.parse(saved);
      setName(p.name ?? 'Sangeeta'); setAge(p.age ?? 26); setHeightCm(p.heightCm ?? 165);
      setWeight(p.weight ?? 65); setGender(p.gender ?? 'female'); setActivity(p.activity ?? 1.45);
      setGoal(p.goal ?? 'fat_loss'); setDiet(p.diet ?? 'veg');
    } else setShowProfile(true);
  }, []);

  const saveProfile = () => {
    localStorage.setItem('nammafit_profile', JSON.stringify({ name, age, heightCm, weight, gender, activity, goal, diet }));
    setShowProfile(false);
  };

  const targets = useMemo(() => calculateTargets({ weightKg: weight, heightCm, age, gender, activityMultiplier: activity, goal }), [weight, heightCm, age, gender, activity, goal]);
  const bmi = (weight / Math.pow(heightCm / 100, 2)).toFixed(1);
  const allowedFoods = foods.filter(f => f.diet.includes(diet));

  const loggedEntries = Object.entries(loggedMap)
    .filter(([, q]) => q > 0)
    .map(([id, qty]) => ({ ...foods.find(f => f.id === id)!, qty }))
    .filter(x => x.id);

  const totals = loggedEntries.reduce((a, i) => ({
    calories: a.calories + i.calories * i.qty,
    protein: a.protein + i.protein * i.qty,
    carbs: a.carbs + i.carbs * i.qty,
    fats: a.fats + i.fats * i.qty,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 });

  const updatePortion = (id: string, delta: number) => {
    setLoggedMap(prev => {
      const next = Math.max(0, Number(((prev[id] || 0) + delta).toFixed(1)));
      const copy = { ...prev };
      if (next === 0) delete copy[id]; else copy[id] = next;
      return copy;
    });
  };

  const generateDayPlan = () => {
    const pick = (m: string) => {
      const p = allowedFoods.filter(f => f.meal.includes(m));
      return p[Math.floor(Math.random() * p.length)];
    };
    const next: Record<string, number> = {};
    const bf = pick('breakfast'); const ln = pick('lunch'); const sn = pick('snack'); const dn = pick('dinner');
    if (bf) next[bf.id] = 1;
    if (ln) next[ln.id] = goal === 'muscle_gain' ? 2 : 1.5;
    if (sn) next[sn.id] = 1;
    if (dn) next[dn.id] = 1;
    setLoggedMap(next);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center">
      <div className="w-full max-w-md bg-white min-h-screen shadow-lg flex flex-col justify-between relative">
        {showProfile && (
          <ProfileModal name={name} setName={setName} gender={gender} setGender={setGender} age={age} setAge={setAge} heightCm={heightCm} setHeightCm={setHeightCm} weight={weight} setWeight={setWeight} activity={activity} setActivity={setActivity} goal={goal} setGoal={setGoal} diet={diet} setDiet={setDiet} onSave={saveProfile} onClose={() => setShowProfile(false)} />
        )}

        <div className="p-5 bg-emerald-700 text-white rounded-b-2xl">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-bold">Namaskara, {name}!</h1>
              <p className="text-xs text-emerald-100">BMI: {bmi} • {heightCm} cm • {age} yrs</p>
            </div>
            <button onClick={() => setShowProfile(true)} className="text-xs bg-emerald-800 px-3 py-1.5 rounded-full font-semibold border border-emerald-500">Edit Profile</button>
          </div>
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
                  <div className="bg-white p-2 rounded border"><p className="text-slate-500">Protein</p><p className="font-bold">{Math.round(totals.protein)}g / {targets.protein}g</p></div>
                  <div className="bg-white p-2 rounded border"><p className="text-slate-500">Carbs</p><p className="font-bold">{Math.round(totals.carbs)}g / {targets.carbs}g</p></div>
                  <div className="bg-white p-2 rounded border"><p className="text-slate-500">Fats</p><p className="font-bold">{Math.round(totals.fats)}g / {targets.fats}g</p></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-sky-50 p-3 rounded-xl border border-sky-200">
                  <p className="font-semibold text-sky-900">Water Intake</p>
                  <p className="text-lg font-bold text-sky-700 my-1">{water} / 8 glasses</p>
                  <div className="flex gap-1.5">
                    <button onClick={() => setWater(Math.max(0, water - 1))} className="px-2.5 py-1 bg-white rounded border font-bold">-</button>
                    <button onClick={() => setWater(water + 1)} className="px-2.5 py-1 bg-sky-600 text-white rounded font-bold">+1</button>
                  </div>
                </div>
                <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
                  <p className="font-semibold text-amber-900">Daily Steps</p>
                  <p className="text-lg font-bold text-amber-700 my-1">{steps.toLocaleString()}</p>
                  <button onClick={() => setSteps(steps + 1000)} className="px-2.5 py-1 bg-amber-600 text-white rounded font-bold">+1,000</button>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border">
                <label className="text-xs font-semibold text-slate-600 block mb-1">Weight Check-In: {weight} kg</label>
                <input type="range" min="40" max="150" value={weight} onChange={e => setWeight(Number(e.target.value))} className="w-full accent-emerald-600" />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-sm font-bold text-slate-700">Today&apos;s Logged Meals</h2>
                  <button onClick={generateDayPlan} className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-lg font-semibold">Auto-Generate ✨</button>
                </div>
                {loggedEntries.map(item => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-white border rounded-lg mb-2 text-xs">
                    <div>
                      <p className="font-semibold text-slate-800">{item.name} <span className="text-emerald-700">({item.qty}x)</span></p>
                      <p className="text-slate-500">{item.unit} • {(item.protein * item.qty).toFixed(1)}g Protein</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => updatePortion(item.id, -0.5)} className="px-2 py-1 bg-slate-100 rounded font-bold">-</button>
                      <span className="font-bold text-emerald-700 min-w-[48px] text-right">{Math.round(item.calories * item.qty)} kcal</span>
                      <button onClick={() => updatePortion(item.id, 0.5)} className="px-2 py-1 bg-slate-100 rounded font-bold">+</button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'meals' && <MealTab foods={allowedFoods} loggedMap={loggedMap} updatePortion={updatePortion} generateDayPlan={generateDayPlan} />}

          {tab === 'workouts' && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-700">Workout Tracker ({goal.replace('_', ' ').toUpperCase()})</h2>
              {workouts[goal].map((s, i) => (
                <div key={i} className="p-4 bg-slate-50 border rounded-xl space-y-2">
                  <h3 className="font-bold text-sm text-emerald-800">{s.day}</h3>
                  {s.exercises.map((ex, idx) => {
                    const k = `${goal}-${i}-${idx}`;
                    return (
                      <label key={idx} onClick={() => setDoneEx(p => ({ ...p, [k]: !p[k] }))} className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer ${doneEx[k] ? 'bg-emerald-50 border-emerald-400 line-through text-slate-400' : 'bg-white'}`}>
                        <input type="checkbox" checked={!!doneEx[k]} onChange={() => {}} className="accent-emerald-600" />
                        <span>{ex}</span>
                      </label>
                    );
                  })}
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
