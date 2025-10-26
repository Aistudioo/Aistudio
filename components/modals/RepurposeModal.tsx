import React from 'react';
import type { CalendarDay } from '../../types';
import Loader from '../Loader';

const RepurposeModal: React.FC<{
    day: CalendarDay | null;
    onClose: () => void;
    onRepurpose: (target: string) => void;
    isLoading: boolean;
    result: string | null;
}> = ({ day, onClose, onRepurpose, isLoading, result }) => {
    if (!day) return null;

    const targets = [
        'Skrip TikTok 15 detik',
        'Thread untuk Twitter/X',
        'Ide artikel blog singkat'
    ];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold">Repurpose Konten</h3>
                            <p className="text-slate-600 mt-1">Ubah ide dari "<strong>{day.title}</strong>" menjadi format baru.</p>
                        </div>
                        <button onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>

                    {!result && (
                        <div className="mt-4 space-y-3">
                            <p className="font-semibold">Pilih format tujuan:</p>
                            {targets.map(target => (
                                <button
                                    key={target}
                                    onClick={() => onRepurpose(target)}
                                    disabled={isLoading}
                                    className="w-full text-left p-3 bg-slate-100 hover:bg-slate-200 rounded-md transition disabled:opacity-50"
                                >
                                    {target}
                                </button>
                            ))}
                        </div>
                    )}

                    {isLoading && <div className="mt-6"><Loader message="AI sedang berkreasi..." /></div>}

                    {result && (
                         <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                            <h4 className="font-bold mb-2">Hasil Repurpose:</h4>
                            <pre className="text-sm whitespace-pre-wrap font-sans bg-slate-100 p-3 rounded-md">{result}</pre>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RepurposeModal;
