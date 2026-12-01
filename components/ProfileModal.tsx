'use client';
import React from 'react';
import { Gender, GoalType } from '../utils/macroCalculator';

interface Props {
  name: string; setName: (v: string) => void;
  gender: Gender; setGender: (v: Gender) => void;
  age: number; setAge: (v: number) => void;
  heightCm: number; setHeightCm: (v: number) => void;
  weight: number; setWeight: (v: number) => void;
  activity: number; setActivity: (v: number) => void;
  goal: GoalType; setGoal: (v: GoalType) => void;
  diet: 'veg' | 'egg' | 'non-veg'; setDiet: (v: 'veg' | 'egg' | 'non-veg') => void;
  onSave: () => void;
  onClose: () => void;
}

export default function ProfileModal(p: Props) {
  return (
    <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full rounded-2xl p-5 shadow-xl space-y-3 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-emerald-800">Your Fitness Profile</h2>
          <button onClick={p.onClose} className="text-xs text-slate-400">Close ✕</button>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="col-span-2">
            <label className="font-semibold text-slate-700 block mb-1">Your Name</label>
            <input type="text" value={p.name} onChange={e => p.setName(e.target.value)} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Gender</label>
            <select value={p.gender} onChange={e => p.setGender(e.target.value as Gender)} className="w-full p-2 border rounded-lg bg-white">
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Age (yrs)</label>
            <input type="number" value={p.age} onChange={e => p.setAge(Number(e.target.value))} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Height (cm)</label>
            <input type="number" value={p.heightCm} onChange={e => p.setHeightCm(Number(e.target.value))} className="w-full p-2 border rounded-lg" />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">Weight (kg)</label>
            <input type="number" value={p.weight} onChange={e => p.setWeight(Number(e.target.value))} className="w-full p-2 border rounded-lg" />
          </div>
          <div className="col-span-2">
            <label className="font-semibold text-slate-700 block mb-1">Activity Level</label>
            <select value={p.activity} onChange={e => p.setActivity(Number(e.target.value))} className="w-full p-2 border rounded-lg bg-white">
              <option value={1.2}>Sedentary (Desk job)</option>
              <option value={1.375}>Lightly Active (1–3 days/wk)</option>
              <option value={1.55}>Moderately Active (3–5 days/wk)</option>
              <option value={1.725}>Very Active (6–7 days/wk)</option>
            </select>
          </div>
        </div>
        <button onClick={p.onSave} className="w-full py-2.5 bg-emerald-700 text-white font-semibold rounded-xl text-sm">
          Save & Calculate Targets
        </button>
      </div>
    </div>
  );
}
