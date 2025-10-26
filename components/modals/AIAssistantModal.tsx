import React from 'react';
import type { WeeklyMaterial } from '../../types';
import Loader from '../Loader';

interface MaterialInfo {
    material: WeeklyMaterial;
    captionKey: 'A' | 'B' | 'C';
}

const AIAssistantModal: React.FC<{
    materialInfo: MaterialInfo | null;
    onClose: () => void;
    onEnhance: (action: string) => void;
    isLoading: boolean;
    result: string | null;
    onApply: () => void;
}> = ({ materialInfo, onClose, onEnhance, isLoading, result, onApply }) => {
    if (!materialInfo) return null;

    const { material, captionKey } = materialInfo;
    const originalText = material.captions[captionKey];

    const actions = [
        'Perbaiki Ejaan & Tata Bahasa',
        'Ubah Tone: Profesional',
        'Ubah Tone: Humoris',
        'Buat Lebih Ringkas',
        'Buat Lebih Panjang',
    ];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold">✨ Asisten Penulisan AI</h3>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>
                    <p className="text-slate-600 mt-1">Sempurnakan Caption (Versi {captionKey}) untuk "<strong>{material.hook}</strong>".</p>
                </div>

                <div className="p-6 flex-grow overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Original Text and Actions */}
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-semibold text-slate-800 mb-2">Teks Asli</h4>
                            <p className="text-sm p-3 bg-slate-50 rounded-md border h-40 overflow-y-auto">{originalText}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-800 mb-2">Pilih Aksi</h4>
                            <div className="space-y-2">
                                {actions.map(action => (
                                    <button
                                        key={action}
                                        onClick={() => onEnhance(action)}
                                        disabled={isLoading}
                                        className="w-full text-left p-2 bg-slate-100 text-sm font-medium text-slate-700 rounded-md hover:bg-slate-200 transition disabled:opacity-50"
                                    >
                                        {action}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Result */}
                    <div className="space-y-4">
                        <h4 className="font-semibold text-slate-800 mb-2">Hasil AI</h4>
                        <div className="p-3 bg-indigo-50 rounded-md border border-indigo-200 h-full flex flex-col">
                            {isLoading ? (
                                <div className="flex-grow flex items-center justify-center">
                                    <Loader message="AI sedang menulis..." />
                                </div>
                            ) : (
                                <p className="text-sm flex-grow whitespace-pre-wrap">{result || 'Hasil akan muncul di sini...'}</p>
                            )}
                            {result && !isLoading && (
                                <button
                                    onClick={onApply}
                                    className="w-full mt-4 bg-brand-secondary text-white font-bold py-2 px-3 rounded-md hover:bg-brand-secondary/90 transition"
                                >
                                    Gunakan Teks Ini
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIAssistantModal;
