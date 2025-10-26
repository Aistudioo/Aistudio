import React from 'react';
import type { VisualAnalysisResult, CampaignFormState } from '../../types';

const VisualAnalysisBrief: React.FC<{
    analysis: VisualAnalysisResult;
    onApply: (field: keyof CampaignFormState, value: string) => void;
    onClose: () => void;
}> = ({ analysis, onApply, onClose }) => {
    
    const renderSuggestion = (
        title: string,
        field: keyof CampaignFormState,
        suggestion: { suggestion: string; reasoning: string }
    ) => (
        <div className="p-4 bg-slate-100 rounded-lg">
            <h4 className="font-bold text-slate-800">{title}</h4>
            <p className="mt-1 text-sm text-slate-600 italic">"{suggestion.reasoning}"</p>
            <p className="my-3 p-3 bg-white rounded-md text-sm font-medium text-slate-700">{suggestion.suggestion}</p>
            <button
                onClick={() => onApply(field, suggestion.suggestion)}
                className="w-full text-sm bg-brand-secondary text-white font-bold py-2 px-3 rounded-md hover:bg-brand-secondary/90 transition"
            >
                Gunakan Ini
            </button>
        </div>
    );

    return (
        <div className="mb-8 p-6 bg-white rounded-xl shadow-lg border border-brand-primary/50 relative">
            <button onClick={onClose} className="absolute top-3 right-3 text-2xl text-slate-400 hover:text-slate-600">&times;</button>
            <h3 className="text-xl font-bold text-slate-800 mb-4">💡 Brief Visual AI</h3>
            <div className="space-y-4">
                {renderSuggestion("Saran Tone & Style", 'tone', analysis.toneSuggestion)}
                {renderSuggestion("Saran Persona Audiens", 'persona', analysis.personaSuggestion)}
                {renderSuggestion("Saran Produk / USP", 'productUSP', analysis.uspSuggestion)}
            </div>
        </div>
    );
};

export default VisualAnalysisBrief;
