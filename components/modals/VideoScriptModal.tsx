import React from 'react';
import type { CalendarDay, VideoStoryboard } from '../../types';
import Loader from '../Loader';

const VideoScriptModal: React.FC<{
    day: CalendarDay | null;
    onClose: () => void;
    isLoading: boolean;
    result: VideoStoryboard | null;
    onRegenerate: (day: CalendarDay) => void;
}> = ({ day, onClose, isLoading, result, onRegenerate }) => {
    if (!day) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold">🎬 Sutradara AI</h3>
                            <p className="text-slate-600 mt-1">Membuat skrip untuk: "<strong>{day.title}</strong>"</p>
                        </div>
                        <button onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>
                </div>

                <div className="p-6 flex-grow overflow-y-auto bg-slate-50">
                    {isLoading && <Loader message="AI sedang menulis skrip..." />}

                    {result && !isLoading && (
                        <div className="space-y-4">
                            <div className="p-4 bg-indigo-100 rounded-lg text-center border border-indigo-200">
                                <p className="font-bold text-indigo-800">
                                    {result.target_platform} | Durasi: {result.target_duration_seconds} detik
                                </p>
                                <p className="text-sm text-indigo-700">
                                    Saran Audio: {result.suggested_audio}
                                </p>
                            </div>

                            {result.scenes.map(scene => (
                                <div key={scene.scene_number} className="p-4 bg-white rounded-lg border border-slate-200 shadow-sm">
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="font-bold text-slate-800">Adegan {scene.scene_number}</h4>
                                        <span className="text-xs font-semibold bg-slate-200 text-slate-700 px-2 py-1 rounded-full">
                                            {scene.duration_seconds} detik
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <strong className="font-semibold block text-slate-600 mb-1">Deskripsi Visual:</strong>
                                            <p className="p-2 bg-slate-100 rounded-md text-xs">{scene.visual_description}</p>
                                        </div>
                                        <div>
                                            <strong className="font-semibold block text-slate-600 mb-1">Voiceover / Teks:</strong>
                                            <p className="p-2 bg-slate-100 rounded-md text-xs">{scene.voiceover_or_text}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                     {!result && !isLoading && (
                         <div className="text-center text-slate-500 py-10">
                            <p>Hasil skrip akan muncul di sini.</p>
                        </div>
                    )}
                </div>

                {result && !isLoading && (
                    <div className="p-4 border-t bg-white text-right">
                        <button 
                            onClick={() => onRegenerate(day)}
                            className="bg-purple-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-purple-700 transition text-sm"
                        >
                            Generate Ulang Skrip
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VideoScriptModal;