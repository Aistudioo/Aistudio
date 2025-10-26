import React from 'react';

const DailyEngagementChart: React.FC<{ data: { day: number, total: number }[] }> = ({ data }) => {
    const width = 500;
    const height = 200;
    const padding = 40;

    if (data.length === 0) {
      return (
        <div className="p-4 bg-white rounded-lg shadow-sm border">
          <h4 className="font-bold text-slate-800 mb-2">Grafik Engagement Harian</h4>
          <div className="w-full h-[200px] bg-slate-50 rounded flex items-center justify-center text-sm text-slate-500">
              Tidak ada data engagement untuk ditampilkan.
          </div>
        </div>
      );
    }

    const maxX = Math.max(...data.map(p => p.day), 1);
    const maxY = Math.max(...data.map(p => p.total), 1);

    const getX = (day: number) => padding + (day / maxX) * (width - 2 * padding);
    const getY = (total: number) => (height - padding) - (total / maxY) * (height - 2 * padding);

    const pathData = data.sort((a,b) => a.day - b.day).map(p => `${getX(p.day)},${getY(p.total)}`).join(' ');

    return (
        <div className="p-4 bg-white rounded-lg shadow-sm border">
            <h4 className="font-bold text-slate-800 mb-2">Grafik Engagement Harian</h4>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto bg-slate-50 rounded">
                {/* Axes */}
                <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#9ca3af" />
                <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#9ca3af" />
                <text x={width / 2} y={height - 10} textAnchor="middle" fill="#6b7280" fontSize="12">Hari ke-</text>
                <text x="15" y={height / 2} transform={`rotate(-90 15,${height / 2})`} textAnchor="middle" fill="#6b7280" fontSize="12">Total Engagement</text>

                {/* Line */}
                {data.length > 1 && <polyline points={pathData} fill="none" stroke="#4f46e5" strokeWidth="2" />}
                 {data.map(p => (
                    <circle key={p.day} cx={getX(p.day)} cy={getY(p.total)} r="3" fill="#4f46e5" />
                ))}
            </svg>
        </div>
    );
};

export default DailyEngagementChart;
