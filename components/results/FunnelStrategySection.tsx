import React from 'react';
import type { AdPackage, FunnelStrategy } from '../../types';

const FunnelStrategySection: React.FC<{
    adPackages: AdPackage[];
    onGenerate: () => void;
    isLoading: boolean;
    strategy: FunnelStrategy | null;
}> = ({ adPackages, onGenerate, isLoading, strategy }) => {
    
    if (strategy) {
        const stageColors: Record<string, string> = {
            'Top of Funnel (Awareness)': 'border-sky-500',
            'Middle of Funnel (Consideration)': 'border-amber-500',
            'Bottom of Funnel (Conversion)': 'border-emerald-500',
        };

        return (
            <div className="mb-8 p-6 bg-white border border-slate-200 rounded-lg shadow-sm">
                <h3 className="text-2xl font-bold text-slate-800">🏛️ Arsitektur Funnel AI</h3>
                <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {strategy.stages.map((stage) => (
                        <div key={stage.stage_name} className={`p-4 bg-slate-50 rounded-lg border-t-4 ${stageColors[stage.stage_name]}`}>
                            <h4 className="font-bold text-slate-800">{stage.stage_name}</h4>
                            <p className="text-xs text-slate-500 mt-1 mb-3">{stage.description}</p>
                            <div className="space-y-2">
                                {stage.ads.map(ad => (
                                    <div key={ad.day} className="p-3 bg-white rounded-md shadow-sm">
                                        <p className="font-semibold text-sm text-slate-700">Hari {ad.day}: {ad.originalTitle}</p>
                                        <p className="text-xs text-slate-600 italic mt-1">"{ad.rationale}"</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                    <h4 className="font-bold text-indigo-800">💡 Saran Retargeting</h4>
                    <p className="text-sm text-indigo-700 mt-1">{strategy.retargeting_advice}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="mb-8 p-6 bg-white border-2 border-dashed border-slate-300 rounded-lg text-center">
            <h3 className="text-xl font-bold text-slate-800">Bangun Strategi Funnel AI</h3>
            <p className="text-sm text-slate-600 mt-1 mb-4 max-w-lg mx-auto">Biarkan AI menyusun paket iklan Anda menjadi sebuah corong pemasaran yang strategis, dari awareness hingga konversi.</p>
            <button
                onClick={onGenerate}
                disabled={isLoading || adPackages.length < 2}
                className="bg-brand-secondary text-white font-bold py-2 px-6 rounded-lg hover:bg-brand-secondary/90 transition disabled:bg-slate-400 disabled:cursor-not-allowed"
            >
                {isLoading ? 'Membangun...' : 'Bangun Arsitektur Funnel'}
            </button>
            {adPackages.length < 2 && <p className="text-xs text-slate-500 mt-2">Buat setidaknya 2 paket iklan untuk menggunakan fitur ini.</p>}
        </div>
    );
};

export default FunnelStrategySection;
