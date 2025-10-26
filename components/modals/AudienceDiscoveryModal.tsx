import React, { useState } from 'react';

const AudienceDiscoveryModal: React.FC<{
    onClose: () => void;
    onDiscover: (instruction: string) => void;
    isLoading: boolean;
}> = ({ onClose, onDiscover, isLoading }) => {
    const [instruction, setInstruction] = useState('');

    const handleSubmit = () => {
        onDiscover(instruction);
        onClose(); // Close the modal immediately after starting the process
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-xl" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold">🌍 Temukan Audiens Baru</h3>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>
                    <p className="text-slate-600 mt-1">Gunakan AI & Google Search untuk menemukan segmen pasar yang belum tersentuh.</p>
                    <div className="mt-6">
                        <label htmlFor="audienceInstruction" className="block text-sm font-medium text-slate-700 mb-1">Instruksi Tambahan (Opsional):</label>
                        <textarea
                            id="audienceInstruction"
                            value={instruction}
                            onChange={e => setInstruction(e.target.value)}
                            placeholder="Contoh: Cari audiens di kota-kota tingkat kedua."
                            rows={3}
                            className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition"
                        />
                    </div>
                    <div className="mt-6">
                        <button onClick={handleSubmit} disabled={isLoading} className="w-full bg-brand-secondary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-secondary/90 transition disabled:bg-slate-400">
                            {isLoading ? 'Mencari...' : 'Temukan Audiens'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AudienceDiscoveryModal;
