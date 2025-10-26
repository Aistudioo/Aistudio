import React from 'react';
import type { AdPackage, BudgetStrategy, FunnelStrategy, AdCopy, ROASForecast, OptimizedBudgetPlan } from '../../types';
import BudgetPlanner from './BudgetPlanner';
import FunnelStrategySection from './FunnelStrategySection';

const PaidAdsSection: React.FC<{ 
    adPackages: Record<number, AdPackage>;
    onGenerateBudget: (budget: string, period: string) => void;
    isGeneratingBudget: boolean;
    budgetStrategy: BudgetStrategy | null;
    onGenerateFunnel: () => void;
    isGeneratingFunnel: boolean;
    funnelStrategy: FunnelStrategy | null;
    onOpenABTestModal: (pkg: AdPackage) => void;
    onOpenROASModal: () => void;
    roasForecast: ROASForecast | null;
    onOpenOptimizerModal: () => void;
    optimizedBudgetPlan: OptimizedBudgetPlan | null;
}> = ({ 
    adPackages, onGenerateBudget, isGeneratingBudget, budgetStrategy, onGenerateFunnel, 
    isGeneratingFunnel, funnelStrategy, onOpenABTestModal, onOpenROASModal, roasForecast,
    onOpenOptimizerModal, optimizedBudgetPlan
}) => {
    // FIX: Cast the result of Object.values to AdPackage[] to ensure correct typing for sorting and mapping.
    const packages = (Object.values(adPackages) as AdPackage[]).sort((a, b) => a.day - b.day);

    return (
        <div className="space-y-6">
            <FunnelStrategySection
                adPackages={packages}
                onGenerate={onGenerateFunnel}
                isLoading={isGeneratingFunnel}
                strategy={funnelStrategy}
            />

             <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800">Finansial & Optimasi</h3>
                <p className="text-sm text-slate-500 mt-1">Gunakan AI untuk memproyeksikan dan mengoptimalkan hasil finansial dari kampanye iklan Anda.</p>
                <div className="mt-3 flex flex-wrap gap-3">
                    <button
                        onClick={onOpenROASModal}
                        disabled={!budgetStrategy}
                        className="bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg hover:bg-brand-secondary/90 transition disabled:bg-slate-400 disabled:cursor-not-allowed"
                    >
                        💰 Buat Proyeksi ROAS & GMV
                    </button>
                    <button
                        onClick={onOpenOptimizerModal}
                        disabled={!budgetStrategy}
                        className="bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transition disabled:bg-slate-400 disabled:cursor-not-allowed"
                    >
                        🎯 Optimalkan Anggaran untuk Tujuan
                    </button>
                </div>
                {!budgetStrategy && <p className="text-xs text-slate-500 mt-2">Buat strategi anggaran terlebih dahulu untuk mengaktifkan fitur optimasi & proyeksi.</p>}
            </div>

            {/* ROAS Forecast History */}
            {roasForecast && (
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                    <h3 className="text-xl font-bold text-slate-800">💰 Hasil Proyeksi ROAS & GMV</h3>
                    <p className="text-sm text-slate-500 mt-1">Ini adalah hasil proyeksi terakhir yang Anda buat. Anda dapat membuat yang baru dari modal.</p>
                    <div className="mt-4 space-y-4">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {roasForecast.scenarios.map(scenario => (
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
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 p-4 bg-indigo-100 rounded-lg border border-indigo-200">
                            <h4 className="font-bold text-indigo-800">Rekomendasi Ringkas</h4>
                            <p className="text-sm text-indigo-700 mt-1">{roasForecast.summary_recommendation}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Optimized Budget Plan History */}
            {optimizedBudgetPlan && (
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                    <h3 className="text-xl font-bold text-slate-800">🎯 Hasil Optimasi Anggaran</h3>
                    <p className="text-sm text-slate-500 mt-1">Ini adalah hasil optimasi anggaran terakhir yang Anda buat.</p>
                    <div className="mt-4 space-y-4">
                        <div className="p-4 bg-indigo-100 rounded-lg text-center border border-indigo-200">
                            <p className="font-semibold text-indigo-800">Rekomendasi Anggaran Optimal:</p>
                            <p className="text-3xl font-bold text-indigo-900">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(optimizedBudgetPlan.recommended_total_budget)}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-lg border">
                            <h4 className="font-bold text-slate-800 mb-2">Alokasi Funnel</h4>
                            <ul className="space-y-2">
                                {optimizedBudgetPlan.allocations.map(alloc => (
                                    <li key={alloc.funnel_stage} className="text-sm flex justify-between">
                                        <span className="font-semibold">{alloc.funnel_stage}</span>
                                        <span>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(alloc.allocated_budget)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                         <div className="p-4 bg-slate-50 rounded-lg border">
                            <h4 className="font-bold text-slate-800 mb-2">Ringkasan Strategis</h4>
                            <p className="text-sm text-slate-600">{optimizedBudgetPlan.summary}</p>
                        </div>
                    </div>
                </div>
            )}

             <BudgetPlanner 
                onGenerate={onGenerateBudget}
                isLoading={isGeneratingBudget}
                strategy={budgetStrategy}
            />
            {packages.length === 0 ? (
                <div className="bg-white p-6 rounded-lg shadow-sm text-center border border-slate-200">
                    <p className="text-slate-600 font-semibold">Belum ada paket iklan yang dibuat.</p>
                    <p className="text-sm text-slate-500 mt-1">Buka tab "Materi", dan klik tombol "🛠️ Buat Paket Iklan" pada konten yang ingin Anda iklankan.</p>
                </div>
            ) : (
                packages.map((pkg) => (
                    <div key={pkg.day} className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                        <h3 className="text-xl font-bold text-slate-800">📦 Paket Iklan untuk Hari ke-{pkg.day}</h3>
                        <p className="text-sm text-slate-500 mb-4 italic">Berdasarkan konten: "{pkg.originalTitle}"</p>
                        
                        <div className="space-y-4">
                            {/* Targeting */}
                            <div className="p-4 bg-slate-50 rounded-lg border">
                                <h4 className="font-bold text-slate-700">🎯 Targeting Audiens</h4>
                                <p className="text-sm my-2">{pkg.targeting.description}</p>
                                <p className="text-sm"><strong className="font-semibold">Minat:</strong> {pkg.targeting.interests.join(', ')}</p>
                                <p className="text-sm"><strong className="font-semibold">Perilaku:</strong> {pkg.targeting.behaviors.join(', ')}</p>
                            </div>
                            
                           {/* Ad Copies with A/B Test Button */}
                            <div className="p-4 bg-slate-50 rounded-lg mt-4 border">
                                <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
                                    <h4 className="font-bold text-slate-700">✍️ Ad Copies</h4>
                                    <button 
                                        onClick={() => onOpenABTestModal(pkg)}
                                        className="text-xs bg-indigo-100 text-indigo-800 font-bold py-1 px-3 rounded-full hover:bg-indigo-200 transition">
                                        🧪 Rancang A/B Test
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                   {Object.entries(pkg.ad_copies).map(([key, copy]) => (
                                        <div key={key} className="p-4 bg-white rounded-lg shadow-sm border">
                                            <h5 className="font-bold text-slate-600 text-sm">Versi {key}</h5>
                                            <p className="text-sm mt-2"><strong className="font-semibold">Headline:</strong> {copy.headline}</p>
                                            <p className="text-sm mt-1"><strong className="font-semibold">Body:</strong> {copy.body_text}</p>
                                        </div>
                                   ))}
                                </div>
                            </div>

                            {/* Visual & CTA */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                 <div className="p-4 bg-slate-50 rounded-lg border">
                                    <h4 className="font-bold text-slate-700">🖼️ Brief Visual</h4>
                                    <p className="text-sm mt-2">{pkg.visual_brief}</p>
                                </div>
                                 <div className="p-4 bg-slate-50 rounded-lg border">
                                    <h4 className="font-bold text-slate-700">👆 Rekomendasi CTA</h4>
                                     <div className="flex flex-wrap gap-2 mt-2">
                                        {pkg.cta_recommendations.map(cta => (
                                            <span key={cta} className="text-xs bg-brand-secondary/20 text-brand-secondary font-bold px-3 py-1 rounded-full">{cta}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default PaidAdsSection;