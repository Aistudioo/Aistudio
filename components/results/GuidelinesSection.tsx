import React from 'react';
import type { CampaignPlan } from '../../types';

const GuidelinesSection: React.FC<{ 
    guidelines: CampaignPlan['brand_guidelines'], 
    highlightedElement: string | null; 
}> = ({ guidelines, highlightedElement }) => {
    const dosClass = highlightedElement === 'guidelines-dos' ? 'ring-2 ring-offset-2 ring-green-400' : '';
    
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`bg-white p-6 rounded-lg shadow-sm transition-all duration-500 border border-slate-200 ${dosClass}`}>
          <h3 className="text-xl font-bold text-green-600 mb-4">✅ Do's</h3>
          <ul className="space-y-2 list-disc list-inside text-slate-700">
            {guidelines.do.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-xl font-bold text-red-600 mb-4">🚫 Don'ts</h3>
          <ul className="space-y-2 list-disc list-inside text-slate-700">
            {guidelines.dont.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        </div>
      </div>
    );
};

export default GuidelinesSection;
