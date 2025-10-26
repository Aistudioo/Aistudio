import React, { useState } from 'react';
import type { OptimizedBudgetPlan, OptimizationGoal } from '../../types';
import Loader from '../Loader';

// Simple SVG Pie Chart Component
const PieChart = ({ data }: { data: { name: string, value: number, color: string }[] }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    if (total === 0) return null;
    let cumulativePercent = 0;

    const segments = data.map(item => {
        const percent = (item.value / total) * 100;
        const startAngle = (cumulativePercent / 100) * 360;
        cumulativePercent += percent;
        const endAngle = (cumulativePercent / 100) * 360;

        const x1 = 50 + 45 * Math.cos(startAngle * Math.PI / 180);
        const y1 = 50 + 45 * Math.sin(startAngle * Math.PI / 180);
        const x2 = 50 + 45 * Math.cos(endAngle * Math.PI / 180);
        const y2 = 50 + 45 * Math.sin(endAngle * Math.PI / 180);
        const largeArcFlag = percent > 50 ? 1 : 0;

        return {
            path: `M 50,50 L ${x1},${y1} A 45,45 0 ${largeArcFlag},1 ${x2},${y2} Z`,
            color: item.color
        };
    });

    return (
         <svg viewBox="0 0 100 100" className="w-full h-auto">
            {segments.map((segment, i) => <path key={i} d={segment.path} fill={segment.color} />)}
        </svg>
    );
};

// Simple SVG Line Chart for Performance Curve
const PerformanceCurveChart = ({ data, drPoint }: { data: { spend: number, result: number }[], drPoint: { spend: number, result: number } }) => {
    const width = 500;
    const height = 300;
    const padding = 50;

    const maxX = Math.max(...data.map(p => p.spend));
    const maxY = Math.max(...data.map(p => p.result));
    if (maxX === 0 || maxY === 0) return null;

    const getX = (spend: number) => padding + (spend / maxX) * (width - 2 * padding);
    const getY = (result: number) => (height - padding) - (result / maxY) * (height - 2 * padding);

    const pathData = data.map(p => `${getX(p.spend)},${getY(p.result)}`).join(' ');

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto bg-slate-50 rounded">
            {/* Axes */}
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#9ca3af" />
            <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#9ca3af" />
            <text x={width / 2} y={height - 10} textAnchor="middle" fill="#6b7280" fontSize="12">Pengeluaran (Spend)</text>
            <text x="15" y={height / 2} transform={`rotate(-90 15,${height / 2})`} textAnchor="middle" fill="#6b7280" fontSize="12">Hasil (Result)</text>

            {/* Line */}
            <polyline points={pathData} fill="none" stroke="#4f46e5" strokeWidth="3" />

            {/* DR Point */}
            <circle cx={getX(drPoint.spend)} cy={getY(drPoint.result)} r="6" fill="#e11d48" />
            <text x={getX(drPoint.spend) + 10} y={getY(drPoint.result)} fill="#be123c" fontSize="12" fontWeight="bold">Titik Jenuh</text>
        </svg>
    );
};


