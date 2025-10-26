import React, { useMemo } from 'react';
import type { CampaignPlan, PerformanceData, KpiData } from '../../types';
import Loader from '../Loader';
import DailyEngagementChart from '../charts/DailyEngagementChart';
import FormatPerformanceChart from '../charts/FormatPerformanceChart';

const PerformanceDashboard: React.FC<{
    plan: CampaignPlan;
    performanceData: PerformanceData;
    onKpiChange: (day: number, metric: keyof KpiData, value: number) => void;
    onOpenReportModal: () => void;
}> = ({ plan, performanceData, onKpiChange, onOpenReportModal }) => {
    
    const dailyEngagementData = Object.entries(performanceData)
        .map(([day, kpis]: [string, KpiData]) => ({
            day: parseInt(day, 10),
            total: (kpis.likes || 0) + (kpis.comments || 0) + (kpis.shares || 0)
        }))
        .filter(d => d.total > 0);

    const formatPerformanceData = useMemo(() => {
        const formatMap: Record<string, { total: number, count: number }> = {};
        plan.calendar_30d.forEach(day => {
            const kpis = performanceData[day.day];
            if (kpis) {
                const engagement = (kpis.likes || 0) + (kpis.comments || 0) + (kpis.shares || 0);
                if (engagement > 0) {
                    const format = day.format || 'Unknown';
                    if (!formatMap[format]) {
                        formatMap[format] = { total: 0, count: 0 };
                    }
                    formatMap[format].total += engagement;
                    formatMap[format].count += 1;
                }
            }
        });
        return Object.entries(formatMap).map(([format, data]) => ({ format, total: data.total }));
    }, [plan.calendar_30d, performanceData]);


    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-2xl font-bold text-slate-800">Dasbor Kinerja Kampanye</h3>
                <p className="text-sm text-slate-500 mt-1">Lacak metrik harian dan dapatkan wawasan AI untuk mengoptimalkan strategi Anda.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <DailyEngagementChart data={dailyEngagementData} />
                 <FormatPerformanceChart data={formatPerformanceData} />
            </div>
            
            <div className="p-6 bg-white rounded-lg shadow-sm border border-slate-200">
                <div className="flex justify-between items-center flex-wrap gap-2">
                    <h4 className="text-xl font-bold text-slate-800">Laporan Kinerja Bulanan</h4>
                     <button
                        onClick={onOpenReportModal}
                        disabled={dailyEngagementData.length === 0}
                        className="bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg hover:bg-brand-secondary/90 transition disabled:bg-slate-400"
                    >
                        Buka Laporan AI
                    </button>
                </div>
                 {dailyEngagementData.length === 0 ? (
                    <p className="text-center text-sm text-slate-500 py-4 mt-2">Isi beberapa data kinerja di tabel bawah untuk membuka laporan.</p>
                 ) : (
                    <p className="text-center text-sm text-slate-500 py-4 mt-2">Klik "Buka Laporan AI" untuk melihat analisis mendalam tentang data yang telah Anda masukkan.</p>
                 )}
            </div>

            <div>
                <h3 className="text-xl font-bold text-slate-800 mb-4">Tabel Input KPI Harian</h3>
                <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-slate-200">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-100 text-xs text-slate-700 uppercase">
                            <tr>
                                <th className="px-6 py-3">Hari</th>
                                <th className="px-6 py-3">Judul Konten</th>
                                <th className="px-6 py-3">Likes</th>
                                <th className="px-6 py-3">Comments</th>
                                <th className="px-6 py-3">Shares</th>
                                <th className="px-6 py-3">Reach</th>
                                <th className="px-6 py-3">Clicks</th>
                            </tr>
                        </thead>
                        <tbody>
                            {plan.calendar_30d.map(day => (
                                <tr key={day.day} className="border-b hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium">{day.day}</td>
                                    <td className="px-6 py-4">{day.title}</td>
                                    {(['likes', 'comments', 'shares', 'reach', 'clicks'] as const).map(metric => (
                                        <td key={metric} className="px-2 py-2">
                                            <input
                                                type="number"
                                                min="0"
                                                className="w-24 p-2 border border-slate-300 rounded-md shadow-sm"
                                                placeholder="0"
                                                value={performanceData[day.day]?.[metric] || ''}
                                                onChange={(e) => onKpiChange(day.day, metric, parseInt(e.target.value, 10) || 0)}
                                            />
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PerformanceDashboard;