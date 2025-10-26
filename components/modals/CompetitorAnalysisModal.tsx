import React, { useState } from 'react';

const CompetitorAnalysisModal: React.FC<{
    onClose: () => void;
    onAnalyze: (competitors: string) => void;
    isLoading: boolean;
}> = ({ onClose, onAnalyze, isLoading }) => {
    const [competitors, setCompetitors] = useState('');

    const handleSubmit = () => {
        if (!competitors.trim()) {
            alert('Harap masukkan setidaknya satu nama pengguna kompetitor.');
            return;
        }
        onAnalyze(competitors);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-xl" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold">🔬 Analisis Kompetitor AI</h3>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>
                    <p className="text-slate-600 mt-1">Intip strategi kompetitor Anda dan temukan celah untuk dimenangkan.</p>
                    <div className="mt-6">
                        <label htmlFor="competitorUsernames" className="block text-sm font-medium text-slate-700 mb-1">Username Media Sosial Kompetitor:</label>
                        <textarea
                            id="competitorUsernames"
                            value={competitors}
                            onChange={e => setCompetitors(e.target.value)}
                            placeholder="Contoh: @tokopedia, @shopee_id, @bukalapak"
                            rows={3}
                            className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition"
                        />
                         <p className="text-xs text-slate-500 mt-1">Pisahkan dengan koma.</p>
                    </div>
                    <div className="mt-6">
                        <button onClick={handleSubmit} disabled={isLoading} className="w-full bg-brand-secondary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-secondary/90 transition disabled:bg-slate-400">
                            {isLoading ? 'Menganalisis...' : 'Analisis Kompetitor'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompetitorAnalysisModal;
