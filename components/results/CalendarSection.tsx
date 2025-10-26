import React, { useMemo } from 'react';
import type { CalendarDay, Task } from '../../types';

const getFormatIcon = (format: string) => {
  const f = format.toLowerCase();
  if (f.includes('reel')) return '🎥';
  if (f.includes('carousel')) return '🖼️';
  if (f.includes('story')) return '📖';
  if (f.includes('live')) return '🔴';
  return '📄';
};

const CalendarSection: React.FC<{ 
    calendar: CalendarDay[], 
    onRepurposeClick: (day: CalendarDay) => void,
    onGenerateWeek: (week: number) => void,
    isGeneratingWeek: number | null,
    generatedWeeks: number[],
    setActiveWeek: (week: number) => void,
    highlightedElement: string | null;
    onRegenerateClick: (weekNumber: number) => void;
    onRegenerateDayClick: (day: CalendarDay) => void;
    onAssignTaskClick: (day: CalendarDay) => void;
    tasks: Task[];
    onOpenVideoScriptModalClick: (day: CalendarDay) => void;
}> = ({ calendar, onRepurposeClick, onGenerateWeek, isGeneratingWeek, generatedWeeks, setActiveWeek, highlightedElement, onRegenerateClick, onRegenerateDayClick, onAssignTaskClick, tasks, onOpenVideoScriptModalClick }) => {

    const weeks = useMemo(() => {
        return calendar.reduce((acc, day) => {
            const week = Math.ceil(day.day / 7);
            if (!acc[week]) {
                acc[week] = [];
            }
            acc[week].push(day);
            return acc;
        }, {} as Record<number, CalendarDay[]>);
    }, [calendar]);

    const taskMap = useMemo(() => {
        return tasks.reduce((acc, task) => {
            acc[task.day] = task;
            return acc;
        }, {} as Record<number, Task>);
    }, [tasks]);

    const underperformingFormat = 'Single';
    const videoFormats = ['reel', 'live', 'tiktok', 'video'];

    return (
        <div className="space-y-8">
            {Object.keys(weeks).map((weekNumber) => {
                const weekNum = Number(weekNumber);
                const days = weeks[weekNum];
                const isGenerated = generatedWeeks.includes(weekNum);

                return (
                    <div key={weekNum} className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 overflow-x-auto">
                        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                            <h3 className="text-xl font-bold text-slate-800">Minggu ke-{weekNum}</h3>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => onRegenerateClick(weekNum)}
                                    className="bg-purple-100 text-purple-800 font-bold py-2 px-4 rounded-lg text-sm hover:bg-purple-200 transition"
                                >
                                    ✨ Generate Ulang Minggu
                                </button>
                                {isGenerated ? (
                                    <button onClick={() => setActiveWeek(weekNum)} className="bg-green-100 text-green-800 font-bold py-2 px-4 rounded-lg text-sm hover:bg-green-200 transition">
                                        Lihat Materi
                                    </button>
                                ) : (
                                    <button 
                                        onClick={() => onGenerateWeek(weekNum)}
                                        disabled={isGeneratingWeek === weekNum}
                                        className="bg-brand-primary text-white font-bold py-2 px-4 rounded-lg text-sm hover:bg-brand-primary/90 transition disabled:bg-slate-400"
                                    >
                                        {isGeneratingWeek === weekNum ? 'Membuat...' : 'Buat Materi untuk Minggu Ini'}
                                    </button>
                                )}
                            </div>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-100">
                                    <th className="p-3 font-semibold text-sm text-slate-600 border-b border-slate-200">Hari</th>
                                    <th className="p-3 font-semibold text-sm text-slate-600 border-b border-slate-200">Judul Ide Konten</th>
                                    <th className="p-3 font-semibold text-sm text-slate-600 border-b border-slate-200">Format</th>
                                    <th className="p-3 font-semibold text-sm text-slate-600 border-b border-slate-200">Tugas</th>
                                    <th className="p-3 font-semibold text-sm text-slate-600 border-b border-slate-200">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {days.map(day => {
                                    const isSuccess = highlightedElement === `day-${day.day}-success`;
                                    const isWarning = highlightedElement === 'format-pivot-warning' && day.format.toLowerCase().includes(underperformingFormat.toLowerCase());
                                    const isEvent = !!day.event_name;
                                    const rowClass = isEvent ? 'bg-indigo-50' : isSuccess ? 'bg-yellow-100' : isWarning ? 'bg-red-100' : '';
                                    const task = taskMap[day.day];
                                    const isVideo = videoFormats.some(vf => day.format.toLowerCase().includes(vf));

                                    return (
                                        <tr key={day.day} className={`hover:bg-slate-50 transition-colors duration-500 ${rowClass}`}>
                                            <td className="p-3 border-b border-slate-200 font-medium">{day.day}</td>
                                            <td className="p-3 border-b border-slate-200">
                                                {day.event_name && (
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-base">{day.event_icon || '🎉'}</span>
                                                        <span className="text-xs font-bold text-indigo-700 bg-indigo-200 px-2 py-0.5 rounded-full">{day.event_name}</span>
                                                    </div>
                                                )}
                                                {day.title}
                                            </td>
                                            <td className="p-3 border-b border-slate-200 whitespace-nowrap">{getFormatIcon(day.format)} {day.format}</td>
                                            <td className="p-3 border-b border-slate-200">
                                                {task?.assignee ? (
                                                    <span className="text-xs font-semibold bg-slate-200 text-slate-800 px-2 py-1 rounded-full">{task.assignee}</span>
                                                ) : (
                                                     <span className="text-xs text-slate-400">Belum ada</span>
                                                )}
                                            </td>
                                            <td className="p-3 border-b border-slate-200 whitespace-nowrap space-x-2">
                                                 <button onClick={() => onAssignTaskClick(day)} className="text-xs bg-cyan-100 text-cyan-700 font-semibold px-2 py-1 rounded-md hover:bg-cyan-200 transition">
                                                    {task ? 'Edit Tugas' : 'Tugaskan'}
                                                </button>
                                                <button onClick={() => onRegenerateDayClick(day)} className="text-xs bg-purple-100 text-purple-700 font-semibold px-2 py-1 rounded-md hover:bg-purple-200 transition">
                                                    Regen
                                                </button>
                                                {isVideo && (
                                                    <button onClick={() => onOpenVideoScriptModalClick(day)} className="text-xs bg-rose-100 text-rose-700 font-semibold px-2 py-1 rounded-md hover:bg-rose-200 transition">
                                                        🎬 Buat Skrip
                                                    </button>
                                                )}
                                                <button onClick={() => onRepurposeClick(day)} className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-2 py-1 rounded-md hover:bg-indigo-200 transition">
                                                    Repurpose
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                );
            })}
        </div>
    );
};

export default CalendarSection;