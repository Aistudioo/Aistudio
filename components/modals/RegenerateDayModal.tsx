import React, { useState } from 'react';
import type { CalendarDay } from '../../types';

const RegenerateDayModal: React.FC<{
    day: CalendarDay | null;
    onClose: () => void;
    onConfirm: (params: { day: CalendarDay; instruction: string }) => void;
    isLoading: boolean;
}> = ({ day, onClose, onConfirm, isLoading }) => {
    const [instruction, setInstruction] = useState('');

    if (!day) return null;

    const handleSubmit = () => {
        if (!instruction) {
            alert("Harap berikan instruksi revisi.");
            return;
        }
        onConfirm({ day, instruction });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-xl" onClick={e => e.stopPropagation()}>
                <div className="p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold">✨ Generate Ulang Hari ke-{day.day}</h3>
                            <p className="text-slate-600 mt-1">Ide Awal: "<em>{day.title}</em>"</p>
                        </div>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>

                    <div className="mt-6">
                        <label htmlFor="dayInstruction" className="block text-sm font-medium text-slate-700 mb-1">Instruksi Revisi Anda:</label>
                        <textarea
                            id="dayInstruction"
                            value={instruction}
                            onChange={e => setInstruction(e.target.value)}
                            placeholder="Contoh: Ubah ini menjadi polling interaktif tentang rasa baru."
                            rows={3}
                            className="w-full p-3 border border-slate-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary transition"
                        />
                    </div>
                    
                    <div className="mt-6">
                        <button onClick={handleSubmit} disabled={isLoading} className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-primary/90 transition disabled:bg-slate-400">
                            {isLoading ? 'Merevisi Hari Ini...' : 'Generate Ulang Hari Ini'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegenerateDayModal;
