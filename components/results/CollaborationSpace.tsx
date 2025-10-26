import React, { useState } from 'react';
import type { Task, TaskStatus } from '../../types';

const statusConfig: Record<TaskStatus, { bg: string, text: string }> = {
    'To Do': { bg: 'bg-slate-200', text: 'text-slate-800' },
    'In Progress': { bg: 'bg-blue-200', text: 'text-blue-800' },
    'Done': { bg: 'bg-green-200', text: 'text-green-800' },
};

const TaskCard: React.FC<{
    task: Task;
    onUpdateStatus: (status: TaskStatus) => void;
    onViewDetails: () => void;
}> = ({ task, onUpdateStatus, onViewDetails }) => (
    <div className="p-3 bg-white rounded-md shadow-sm border border-slate-200 space-y-2">
        <p className="font-semibold text-sm text-slate-800">Hari {task.day}: {task.title}</p>
        <div className="flex justify-between items-center">
             <span className="text-xs font-semibold bg-slate-200 text-slate-800 px-2 py-1 rounded-full">{task.assignee || 'Belum ditugaskan'}</span>
            <button onClick={onViewDetails} className="text-xs font-semibold text-indigo-600 hover:underline">Detail</button>
        </div>
        <select
            value={task.status}
            onChange={(e) => onUpdateStatus(e.target.value as TaskStatus)}
            className="w-full mt-2 p-1 text-xs border-slate-300 rounded"
        >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
        </select>
    </div>
);

const CollaborationSpace: React.FC<{
    teamMembers: string[];
    tasks: Task[];
    onAddMember: (name: string) => void;
    onDeleteMember: (name: string) => void;
    onUpdateTask: (taskId: string, updates: Partial<Pick<Task, 'status' | 'assignee'>>) => void;
    onViewTaskDetails: (task: Task) => void;
}> = ({ teamMembers, tasks, onAddMember, onDeleteMember, onUpdateTask, onViewTaskDetails }) => {
    const [newMember, setNewMember] = useState('');

    const handleAddMember = (e: React.FormEvent) => {
        e.preventDefault();
        onAddMember(newMember);
        setNewMember('');
    };

    const columns: TaskStatus[] = ['To Do', 'In Progress', 'Done'];

    return (
        <div className="space-y-8">
            {/* Team Management */}
            <div className="p-6 bg-white rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800">Manajemen Tim</h3>
                <form onSubmit={handleAddMember} className="flex gap-2 mt-4">
                    <input
                        type="text"
                        value={newMember}
                        onChange={(e) => setNewMember(e.target.value)}
                        placeholder="Nama anggota baru..."
                        className="flex-grow p-2 border border-slate-300 rounded-md shadow-sm"
                    />
                    <button type="submit" className="bg-brand-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-brand-primary/90 transition">
                        Tambah
                    </button>
                </form>
                <div className="flex flex-wrap gap-2 mt-4">
                    {teamMembers.map(member => (
                        <div key={member} className="flex items-center gap-2 bg-slate-100 rounded-full px-3 py-1">
                            <span className="font-medium text-sm">{member}</span>
                            <button onClick={() => onDeleteMember(member)} className="text-red-500 hover:text-red-700 font-bold text-lg">&times;</button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Kanban Board */}
            <div>
                <h3 className="text-2xl font-bold text-slate-800 mb-4">Papan Tugas (Kanban)</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {columns.map(status => (
                        <div key={status} className="bg-slate-100 rounded-lg p-4">
                            <h4 className={`font-bold px-2 py-1 rounded-md inline-block text-sm ${statusConfig[status].bg} ${statusConfig[status].text}`}>
                                {status} ({tasks.filter(t => t.status === status).length})
                            </h4>
                            <div className="space-y-3 mt-4">
                                {tasks.filter(t => t.status === status).sort((a,b) => a.day - b.day).map(task => (
                                    <TaskCard
                                        key={task.id}
                                        task={task}
                                        onUpdateStatus={(newStatus) => onUpdateTask(task.id, { status: newStatus })}
                                        onViewDetails={() => onViewTaskDetails(task)}
                                    />
                                ))}
                                {tasks.filter(t => t.status === status).length === 0 && (
                                    <p className="text-center text-sm text-slate-500 py-4">Tidak ada tugas.</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CollaborationSpace;