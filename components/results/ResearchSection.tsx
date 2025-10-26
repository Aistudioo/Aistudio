import React from 'react';
import type { CampaignPlan } from '../../types';

const ResearchSection: React.FC<{ research: CampaignPlan['research'] }> = ({ research }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
        Pain Points Utama Audiens
      </h3>
      <ul className="space-y-3">
        {research.pain_points.map((p, i) => (
          <li key={i} className="p-3 bg-slate-100 rounded-md">
            <p className="font-semibold text-slate-700">{p.point}</p>
            <p className="text-sm text-slate-500 mt-1 italic">Mengapa: {p.why}</p>
          </li>
        ))}
      </ul>
    </div>
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
        Ide & Tren Relevan
      </h3>
      <ul className="space-y-3">
        {research.trends.map((t, i) => (
          <li key={i} className="p-3 bg-slate-100 rounded-md">
            <p className="font-semibold text-slate-700">{t.idea}</p>
            <p className="text-sm text-slate-500 mt-1 italic">Kesesuaian: {t.why}</p>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export default ResearchSection;
