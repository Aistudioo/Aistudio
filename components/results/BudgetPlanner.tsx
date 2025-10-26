import React, { useState } from 'react';
import type { BudgetStrategy } from '../../types';

const BudgetPlanner: React.FC<{
    onGenerate: (budget: string, period: string) => void;
    isLoading: boolean;
    strategy: BudgetStrategy | null;
}> = ({ onGenerate, isLoading, strategy }) => {
    const [budget, setBudget] = useState('5000000');
    const [period, setPeriod] = useState('30 Hari');

    if (strategy) {
        return (
            <div className="mb-8 p-6 bg-white border border-slate-200 rounded-lg shadow-sm">
                <h3 className="text-xl font-bold text-slate-800">📊 Strategi Anggaran AI</h3>
                <p className="text-sm text-slate-600 mt-1 mb-4">{strategy.summary}</p>
                <div className="space-y-4">
                    {strategy.allocations.map((alloc, index) => (
                        <div key={index} className="p-4 bg-slate-50 rounded-md">
                            <p className="font-bold text-slate-800">{alloc.phase}</p>
                            <p className="text-sm text-slate-600 mt-1">{alloc.rationale}</p>
                            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                                <span className="font-semibold">Anggaran: {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(alloc.allocated_budget)}</span>
                                <span className="font-semibold">Fokus Hari: {alloc.focus_days.join(', ')}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="mb-8 p-6 bg-white border border-slate-200 rounded-lg shadow-sm">
            <h3 className="text-xl font-bold text-slate-800">Buat Strategi Anggaran AI</h3>
            <p className="text-sm text-slate-600 mt-1 mb-4">Biarkan AI mengalokasikan total anggaran Anda secara strategis ke seluruh paket iklan yang ada.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                    <label htmlFor="totalBudget" className="block text-sm font-medium text-slate-700">Total Anggaran (IDR)</label>
                    <input
                        type="number"
                        id="totalBudget"
                        value={budget}
                        onChange={e => setBudget(e.target.value)}
                        className="mt-1 w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary"
                    />
                </div>
                <div>
                    <label htmlFor="campaignPeriod" className="block text-sm font-medium text-slate-700">Periode Kampanye</label>
                    <input
                        type="text"
                        id="campaignPeriod"
                        value={period}
                        onChange={e => setPeriod(e.target.value)}
                        className="mt-1 w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary"
                    />
                </div>
                <button
                    onClick={() => onGenerate(budget, period)}
                    disabled={isLoading}
                    className="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition disabled:bg-slate-400"
                >
                    {isLoading ? 'Menyusun...' : 'Buat Strategi'}
                </button>
            </div>
        </div>
    );
};

export default BudgetPlanner;
