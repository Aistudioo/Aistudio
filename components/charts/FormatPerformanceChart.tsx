import React from 'react';

const FormatPerformanceChart: React.FC<{ data: { format: string, total: number }[] }> = ({ data }) => {
    const width = 500;
    const height = 200;
    const padding = 40;
    const barPadding = 10;
    const barWidth = data.length > 0 ? (width - 2 * padding) / data.length - barPadding : 0;
    
    if (data.length === 0) {
      return (
        <div className="p-4 bg-white rounded-lg shadow-sm border">
          <h4 className="font-bold text-slate-800 mb-2">Performa Berdasarkan Format</h4>
           <div className="w-full h-[200px] bg-slate-50 rounded flex items-center justify-center text-sm text-slate-500">
              Tidak ada data performa format untuk ditampilkan.
          </div>
        </div>
      );
    }

    const maxY = Math.max(...data.map(d => d.total), 1);

    return (
        <div className="p-4 bg-white rounded-lg shadow-sm border">
            <h4 className="font-bold text-slate-800 mb-2">Performa Berdasarkan Format</h4>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto bg-slate-50 rounded">
                <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#9ca3af" />
                <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#9ca3af" />
                 {data.map((d, i) => {
                    const barHeight = (d.total / maxY) * (height - 2 * padding);
                    const x = padding + i * (barWidth + barPadding);
                    const y = height - padding - barHeight;
                    return (
                        <g key={d.format}>
                            <rect x={x} y={y} width={barWidth} height={barHeight} fill="#10b981" />
                            <text x={x + barWidth / 2} y={height - padding + 15} textAnchor="middle" fontSize="10">{d.format}</text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
};

export default FormatPerformanceChart;