const PerformanceOptimizerModal: React.FC<{
    onClose: () => void;
    onGenerate: (goal: OptimizationGoal, goalValue: string, aov: number) => void;
    isLoading: boolean;
    plan: OptimizedBudgetPlan | null;
    initialBudget: number | null;
}> = ({ onClose, onGenerate, isLoading, plan, initialBudget }) => {
    const [goal, setGoal] = useState<OptimizationGoal>('MAX_GMV');
    const [goalValue, setGoalValue] = useState('4.5x');
    const [aov, setAov] = useState('150000');

    const handleSubmit = () => {
        if (!aov || (goal === 'TARGET_ROAS' && !goalValue)) {
            alert("Harap isi semua field yang relevan.");
            return;
        }
        onGenerate(goal, goalValue, Number(aov));
    };

    const goals: { id: OptimizationGoal; label: string; requiresValue?: boolean, requiresAOV?: boolean }[] = [
        { id: 'MAX_GMV', label: 'Maksimalkan Total Penjualan (GMV)', requiresAOV: true },
        { id: 'TARGET_ROAS', label: 'Capai Target ROAS Tertentu', requiresValue: true, requiresAOV: true },
        { id: 'MAX_LEADS', label: 'Dapatkan Jumlah Prospek/Leads Maksimal' },
        { id: 'MAX_REACH', label: 'Maksimalkan Jangkauan (Reach)' }
    ];

    const renderInputForm = () => (
        <div className="mt-6 space-y-4">
            <div className="p-4 bg-indigo-50 rounded-lg text-center border border-indigo-200">
                <p className="font-semibold text-indigo-800">Anggaran Awal (Referensi):</p>
                <p className="text-2xl font-bold text-indigo-900">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(initialBudget || 0)}</p>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Tujuan Utama (Primary KPI):</label>
                <div className="space-y-2">
                    {goals.map(g => (
                        <button key={g.id} onClick={() => setGoal(g.id)} className={`w-full text-left p-3 border rounded-lg transition ${goal === g.id ? 'bg-indigo-100 border-indigo-400 ring-2 ring-indigo-300' : 'bg-white border-slate-300 hover:bg-slate-50'}`}>
                            {g.label}
                        </button>
                    ))}
                </div>
            </div>
            {goals.find(g => g.id === goal)?.requiresAOV && (
                 <div>
                    <label htmlFor="aovOptimizer" className="block text-sm font-medium text-slate-700">Nilai Pesanan Rata-Rata (AOV)</label>
                    <input type="number" id="aovOptimizer" value={aov} onChange={e => setAov(e.target.value)} className="mt-1 w-full p-2 border border-slate-300 rounded-md shadow-sm" />
                </div>
            )}
            {goals.find(g => g.id === goal)?.requiresValue && (
                 <div>
                    <label htmlFor="goalValue" className="block text-sm font-medium text-slate-700">Target ROAS</label>
                    <input type="text" id="goalValue" value={goalValue} onChange={e => setGoalValue(e.target.value)} placeholder="Contoh: 4.5x" className="mt-1 w-full p-2 border border-slate-300 rounded-md shadow-sm" />
                </div>
            )}
            <button onClick={handleSubmit} className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-primary/90 transition">
                Optimalkan Anggaran
            </button>
        </div>
    );
    
    const renderResults = () => {
        if (!plan) return null;
        const pieData = plan.allocations.map(a => {
            let color = '#9ca3af';
            if (a.funnel_stage === 'Awareness') color = '#38bdf8'; // sky
            if (a.funnel_stage === 'Consideration') color = '#f59e0b'; // amber
            if (a.funnel_stage === 'Conversion') color = '#10b981'; // emerald
            return { name: a.funnel_stage, value: a.allocated_budget, color };
        });

        return (
            <div className="mt-6 space-y-6">
                <div className="p-4 bg-indigo-100 rounded-lg text-center border border-indigo-200">
                    <p className="font-semibold text-indigo-800">Rekomendasi Anggaran Optimal:</p>
                    <p className="text-3xl font-bold text-indigo-900">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(plan.recommended_total_budget)}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div>
                        <h4 className="font-bold text-slate-800 mb-2">Alokasi Anggaran Cerdas</h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-1">
                                <PieChart data={pieData} />
                            </div>
                            <div className="col-span-1 flex flex-col justify-center space-y-2">
                               {pieData.map(d => (
                                    <div key={d.name} className="flex items-center text-sm">
                                        <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: d.color }}></span>
                                        <span className="font-semibold">{d.name}:</span>
                                        <span className="ml-1">{((d.value / plan.recommended_total_budget) * 100).toFixed(0)}%</span>
                                    </div>
                               ))}
                            </div>
                        </div>
                    </div>
                     <div className="p-4 bg-slate-50 rounded-lg border">
                        <h4 className="font-bold text-slate-800 mb-2">Ringkasan Strategis</h4>
                        <p className="text-sm text-slate-600">{plan.summary}</p>
                    </div>
                </div>

                <div>
                    <h4 className="font-bold text-slate-800 mb-2">Kurva Kinerja Prediktif</h4>
                    <PerformanceCurveChart data={plan.performance_curve} drPoint={plan.diminishing_returns_point} />
                    <p className="text-xs text-slate-500 mt-2 text-center">Titik jenuh terdeteksi pada pengeluaran sekitar <strong className="font-semibold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(plan.diminishing_returns_point.spend)}</strong>, menghasilkan estimasi <strong className="font-semibold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(plan.diminishing_returns_point.result)}</strong>.</p>
                </div>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                     <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold">🎯 Optimalkan Anggaran untuk Tujuan</h3>
                            <p className="text-slate-600 mt-1">Biarkan AI merancang rencana anggaran optimal berdasarkan tujuan bisnis Anda.</p>
                        </div>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>
                    {isLoading ? <Loader message="AI sedang menghitung rencana optimal..." /> : (plan ? renderResults() : renderInputForm())}
                </div>
            </div>
        </div>
    );
};

export default PerformanceOptimizerModal;
