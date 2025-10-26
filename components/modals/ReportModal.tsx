import React from 'react';
import type { PerformanceReport } from '../../types';
import Loader from '../Loader';

const ReportModal: React.FC<{
    report: PerformanceReport | null;
    isLoading: boolean;
    onClose: () => void;
    onGenerate: () => void;
}> = ({ report, isLoading, onClose, onGenerate }) => {

    const handleCopyToClipboard = () => {
        if (!report) return;
        const textToCopy = `
Laporan Kinerja Kampanye

RINGKASAN EKSEKUTIF
${report.executiveSummary}

---

KONTEN PERFORMA TERBAIK
${report.topPerformers.map(p => `- Hari ${p.day} (${p.format}) "${p.title}": ${p.analysis}`).join('\n')}

---

KONTEN PERLU PENINGKATAN
${report.underPerformers.map(p => `- Hari ${p.day} (${p.format}) "${p.title}": ${p.analysis}`).join('\n')}

---

WAWASAN FORMAT
${report.formatInsights}

---

REKOMENDASI STRATEGIS
${report.strategicRecommendations.map(r => `- ${r}`).join('\n')}
        `;
        navigator.clipboard.writeText(textToCopy.trim());
        alert('Laporan disalin ke clipboard!');
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800">📄 Laporan Kinerja AI</h3>
                        <p className="text-slate-600 mt-1">Analisis mendalam dan rekomendasi strategis untuk kampanye Anda.</p>
                    </div>
                    <button onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                </div>

                <div className="p-6 flex-grow overflow-y-auto bg-slate-50">
                    {isLoading && <Loader message="AI sedang menyusun laporan..." />}
                    
                    {!isLoading && !report && (
                        <div className="text-center py-10">
                            <p className="text-slate-600 mb-4">Belum ada laporan yang dibuat. Buat satu sekarang berdasarkan data KPI Anda.</p>
                            <button
                                onClick={onGenerate}
                                className="bg-brand-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-brand-secondary/90 transition"
                            >
                                Buat Laporan
                            </button>
                        </div>
                    )}
                    
                    {report && !isLoading && (
                        <div className="space-y-6">
                            {/* Executive Summary */}
                            <div className="p-4 bg-indigo-100 rounded-lg border border-indigo-200">
                                <h4 className="font-bold text-indigo-800">Ringkasan Eksekutif</h4>
                                <p className="text-sm text-indigo-900 mt-1">{report.executiveSummary}</p>
                            </div>

                            {/* Top & Under Performers */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                    <h4 className="font-bold text-green-800">🏆 Konten Performa Terbaik</h4>
                                    <ul className="mt-2 space-y-2 text-sm">
                                        {report.topPerformers.map(item => (
                                            <li key={item.day} className="p-2 bg-white rounded">
                                                <p className="font-semibold">{`Hari ${item.day}: ${item.title}`}</p>
                                                <p className="text-xs text-slate-500 italic">"{item.analysis}"</p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                                    <h4 className="font-bold text-red-800">📉 Konten Perlu Peningkatan</h4>
                                    <ul className="mt-2 space-y-2 text-sm">
                                        {report.underPerformers.map(item => (
                                            <li key={item.day} className="p-2 bg-white rounded">
                                                <p className="font-semibold">{`Hari ${item.day}: ${item.title}`}</p>
                                                <p className="text-xs text-slate-500 italic">"{item.analysis}"</p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                            
                            {/* Insights & Recommendations */}
                            <div className="p-4 bg-white rounded-lg border">
                                <h4 className="font-bold text-slate-800">Wawasan Format Konten</h4>
                                <p className="text-sm text-slate-600 mt-1">{report.formatInsights}</p>
                            </div>
                             <div className="p-4 bg-white rounded-lg border">
                                <h4 className="font-bold text-slate-800">Rekomendasi Strategis</h4>
                                <ul className="mt-2 space-y-2 list-disc list-inside text-sm text-slate-700">
                                    {report.strategicRecommendations.map((rec, index) => (
                                        <li key={index}>{rec}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>

                {report && !isLoading && (
                    <div className="p-4 border-t bg-white flex justify-end gap-2">
                         <button onClick={onGenerate} className="bg-brand-secondary text-white font-semibold py-2 px-4 rounded-lg hover:bg-brand-secondary/90 transition text-sm">
                            Generate Ulang Laporan
                        </button>
                        <button onClick={handleCopyToClipboard} className="bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-slate-700 transition text-sm">
                            Salin Laporan
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReportModal;