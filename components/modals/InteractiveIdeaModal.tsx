import React from 'react';
import type { InteractiveIdeasResponse } from '../../types';
import Loader from '../Loader';

const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You can add a toast notification here if you have one
};

const InteractiveIdeaModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onGenerate: () => void;
    isLoading: boolean;
    ideas: InteractiveIdeasResponse | null;
}> = ({ isOpen, onClose, onGenerate, isLoading, ideas }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold">💡 Pabrik Ide Interaktif AI</h3>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>
                    <p className="text-slate-600 mt-1">Dapatkan ide instan untuk Polling, Kuis, dan Q&A di Stories.</p>
                </div>

                <div className="p-6 flex-grow overflow-y-auto bg-slate-50">
                    {isLoading && <Loader message="AI sedang meracik ide kreatif..." />}

                    {!isLoading && !ideas && (
                        <div className="text-center py-10">
                            <p className="text-slate-600 mb-4">Klik tombol di bawah untuk memulai.</p>
                            <button
                                onClick={onGenerate}
                                className="bg-rose-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-rose-600 transition"
                            >
                                Generate Ide Sekarang
                            </button>
                        </div>
                    )}

                    {ideas && (
                        <div className="space-y-6">
                            {/* Polls */}
                            <div>
                                <h4 className="font-bold text-lg text-slate-800 mb-2">📊 Ide Polling</h4>
                                <div className="space-y-3">
                                    {ideas.polls.map((poll, index) => (
                                        <div key={index} className="p-3 bg-white rounded-md border shadow-sm">
                                            <p className="font-semibold text-sm">{poll.question}</p>
                                            <div className="flex gap-2 mt-2 text-xs">
                                                <span className="bg-slate-200 px-2 py-1 rounded-full">{poll.option_a}</span>
                                                <span className="bg-slate-200 px-2 py-1 rounded-full">{poll.option_b}</span>
                                            </div>
                                             <button onClick={() => copyToClipboard(`Pertanyaan: ${poll.question}\nOpsi A: ${poll.option_a}\nOpsi B: ${poll.option_b}`)} className="text-xs font-semibold text-indigo-600 hover:underline mt-2">Salin</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                             {/* Quizzes */}
                             <div>
                                <h4 className="font-bold text-lg text-slate-800 mb-2">❓ Ide Kuis</h4>
                                <div className="space-y-3">
                                    {ideas.quizzes.map((quiz, index) => (
                                        <div key={index} className="p-3 bg-white rounded-md border shadow-sm">
                                            <p className="font-semibold text-sm">{quiz.question}</p>
                                            <p className="text-xs text-slate-500 mt-1">Opsi: {quiz.options.join(', ')}</p>
                                            <p className="text-xs text-green-700 bg-green-100 p-2 rounded-md mt-2"><strong>Feedback Jawaban Benar:</strong> {quiz.correct_answer_feedback}</p>
                                            <button onClick={() => copyToClipboard(`Pertanyaan: ${quiz.question}\nOpsi: ${quiz.options.join(', ')}\nFeedback: ${quiz.correct_answer_feedback}`)} className="text-xs font-semibold text-indigo-600 hover:underline mt-2">Salin</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {/* Q&A */}
                            <div>
                                <h4 className="font-bold text-lg text-slate-800 mb-2">💬 Ide Stiker Tanya Jawab</h4>
                                <div className="space-y-3">
                                    {ideas.qas.map((qa, index) => (
                                        <div key={index} className="p-3 bg-white rounded-md border shadow-sm flex justify-between items-center">
                                            <p className="font-semibold text-sm italic">"{qa.prompt_text}"</p>
                                            <button onClick={() => copyToClipboard(qa.prompt_text)} className="text-xs font-semibold text-indigo-600 hover:underline flex-shrink-0 ml-4">Salin</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                 {ideas && (
                     <div className="p-4 border-t bg-white text-right">
                        <button onClick={onGenerate} disabled={isLoading} className="bg-rose-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-rose-600 transition text-sm">
                            {isLoading ? 'Meregenerasi...' : 'Generate Ide Lagi'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InteractiveIdeaModal;