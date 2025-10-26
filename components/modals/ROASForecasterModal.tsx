import React, { useState } from 'react';
import type { ROASForecast } from '../../types';
import Loader from '../Loader';

const ROASForecasterModal: React.FC<{
    onClose: () => void;
    onGenerate: (aov: number, targetROAS: string) => void;
    isLoading: boolean;
    forecast: ROASForecast | null;
    totalBudget: string | null;
}> = ({ onClose, onGenerate, isLoading, forecast, totalBudget }) => {
    const [aov, setAov] = useState('150000');
    const [targetROAS, setTargetROAS] = useState('4x');

    const handleSubmit = () => {
        if (!aov || !targetROAS) {
            alert("Harap isi semua field.");
            return;
        }
        onGenerate(Number(aov), targetROAS);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold">💰 Proyeksi ROAS & GMV</h3>
                            <p className="text-slate-600 mt-1">Simulasikan hasil finansial dari kampanye iklan Anda.</p>
                        </div>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>

                    {!forecast && !isLoading && (
                        <div className="mt-6 space-y-4">
                             <div className="p-4 bg-indigo-50 rounded-lg text-center border border-indigo-200">
                                <p className="font-semibold text-indigo-800">Total Anggaran yang Digunakan untuk Proyeksi:</p>
                                <p className="text-2xl font-bold text-indigo-900">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(Number(totalBudget || 0))}</p>
                                <p className="text-xs text-indigo-600">(Berdasarkan total anggaran dari Budget Planner)</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="aov" className="block text-sm font-medium text-slate-700">Nilai Pesanan Rata-Rata (AOV)</label>
                                    <input type="number" id="aov" value={aov} onChange={e => setAov(e.target.value)} className="mt-1 w-full p-2 border border-slate-300 rounded-md shadow-sm" />
                                </div>
                                <div>
                                    <label htmlFor="targetROAS" className="block text-sm font-medium text-slate-700">Target ROAS Ideal</label>
                                    <input type="text" id="targetROAS" value={targetROAS} onChange={e => setTargetROAS(e.target.value)} placeholder="Contoh: 4x" className="mt-1 w-full p-2 border border-slate-300 rounded-md shadow-sm" />
                                </div>
                            </div>
                            <button onClick={handleSubmit} className="w-full bg-brand-secondary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-secondary/90 transition">
                                Buat Proyeksi
                            </button>
                        </div>
                    )}
                    
                    {isLoading && <div className="mt-6"><Loader message="AI sedang menghitung proyeksi finansial..." /></div>}

                    {forecast && (
                         <div className="mt-6 space-y-4">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {forecast.scenarios.map(scenario => (
                                    <div key={scenario.scenario_name} className="p-4 bg-slate-50 rounded-lg border flex flex-col">
                                        <h4 className="font-bold text-slate-800">{scenario.scenario_name}</h4>
                                        <p className="text-xs text-slate-500 mt-1 mb-3">{scenario.description}</p>
                                        <div className="flex-grow space-y-2 mb-4">
                                            <div className="bg-white p-2 rounded-md border">
                                                <p className="text-sm font-semibold">Estimasi GMV:</p>
                                                <p className="text-lg font-bold text-green-600">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(scenario.estimated_gmv)}</p>
                                            </div>
                                            <div className="bg-white p-2 rounded-md border">
                                                <p className="text-sm font-semibold">Estimasi ROAS:</p>
                                                <p className="text-lg font-bold text-blue-600">{scenario.estimated_roas}</p>
                                            </div>
                                        </div>
                                        <details className="text-xs">
                                            <summary className="cursor-pointer font-semibold text-slate-600">Lihat Alasan & Alokasi</summary>
                                            <div className="mt-2 p-2 bg-white rounded-md border">
                                                <p className="font-bold">Alasan:</p>
                                                <p>{scenario.strategic_rationale}</p>
                                                <p className="mt-2 font-bold">Alokasi:</p>
                                                <p>{scenario.budget_allocation_summary}</p>
                                            </div>
                                        </details>
                                    </div>
                                ))}
                            </div>
                             <div className="mt-4 p-4 bg-indigo-100 rounded-lg border border-indigo-200">
                                <h4 className="font-bold text-indigo-800">Rekomendasi Ringkas</h4>
                                <p className="text-sm text-indigo-700 mt-1">{forecast.summary_recommendation}</p>
                            </div>
                         </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ROASForecasterModal;
