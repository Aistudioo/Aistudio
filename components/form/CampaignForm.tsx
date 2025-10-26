import React, { useRef } from 'react';
import type { CampaignFormState } from '../../types';

const CampaignForm: React.FC<{
  formData: CampaignFormState;
  setFormData: React.Dispatch<React.SetStateAction<CampaignFormState>>;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  onImageUpload: (file: File) => void;
  onOpenPersonaLibrary: () => void;
}> = ({ formData, setFormData, onSubmit, isLoading, onImageUpload, onOpenPersonaLibrary }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleGoalChange = (selectedGoal: string) => {
    const currentGoals = formData.goal ? formData.goal.split(', ').filter(g => g) : [];
    const newGoals = currentGoals.includes(selectedGoal)
      ? currentGoals.filter(g => g !== selectedGoal)
      : [...currentGoals, selectedGoal];
    setFormData(prev => ({ ...prev, goal: newGoals.join(', ') }));
  };

  const handleImageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };
  
  const campaignGoals = ['Awareness', 'Leads', 'Sales', 'Engagement', 'Website Traffic', 'Community Building'];

  return (
    <form onSubmit={onSubmit} className="space-y-8">
       <div className="text-center p-4 bg-indigo-50 rounded-lg border border-indigo-200">
          <h3 className="font-semibold text-lg text-indigo-800">Punya Aset Visual?</h3>
          <p className="text-sm text-indigo-700 mb-3">Unggah gambar produk atau moodboard untuk memulai dengan analisis AI.</p>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageInputChange}
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="bg-indigo-500 text-white font-semibold py-2 px-5 rounded-lg hover:bg-indigo-600 transition shadow"
          >
           💡 Mulai dengan Analisis Visual
          </button>
        </div>

      <fieldset className="space-y-6">
        <legend className="text-lg font-semibold text-slate-800 border-b border-slate-300 w-full pb-2 mb-2">1. Identitas Brand</legend>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="brand" className="block text-sm font-medium text-slate-700 mb-1">Nama Brand</label>
              <input type="text" id="brand" name="brand" value={formData.brand} onChange={handleChange} placeholder="Contoh: Kopi Kenangan" className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition" required />
            </div>
             <div>
              <label htmlFor="tone" className="block text-sm font-medium text-slate-700 mb-1">Tone & Style</label>
              <input type="text" id="tone" name="tone" value={formData.tone} onChange={handleChange} placeholder="Contoh: Edukatif, fun, profesional" className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition" required />
            </div>
             <div className="md:col-span-2">
               <label htmlFor="productUSP" className="block text-sm font-medium text-slate-700 mb-1">Produk / Unique Selling Proposition (USP)</label>
              <textarea id="productUSP" name="productUSP" value={formData.productUSP} onChange={handleChange} placeholder="Apa yang membuat produk Anda unik?" rows={3} className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition" required />
            </div>
         </div>
      </fieldset>

       <fieldset className="space-y-6">
        <legend className="text-lg font-semibold text-slate-800 border-b border-slate-300 w-full pb-2 mb-2">2. Strategi Kampanye</legend>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="platforms" className="block text-sm font-medium text-slate-700 mb-1">Platform Fokus</label>
              <input type="text" id="platforms" name="platforms" value={formData.platforms} onChange={handleChange} placeholder="Contoh: Instagram, TikTok" className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                <label htmlFor="period" className="block text-sm font-medium text-slate-700 mb-1">Periode</label>
                <select id="period" name="period" value={formData.period} onChange={handleChange} className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition bg-white" required>
                  {['7 Hari', '14 Hari', '28 Hari', '30 Hari'].map(option => <option key={option} value={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-slate-700 mb-1">Tgl Mulai</label>
                <input type="date" id="startDate" name="startDate" value={formData.startDate} onChange={handleChange} className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition bg-white" required />
              </div>
            </div>
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Tujuan Kampanye</label>
                <div className="flex flex-wrap gap-2 mt-2">
                    {campaignGoals.map(goal => (
                        <button key={goal} type="button" onClick={() => handleGoalChange(goal)} className={`font-medium py-2 px-4 rounded-full transition-colors duration-200 text-sm ${formData.goal.includes(goal) ? 'bg-brand-primary text-white shadow' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>
                            {formData.goal.includes(goal) ? '✓ ' : ''}{goal}
                        </button>
                    ))}
                </div>
            </div>
            <div className="md:col-span-2">
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor="persona" className="block text-sm font-medium text-slate-700">Persona Audiens</label>
                    <button type="button" onClick={onOpenPersonaLibrary} className="text-xs font-semibold text-brand-primary hover:underline">
                        📚 Buka Perpustakaan
                    </button>
                </div>
              <textarea id="persona" name="persona" value={formData.persona} onChange={handleChange} placeholder="Jelaskan target audiens Anda" rows={3} className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition" required />
            </div>
             <div className="md:col-span-2">
               <label htmlFor="constraints" className="block text-sm font-medium text-slate-700 mb-1">Kendala / Batasan</label>
              <textarea id="constraints" name="constraints" value={formData.constraints} onChange={handleChange} placeholder="Contoh: Tanpa testimoni, hindari klaim medis" rows={2} className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition" />
            </div>
         </div>
      </fieldset>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center items-center gap-3 bg-brand-primary text-white font-bold text-lg py-4 px-6 rounded-lg shadow-md hover:bg-brand-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary transition-all disabled:bg-slate-400 disabled:cursor-not-allowed"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        {isLoading ? 'Menganalisis...' : 'Buat Rencana Kampanye'}
      </button>
    </form>
  );
};

export default CampaignForm;
