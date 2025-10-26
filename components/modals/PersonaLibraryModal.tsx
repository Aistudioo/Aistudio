import React, { useState } from 'react';

interface SavedPersona {
    id: string;
    name: string;
    description: string;
}

const PersonaLibraryModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    personas: SavedPersona[];
    currentPersonaText: string;
    onSave: (name: string) => void;
    onLoad: (persona: SavedPersona) => void;
    onDelete: (id: string) => void;
}> = ({ isOpen, onClose, personas, currentPersonaText, onSave, onLoad, onDelete }) => {
    const [newName, setNewName] = useState('');

    if (!isOpen) return null;

    const handleSave = () => {
        if (!newName.trim()) {
            alert('Harap masukkan nama untuk persona.');
            return;
        }
        onSave(newName.trim());
        setNewName('');
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold">📚 Perpustakaan Persona</h3>
                        <button type="button" onClick={onClose} className="text-2xl text-slate-400 hover:text-slate-600">&times;</button>
                    </div>
                    <p className="text-slate-600 mt-1">Simpan, muat, dan kelola persona audiens Anda untuk digunakan kembali.</p>
                </div>

                <div className="p-6 space-y-4 bg-slate-50">
                    <h4 className="font-semibold">Simpan Persona Saat Ini</h4>
                    <p className="text-sm text-slate-600 p-2 border bg-white rounded-md italic">"{currentPersonaText.substring(0, 100)}..."</p>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newName}
                            onChange={e => setNewName(e.target.value)}
                            placeholder="Beri nama persona (e.g., 'Gen Z Urban')..."
                            className="flex-grow p-2 border border-slate-300 rounded-md shadow-sm"
                        />
                        <button onClick={handleSave} className="bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg hover:bg-brand-secondary/90 transition">
                            Simpan
                        </button>
                    </div>
                </div>

                <div className="p-6 flex-grow overflow-y-auto">
                    <h4 className="font-semibold mb-3">Persona Tersimpan</h4>
                    {personas.length === 0 ? (
                        <p className="text-slate-500 text-center py-4">Belum ada persona yang disimpan.</p>
                    ) : (
                        <ul className="space-y-3">
                            {personas.map(p => (
                                <li key={p.id} className="p-3 bg-white rounded-md border flex justify-between items-center gap-2">
                                    <div>
                                        <p className="font-semibold text-slate-800">{p.name}</p>
                                        <p className="text-xs text-slate-500 mt-1 italic">"{p.description.substring(0, 80)}..."</p>
                                    </div>
                                    <div className="flex-shrink-0 flex gap-2">
                                        <button onClick={() => onLoad(p)} className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-3 py-1 rounded-md hover:bg-indigo-200 transition">Gunakan</button>
                                        <button onClick={() => onDelete(p.id)} className="text-xs bg-red-100 text-red-700 font-semibold px-3 py-1 rounded-md hover:bg-red-200 transition">Hapus</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PersonaLibraryModal;
