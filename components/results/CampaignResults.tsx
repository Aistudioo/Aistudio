import React from 'react';
import type { CampaignPlan, WeeklyMaterial, AdPackage, BudgetStrategy, FunnelStrategy, CalendarDay, PerformanceData, KpiData, Task, TaskStatus, ROASForecast, OptimizedBudgetPlan } from '../../types';
import Loader from '../Loader';
import ResearchSection from './ResearchSection';
import CalendarSection from './CalendarSection';
import WeeklyMaterialsSection from './WeeklyMaterialsSection';
import PerformanceDashboard from './PerformanceDashboard';
import PaidAdsSection from './PaidAdsSection';
import GuidelinesSection from './GuidelinesSection';
import CollaborationSpace from './CollaborationSpace';

const CampaignResults: React.FC<{
    plan: CampaignPlan;
    onFindTrends: () => void;
    isFindingTrends: boolean;
    trendsResult: string | null;
    onRepurposeClick: (day: CalendarDay) => void;
    weeklyMaterials: Record<number, WeeklyMaterial[]>;
    activeWeek: number;
    setActiveWeek: (week: number) => void;
    onGenerateWeek: (week: number) => void;
    isGeneratingWeek: number | null;
    onCreateAdPackageClick: (material: WeeklyMaterial) => void;
    adPackages: Record<number, AdPackage>;
    activeTab: string;
    setActiveTab: (tab: string) => void;
    highlightedElement: string | null;
    onRegenerateClick: (weekNumber: number) => void;
    onRegenerateDayClick: (day: CalendarDay) => void;
    onDiscoverAudiences: () => void;
    onAnalyzeCompetitors: () => void;
    isAnalyzingCompetitors: boolean;
    competitorAnalysisResult: string | null;
    isDiscoveringAudiences: boolean;
    discoveredAudiencesResult: string | null;
    onGenerateBudget: (budget: string, period: string) => void;
    isGeneratingBudget: boolean;
    budgetStrategy: BudgetStrategy | null;
    onGenerateFunnel: () => void;
    isGeneratingFunnel: boolean;
    funnelStrategy: FunnelStrategy | null;
    onOpenABTestModal: (pkg: AdPackage) => void;
    onOpenROASModal: () => void;
    roasForecast: ROASForecast | null;
    onOpenOptimizerModal: () => void;
    optimizedBudgetPlan: OptimizedBudgetPlan | null;
    onExportToCSV: () => void;
    performanceData: PerformanceData;
    onKpiChange: (day: number, metric: keyof KpiData, value: number) => void;
    onOpenReportModal: () => void;
    teamMembers: string[];
    onAddMember: (name: string) => void;
    onDeleteMember: (name: string) => void;
    tasks: Task[];
    onAssignTaskClick: (day: CalendarDay) => void;
    onUpdateTask: (taskId: string, updates: Partial<Pick<Task, 'status' | 'assignee'>>) => void;
    onViewTaskDetails: (task: Task) => void;
    onOpenAIAssistant: (material: WeeklyMaterial, captionKey: 'A' | 'B' | 'C') => void;
    onOpenVideoScriptModal: (day: CalendarDay) => void;
    onOpenIdeaFactory: () => void;
}> = (props) => {

    const { 
        plan, onFindTrends, isFindingTrends, trendsResult,
        onRepurposeClick, weeklyMaterials, activeWeek, setActiveWeek, onGenerateWeek, isGeneratingWeek,
        onCreateAdPackageClick, adPackages,
        activeTab, setActiveTab, highlightedElement, onRegenerateClick, onRegenerateDayClick, onDiscoverAudiences,
        onAnalyzeCompetitors, isAnalyzingCompetitors, competitorAnalysisResult,
        isDiscoveringAudiences, discoveredAudiencesResult, onGenerateBudget, isGeneratingBudget, budgetStrategy,
        onGenerateFunnel, isGeneratingFunnel, funnelStrategy, onOpenABTestModal, onOpenROASModal, roasForecast,
        onOpenOptimizerModal, optimizedBudgetPlan, onExportToCSV,
        performanceData, onKpiChange, onOpenReportModal,
        teamMembers, onAddMember, onDeleteMember, tasks, onAssignTaskClick, onUpdateTask, onViewTaskDetails,
        onOpenAIAssistant, onOpenVideoScriptModal, onOpenIdeaFactory
    } = props;

    const tabs = [
        { id: 'research', label: 'Riset', icon: '🧠' },
        { id: 'calendar', label: 'Kalender', icon: '🗓️' },
        { id: 'materials', label: 'Materi', icon: '📦' },
        { id: 'kolaborasi', label: 'Kolaborasi', icon: '👥' },
        { id: 'kinerja', label: 'Kinerja', icon: '📊' },
        { id: 'paid_ads', label: 'Iklan', icon: '🚀' },
        { id: 'guidelines', label: 'Guidelines', icon: '📜' }
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'research': return <ResearchSection research={plan.research} />;
            case 'calendar': return <CalendarSection 
                calendar={plan.calendar_30d} 
                onRepurposeClick={onRepurposeClick}
                onGenerateWeek={onGenerateWeek}
                isGeneratingWeek={isGeneratingWeek}
                generatedWeeks={Object.keys(weeklyMaterials).map(Number)}
                setActiveWeek={(w) => { setActiveWeek(w); setActiveTab('materials'); }}
                highlightedElement={highlightedElement}
                onRegenerateClick={onRegenerateClick}
                onRegenerateDayClick={onRegenerateDayClick}
                onAssignTaskClick={onAssignTaskClick}
                tasks={tasks}
                onOpenVideoScriptModalClick={onOpenVideoScriptModal}
             />;
            case 'materials': return <WeeklyMaterialsSection 
                materials={weeklyMaterials[activeWeek] || []} 
                weekNumber={activeWeek}
                onCreateAdPackageClick={onCreateAdPackageClick}
                onAssignTaskClick={(day) => {
                    const calendarDay = plan.calendar_30d.find(d => d.day === day);
                    if (calendarDay) onAssignTaskClick(calendarDay);
                }}
                tasks={tasks}
                onOpenAIAssistant={onOpenAIAssistant}
            />;
            case 'kolaborasi': return <CollaborationSpace 
                teamMembers={teamMembers}
                tasks={tasks}
                onAddMember={onAddMember}
                onDeleteMember={onDeleteMember}
                onUpdateTask={onUpdateTask}
                onViewTaskDetails={onViewTaskDetails}
            />;
             case 'kinerja': return <PerformanceDashboard
                plan={plan}
                performanceData={performanceData}
                onKpiChange={onKpiChange}
                onOpenReportModal={onOpenReportModal}
            />;
            case 'paid_ads': return <PaidAdsSection 
                adPackages={adPackages}
                onGenerateBudget={onGenerateBudget}
                isGeneratingBudget={isGeneratingBudget}
                budgetStrategy={budgetStrategy}
                onGenerateFunnel={onGenerateFunnel}
                isGeneratingFunnel={isGeneratingFunnel}
                funnelStrategy={funnelStrategy}
                onOpenABTestModal={onOpenABTestModal} 
                onOpenROASModal={onOpenROASModal}
                roasForecast={roasForecast}
                onOpenOptimizerModal={onOpenOptimizerModal}
                optimizedBudgetPlan={optimizedBudgetPlan}
             />;
            case 'guidelines': return <GuidelinesSection guidelines={plan.brand_guidelines} highlightedElement={highlightedElement} />;
            default: return null;
        }
    };
    
    return (
        <div className="mt-12 bg-white rounded-xl shadow-lg border border-slate-200">
            <div className="p-6">
                <h2 className="text-2xl font-bold text-slate-800">Pusat Aksi AI</h2>
                <p className="text-sm text-slate-500 mt-1">Tingkatkan strategi Anda dengan tool AI tambahan atau ekspor data Anda.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                    <button onClick={onFindTrends} disabled={isFindingTrends} className="flex items-center gap-2 bg-blue-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600 transition disabled:bg-slate-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        {isFindingTrends ? 'Mencari...' : 'Cari Tren Terkini'}
                    </button>
                     <button onClick={onDiscoverAudiences} className="flex items-center gap-2 bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600 transition disabled:bg-slate-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197" /></svg>
                        Temukan Audiens Baru
                    </button>
                    <button onClick={onAnalyzeCompetitors} className="flex items-center gap-2 bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transition disabled:bg-slate-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M9 9a2 2 0 114 0 2 2 0 01-4 0z" />
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a4 4 0 00-3.446 6.032l-2.261 2.26a1 1 0 101.414 1.415l2.261-2.261A4 4 0 1011 5z" clipRule="evenodd" />
                        </svg>
                        Analisis Kompetitor
                    </button>
                    <button onClick={onOpenIdeaFactory} className="flex items-center gap-2 bg-rose-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-rose-600 transition">
                        💡 Pabrik Ide Interaktif
                    </button>
                    <button onClick={onExportToCSV} className="flex items-center gap-2 bg-emerald-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-emerald-600 transition">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Ekspor Rencana Lengkap ke CSV
                    </button>
                </div>
            </div>

            {isFindingTrends && <div className="p-6"><Loader message="Mencari tren terbaru di internet..." /></div>}
            {trendsResult && (
                <div className="p-6">
                     <h3 className="text-xl font-bold text-slate-800 mb-4">📈 Tren & Ide Konten Terbaru</h3>
                     <pre className="text-sm whitespace-pre-wrap font-sans bg-slate-100 p-4 rounded-md">{trendsResult}</pre>
                </div>
            )}
            
            {isDiscoveringAudiences && <div className="p-6"><Loader message="Menjelajahi segmen audiens baru..." /></div>}
            {discoveredAudiencesResult && (
                <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-800 mb-4">🌍 Audiens Baru yang Ditemukan</h3>
                    <pre className="text-sm whitespace-pre-wrap font-sans bg-slate-100 p-4 rounded-md">{discoveredAudiencesResult}</pre>
                </div>
            )}

            {isAnalyzingCompetitors && <div className="p-6"><Loader message="Menganalisis strategi kompetitor..." /></div>}
            {competitorAnalysisResult && (
                <div className="p-6">
                    <h3 className="text-xl font-bold text-slate-800 mb-4">🔬 Laporan Intelijen Kompetitor</h3>
                    <pre className="text-sm whitespace-pre-wrap font-sans bg-slate-100 p-4 rounded-md">{competitorAnalysisResult}</pre>
                </div>
            )}


            <div className="border-b border-gray-200 px-6">
                <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 whitespace-nowrap py-3 px-4 text-sm font-semibold rounded-t-lg transition-colors ${
                                activeTab === tab.id
                                    ? 'bg-brand-primary text-white'
                                    : 'text-slate-600 hover:bg-slate-200'
                            }`}
                        >
                            <span>{tab.icon}</span> {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
            <div className="p-6 bg-slate-50 rounded-b-xl">{renderContent()}</div>
        </div>
    );
};

export default CampaignResults;