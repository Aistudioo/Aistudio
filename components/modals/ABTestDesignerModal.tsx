import React, { useState } from 'react';
import type { AdPackage, ABTestPlan, ABTestVariable } from '../../types';
import Loader from '../Loader';

const ABTestDesignerModal: React.FC<{
    adPackage: AdPackage | null;
    onClose: () => void;
    onGenerate: (testVariable: ABTestVariable) => void;
    isLoading: boolean;
    testPlan: ABTestPlan | null;
}> = ({ adPackage, onClose, onGenerate, isLoading, testPlan }) => {
    const [variable, setVariable] = useState<ABTestVariable>('Headline');

    if (!adPackage) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold">🧪 Rancang A/B Test</h3>
                            <p className="text-slate-600 mt-1">Untuk iklan: "<strong>{adPackage.originalTitle}</strong>"</p>
                        </div>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>

                    {!testPlan && !isLoading && (
                        <div className="mt-6">
                            <label className="block text-sm font-medium text-slate-700 mb-2">Pilih variabel utama untuk diuji:</label>
                            <div className="flex gap-4">
                                {(['Headline', 'Audiens', 'Visual'] as ABTestVariable[]).map(v => (
                                    <button
                                        key={v}
                                        onClick={() => setVariable(v)}
                                        className={`font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex-1 ${variable === v ? 'bg-brand-secondary text-white shadow' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
                                    >
                                        {v}
                                    </button>
                                ))}
                            </div>
                            <button onClick={() => onGenerate(variable)} disabled={isLoading} className="mt-6 w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-primary/90 transition disabled:bg-slate-400">
                                {isLoading ? 'Merancang...' : `Rancang Test untuk ${variable}`}
                            </button>
                        </div>
                    )}
                    
                    {isLoading && <div className="mt-6"><Loader message="AI sedang merancang A/B Test..." /></div>}

                    {testPlan && (
                        <div className="mt-6 space-y-4">
                            <div className="p-4 bg-indigo-50 rounded-lg text-center border border-indigo-200">
                                <p className="font-bold text-indigo-800">Rencana Test untuk Variabel: {testPlan.test_variable}</p>
                                <p className="text-sm text-indigo-700">Tujuan Utama: {testPlan.primary_goal} | Saran Durasi: {testPlan.test_duration_suggestion}</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {testPlan.test_groups.map(group => (
                                    <div key={group.group_name} className="p-4 bg-slate-50 rounded-lg border">
                                        <h4 className="font-bold text-slate-800">{group.group_name}</h4>
                                        <p className="text-xs italic text-slate-500 mb-2">"{group.hypothesis}"</p>
                                        <div className="space-y-3 mt-3 text-sm">
                                            <div>
                                                <strong className="font-semibold block text-slate-600">Targeting:</strong>
                                                <p className="p-2 bg-white rounded-md text-xs mt-1">{group.targeting_description}</p>
                                            </div>
                                            <div>
                                                <strong className="font-semibold block text-slate-600">Ad Copy:</strong>
                                                <div className="p-2 bg-white rounded-md text-xs mt-1">
                                                    <p><strong>Headline:</strong> {group.ad_copy.headline}</p>
                                                    <p><strong>Body:</strong> {group.ad_copy.body_text}</p>
                                                </div>
                                            </div>
                                             <div>
                                                <strong className="font-semibold block text-slate-600">Visual Brief:</strong>
                                                <p className="p-2 bg-white rounded-md text-xs mt-1">{group.visual_brief}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ABTestDesignerModal;
