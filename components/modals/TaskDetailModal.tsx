import React, { useState } from 'react';
import type { Task, TaskStatus } from '../../types';

const TaskDetailModal: React.FC<{
    task: Task;
    teamMembers: string[];
    onClose: () => void;
    onAddComment: (taskId: string, commentText: string) => void;
    onUpdateTask: (taskId: string, updates: Partial<Pick<Task, 'status' | 'assignee'>>) => void;
}> = ({ task, teamMembers, onClose, onAddComment, onUpdateTask }) => {
    const [newComment, setNewComment] = useState('');

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim()) {
            onAddComment(task.id, newComment.trim());
            setNewComment('');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-xl font-bold text-slate-800">Detail Tugas</h3>
                            <p className="text-slate-600 mt-1">Hari ke-{task.day}: "<strong>{task.title}</strong>"</p>
                        </div>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>
                    <div className="mt-4 flex gap-4">
                        <div>
                            <label className="text-xs font-medium">Status</label>
                            <select
                                value={task.status}
                                onChange={(e) => onUpdateTask(task.id, { status: e.target.value as TaskStatus })}
                                className="w-full mt-1 p-1 text-sm border-slate-300 rounded"
                            >
                                <option value="To Do">To Do</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Done">Done</option>
                            </select>
                        </div>
                         <div>
                            <label className="text-xs font-medium">Ditugaskan kepada</label>
                             <select
                                value={task.assignee}
                                onChange={(e) => onUpdateTask(task.id, { assignee: e.target.value })}
                                className="w-full mt-1 p-1 text-sm border-slate-300 rounded"
                            >
                                <option value="">Pilih anggota</option>
                                {teamMembers.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                        </div>
                    </div>
                     {task.notes && (
                        <div className="mt-4">
                            <h4 className="font-semibold text-sm">Catatan:</h4>
                            <p className="text-sm p-3 bg-slate-50 rounded-md mt-1">{task.notes}</p>
                        </div>
                    )}
                </div>

                <div className="p-6 flex-grow overflow-y-auto bg-slate-50 space-y-4">
                    <h4 className="font-semibold">Diskusi Tim</h4>
                    {task.comments.length === 0 ? (
                        <p className="text-sm text-slate-500 text-center py-4">Belum ada komentar.</p>
                    ) : (
                        task.comments.map(comment => (
                            <div key={comment.id} className="p-3 bg-white rounded-md border">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="font-bold text-slate-700">{comment.author}</span>
                                    <span className="text-slate-500">{new Date(comment.timestamp).toLocaleString('id-ID')}</span>
                                </div>
                                <p className="text-sm mt-2">{comment.text}</p>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-6 border-t bg-white">
                    <form onSubmit={handleCommentSubmit} className="flex gap-2">
                         <input
                            type="text"
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                            placeholder="Tulis komentar..."
                            className="flex-grow p-2 border border-slate-300 rounded-md shadow-sm"
                        />
                        <button type="submit" className="bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg hover:bg-brand-secondary/90 transition">
                            Kirim
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default TaskDetailModal;