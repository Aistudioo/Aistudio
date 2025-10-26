import React, { useState } from 'react';
import type { WeeklyMaterial, Task } from '../../types';

const getFormatIcon = (format: string) => {
  const f = (format || '').toLowerCase();
  if (f.includes('reel')) return '🎥';
  if (f.includes('carousel')) return '🖼️';
  if (f.includes('story')) return '📖';
  if (f.includes('live')) return '🔴';
  return '📄';
};

const WeeklyDayMaterial: React.FC<{
    material: WeeklyMaterial;
    onCreateAdPackageClick: (material: WeeklyMaterial) => void;
    onAssignTaskClick: (day: number) => void;
    task?: Task;
    onOpenAIAssistant: (material: WeeklyMaterial, captionKey: 'A' | 'B' | 'C') => void;
}> = ({ material, onCreateAdPackageClick, onAssignTaskClick, task, onOpenAIAssistant }) => {
    const [activeCaption, setActiveCaption] = useState<'A' | 'B' | 'C'>('A');

    return (
        <details className="group bg-white rounded-lg shadow-sm open:ring-2 open:ring-brand-primary transition-all border border-slate-200">
            <summary className="p-4 font-bold cursor-pointer list-none flex justify-between items-center flex-wrap gap-2">
                <span className="flex items-center gap-3">
                  <span className="text-xl">{getFormatIcon(material.visual_brief)}</span>
                  <span>Hari ke-{material.day}: {material.hook}</span>
                </span>
                <div className="flex items-center gap-4">
                  <button onClick={(e) => { e.preventDefault(); onAssignTaskClick(material.day); }} className="text-xs bg-cyan-100 text-cyan-800 font-bold py-1 px-3 rounded-full hover:bg-cyan-200 transition">
                      {task ? `Tugas: ${task.assignee || 'N/A'}` : '👥 Tugaskan'}
                  </button>
                  <button onClick={(e) => { e.preventDefault(); onCreateAdPackageClick(material); }} className="text-xs bg-amber-100 text-amber-800 font-bold py-1 px-3 rounded-full hover:bg-amber-200 transition">
                      🛠️ Buat Paket Iklan
                  </button>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-500 transition-transform transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </div>
            </summary>
            <div className="p-6 border-t border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <div className="flex justify-between items-center mb-2">
                             <h4 className="font-semibold">Captions (A/B Test)</h4>
                             <button
                                onClick={() => onOpenAIAssistant(material, activeCaption)}
                                className="flex items-center gap-1 text-xs bg-purple-100 text-purple-800 font-bold py-1 px-3 rounded-full hover:bg-purple-200 transition"
                             >
                                ✨ Asisten AI
                            </button>
                        </div>

                        <div className="flex space-x-1 mb-2 bg-slate-100 rounded-lg p-1">
                            {(['A', 'B', 'C'] as const).map(tab => (
                                <button key={tab} onClick={() => setActiveCaption(tab)} className={`w-full text-sm font-medium py-1 rounded-md transition ${activeCaption === tab ? 'bg-brand-primary text-white shadow' : 'hover:bg-slate-200'}`}>
                                    Versi {tab}
                                </button>
                            ))}
                        </div>
                        <p className="text-sm p-3 bg-slate-50 rounded-md h-40 overflow-y-auto border">{material.captions[activeCaption]}</p>
                        
                        <h4 className="font-semibold mt-4 mb-2">Call to Action (CTA)</h4>
                        <p className="text-sm p-3 bg-brand-primary/10 text-brand-primary rounded-md">{material.cta}</p>

                        <h4 className="font-semibold mt-4 mb-2">Hashtags</h4>
                        <div className="flex flex-wrap gap-2">
                            {material.hashtags.map(h => <span key={h} className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded-full">{h}</span>)}
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-2">Brief Visual</h4>
                        <p className="text-sm p-3 bg-slate-50 rounded-md whitespace-pre-wrap border h-full">{material.visual_brief}</p>
                    </div>
                </div>
            </div>
        </details>
    );
}

const WeeklyMaterialsSection: React.FC<{
    materials: WeeklyMaterial[];
    weekNumber: number;
    onCreateAdPackageClick: (material: WeeklyMaterial) => void;
    onAssignTaskClick: (day: number) => void;
    tasks: Task[];
    onOpenAIAssistant: (material: WeeklyMaterial, captionKey: 'A' | 'B' | 'C') => void;
}> = ({ materials, weekNumber, onCreateAdPackageClick, onAssignTaskClick, tasks, onOpenAIAssistant }) => {
    
    const taskMap = tasks.reduce((acc, task) => {
        acc[task.day] = task;
        return acc;
    }, {} as Record<number, Task>);

    return (
        <div className="space-y-4">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Materi Lengkap Minggu ke-{weekNumber}</h3>
            {materials.length > 0 ? materials.sort((a, b) => a.day - b.day).map((material) => (
                <WeeklyDayMaterial
                    key={material.day}
                    material={material}
                    onCreateAdPackageClick={onCreateAdPackageClick}
                    onAssignTaskClick={onAssignTaskClick}
                    task={taskMap[material.day]}
                    onOpenAIAssistant={onOpenAIAssistant}
                />
            )) : (
                <div className="bg-white p-6 rounded-lg shadow-sm text-center border border-slate-200">
                    <p className="text-slate-600">Materi untuk minggu ini belum dibuat.</p>
                    <p className="text-sm text-slate-500 mt-1">Silakan buka tab "Kalender" dan buat materi untuk minggu yang Anda inginkan.</p>
                </div>
            )}
        </div>
    );
}


export default WeeklyMaterialsSection;