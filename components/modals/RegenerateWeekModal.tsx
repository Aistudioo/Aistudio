import React, { useState } from 'react';

const RegenerateWeekModal: React.FC<{
    weekNumber: number | null;
    onClose: () => void;
    onConfirm: (params: { week: number; instruction: string; }) => void;
    isLoading: boolean;
}> = ({ weekNumber, onClose, onConfirm, isLoading }) => {
    const [instruction, setInstruction] = useState('');

    if (!weekNumber) return null;

    const handleSubmit = () => {
        if (!instruction) {
            alert("Harap berikan instruksi untuk merevisi rencana.");
            return;
        }
        onConfirm({ week: weekNumber, instruction });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold">✨ Generate Ulang Rencana Minggu ke-{weekNumber}</h3>
                            <p className="text-slate-600 mt-1">Berikan arahan baru pada AI untuk merevisi rencana konten minggu ini.</p>
                        </div>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>

                    <div className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="manualInstruction" className="block text-sm font-medium text-slate-700 mb-1">Instruksi Baru Anda:</label>
                            <textarea
                                id="manualInstruction"
                                value={instruction}
                                onChange={e => setInstruction(e.target.value)}
                                placeholder="Contoh: Fokus pada peluncuran produk 'Latte Pandan'. Buat 2 Reels dan 1 Carousel tentang itu."
                                rows={4}
                                className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition"
                            />
                        </div>
                    </div>
                    
                    <div className="mt-8">
                        <button onClick={handleSubmit} disabled={isLoading} className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-primary/90 transition disabled:bg-slate-400">
                            {isLoading ? 'Merevisi Rencana...' : 'Generate Ulang'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegenerateWeekModal;
