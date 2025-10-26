import React, { useState } from 'react';
import type { WeeklyMaterial } from '../../types';

const AdGeneratorModal: React.FC<{
  material: WeeklyMaterial | null;
  onClose: () => void;
  onGenerate: (goal: string) => void;
  isLoading: boolean;
}> = ({ material, onClose, onGenerate, isLoading }) => {
  const [adGoal, setAdGoal] = useState('Sales');

  if (!material) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(adGoal);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold">🛠️ Buat Paket Iklan AI</h3>
              <p className="text-slate-600 mt-1">Ubah konten "<strong>{material.hook}</strong>" menjadi aset iklan yang siap digunakan.</p>
            </div>
            <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="adGoal" className="block text-sm font-medium text-slate-700">Tujuan Iklan</label>
              <select id="adGoal" value={adGoal} onChange={e => setAdGoal(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm rounded-md">
                <option>Sales</option>
                <option>Leads</option>
                <option>Website Clicks</option>
                <option>Engagement</option>
              </select>
            </div>
          </div>
          
          <div className="mt-8">
            <button type="submit" disabled={isLoading} className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-primary/90 transition disabled:bg-slate-400">
              {isLoading ? 'Membuat Paket Iklan...' : 'Buat Paket Iklan AI'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdGeneratorModal;