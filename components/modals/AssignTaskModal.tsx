import React, { useState, useEffect } from 'react';
import type { CalendarDay, Task } from '../../types';

const AssignTaskModal: React.FC<{
    day: CalendarDay;
    teamMembers: string[];
    tasks: Task[];
    onClose: () => void;
    onAssign: (details: { day: number; title: string; assignee?: string; notes?: string }) => void;
}> = ({ day, teamMembers, tasks, onClose, onAssign }) => {
    const existingTask = tasks.find(t => t.day === day.day);

    const [assignee, setAssignee] = useState(existingTask?.assignee || '');
    const [notes, setNotes] = useState(existingTask?.notes || '');

    useEffect(() => {
        setAssignee(existingTask?.assignee || '');
        setNotes(existingTask?.notes || '');
    }, [existingTask]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAssign({ day: day.day, title: day.title, assignee, notes });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-xl" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold">👥 Tugaskan Konten</h3>
                            <p className="text-slate-600 mt-1">Hari ke-{day.day}: "<strong>{day.title}</strong>"</p>
                        </div>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>

                    <div className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="assignee" className="block text-sm font-medium text-slate-700">Tugaskan kepada:</label>
                            <select
                                id="assignee"
                                value={assignee}
                                onChange={e => setAssignee(e.target.value)}
                                className="mt-1 block w-full pl-3 pr-10 py-2 border-slate-300 focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm rounded-md"
                            >
                                <option value="">Pilih anggota tim...</option>
                                {teamMembers.map(member => (
                                    <option key={member} value={member}>{member}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="notes" className="block text-sm font-medium text-slate-700">Catatan/Brief Tambahan:</label>
                             <textarea
                                id="notes"
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                                placeholder="Contoh: Fokus pada CTA untuk pendaftaran webinar."
                                rows={4}
                                className="mt-1 w-full p-3 border border-slate-300 rounded-md shadow-sm"
                            />
                        </div>
                    </div>
                    
                    <div className="mt-8">
                        <button type="submit" className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-primary/90 transition">
                            {existingTask ? 'Perbarui Tugas' : 'Simpan Tugas'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AssignTaskModal;