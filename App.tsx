import React, { useState, useCallback, useEffect } from 'react';
import {
  generateCampaignPlan, findTrends, repurposeContent, generateWeeklyMaterials, analyzeImageForCampaign,
  generateAdPackage, regenerateWeekCalendar, regenerateSingleDay, generateBudgetStrategy, discoverNewAudiences,
  generateFunnelStrategy, generateABTestPlan, generateROASForecast, generateOptimizedBudgetPlan, analyzeCompetitors, generatePerformanceReport,
  enhanceTextWithAI, generateVideoScript, generateInteractiveIdeas
} from './services/geminiService';
import type {
  CampaignFormState, CampaignPlan, WeeklyMaterial, CalendarDay, VisualAnalysisResult, AdPackage, BudgetStrategy,
  FunnelStrategy, ABTestPlan, ABTestVariable, ROASForecast, OptimizedBudgetPlan, OptimizationGoal, PerformanceData, KpiData,
  Task, TaskStatus, Comment, VideoStoryboard, PerformanceReport, InteractiveIdeasResponse
} from './types';
import Loader from './components/Loader';
import CampaignForm from './components/form/CampaignForm';
import VisualAnalysisBrief from './components/form/VisualAnalysisBrief';
import CampaignResults from './components/results/CampaignResults';
import RepurposeModal from './components/modals/RepurposeModal';
import AdGeneratorModal from './components/modals/AdGeneratorModal';
import RegenerateWeekModal from './components/modals/RegenerateWeekModal';
import RegenerateDayModal from './components/modals/RegenerateDayModal';
import PersonaLibraryModal from './components/modals/PersonaLibraryModal';
import AudienceDiscoveryModal from './components/modals/AudienceDiscoveryModal';
import CompetitorAnalysisModal from './components/modals/CompetitorAnalysisModal';
import ABTestDesignerModal from './components/modals/ABTestDesignerModal';
import ROASForecasterModal from './components/modals/ROASForecasterModal';
import PerformanceOptimizerModal from './components/modals/PerformanceOptimizerModal';
import AssignTaskModal from './components/modals/AssignTaskModal';
import TaskDetailModal from './components/modals/TaskDetailModal';
import AIAssistantModal from './components/modals/AIAssistantModal';
import VideoScriptModal from './components/modals/VideoScriptModal';
import ReportModal from './components/modals/ReportModal';
import InteractiveIdeaModal from './components/modals/InteractiveIdeaModal';
import Toast from './components/ui/Toast';

// --- Helper Functions & Constants ---
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const initialFormData: CampaignFormState = {
  brand: 'Kopi Kenangan',
  platforms: 'Instagram, TikTok',
  goal: 'Awareness, Leads',
  persona: 'Mahasiswa dan pekerja muda (18-28 tahun) yang butuh kopi terjangkau dan cepat saji untuk menunjang produktivitas.',
  productUSP: 'Kopi susu gula aren berkualitas dengan harga terjangkau, banyak promo, dan mudah diakses via aplikasi.',
  tone: 'Fun, relatable, dan sedikit humoris.',
  period: '30 Hari',
  constraints: 'Hindari perbandingan langsung dengan kompetitor.',
  startDate: new Date().toISOString().split('T')[0],
};

interface SavedPersona {
  id: string;
  name: string;
  description: string;
}

type MaterialToEnhance = {
    material: WeeklyMaterial;
    captionKey: 'A' | 'B' | 'C';
};

// --- Main App Component ---
const App: React.FC = () => {
  const [formData, setFormData] = useState<CampaignFormState>(initialFormData);
  const [campaignPlan, setCampaignPlan] = useState<CampaignPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isFindingTrends, setIsFindingTrends] = useState(false);
  const [trendsResult, setTrendsResult] = useState<string | null>(null);
  const [repurposingDay, setRepurposingDay] = useState<CalendarDay | null>(null);
  const [isRepurposing, setIsRepurposing] = useState(false);
  const [repurposedResult, setRepurposedResult] = useState<string | null>(null);
  const [weeklyMaterials, setWeeklyMaterials] = useState<Record<number, WeeklyMaterial[]>>({});
  const [activeWeek, setActiveWeek] = useState<number>(1);
  const [isGeneratingWeek, setIsGeneratingWeek] = useState<number | null>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState<boolean>(false);
  const [visualAnalysis, setVisualAnalysis] = useState<VisualAnalysisResult | null>(null);
  const [materialForAdPackage, setMaterialForAdPackage] = useState<WeeklyMaterial | null>(null);
  const [isGeneratingAd, setIsGeneratingAd] = useState<boolean>(false);
  const [adPackages, setAdPackages] = useState<Record<number, AdPackage>>({});
  
  const [activeTab, setActiveTab] = useState('research');
  const [highlightedElement, setHighlightedElement] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  const [isRegenerateModalOpen, setIsRegenerateModalOpen] = useState(false);
  const [weekToRegenerate, setWeekToRegenerate] = useState<number | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [dayToRegenerate, setDayToRegenerate] = useState<CalendarDay | null>(null);
  const [isRegeneratingDay, setIsRegeneratingDay] = useState(false);

  const [isDiscoveringAudiences, setIsDiscoveringAudiences] = useState(false);
  const [discoveredAudiencesResult, setDiscoveredAudiencesResult] = useState<string | null>(null);
  const [isGeneratingBudget, setIsGeneratingBudget] = useState(false);
  const [budgetStrategy, setBudgetStrategy] = useState<BudgetStrategy | null>(null);
  const [isAudienceModalOpen, setIsAudienceModalOpen] = useState(false);
  const [isGeneratingFunnel, setIsGeneratingFunnel] = useState(false);
  const [funnelStrategy, setFunnelStrategy] = useState<FunnelStrategy | null>(null);
  
  const [adPackageForABTest, setAdPackageForABTest] = useState<AdPackage | null>(null);
  const [isGeneratingABTest, setIsGeneratingABTest] = useState(false);
  const [abTestPlan, setABTestPlan] = useState<ABTestPlan | null>(null);

  const [isROASModalOpen, setIsROASModalOpen] = useState(false);
  const [isGeneratingROAS, setIsGeneratingROAS] = useState(false);
  const [roasForecast, setROASForecast] = useState<ROASForecast | null>(null);

  const [isOptimizerModalOpen, setIsOptimizerModalOpen] = useState(false);
  const [isOptimizingBudget, setIsOptimizingBudget] = useState(false);
  const [optimizedBudgetPlan, setOptimizedBudgetPlan] = useState<OptimizedBudgetPlan | null>(null);

  const [savedPersonas, setSavedPersonas] = useState<SavedPersona[]>([]);
  const [isPersonaModalOpen, setIsPersonaModalOpen] = useState(false);

  const [isCompetitorModalOpen, setIsCompetitorModalOpen] = useState<boolean>(false);
  const [isAnalyzingCompetitors, setIsAnalyzingCompetitors] = useState<boolean>(false);
  const [competitorAnalysisResult, setCompetitorAnalysisResult] = useState<string | null>(null);

  const [performanceData, setPerformanceData] = useState<PerformanceData>({});
  
  // --- State for Performance Report Feature ---
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [performanceReport, setPerformanceReport] = useState<PerformanceReport | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);

  // --- State for Collaboration Feature ---
  const [teamMembers, setTeamMembers] = useState<string[]>(['Andi (Content)', 'Budi (Desain)', 'Citra (Ads)']);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dayToAssignTask, setDayToAssignTask] = useState<CalendarDay | null>(null);
  const [taskToView, setTaskToView] = useState<Task | null>(null);

  // --- State for AI Assistant Feature ---
  const [materialToEnhance, setMaterialToEnhance] = useState<MaterialToEnhance | null>(null);
  const [isEnhancingText, setIsEnhancingText] = useState(false);
  const [enhancedTextResult, setEnhancedTextResult] = useState<string | null>(null);

  // --- State for AI Director Feature ---
  const [dayForVideoScript, setDayForVideoScript] = useState<CalendarDay | null>(null);
  const [isGeneratingVideoScript, setIsGeneratingVideoScript] = useState<boolean>(false);
  const [videoScripts, setVideoScripts] = useState<Record<number, VideoStoryboard>>({});

  // --- State for Interactive Idea Factory ---
  const [isIdeaFactoryOpen, setIsIdeaFactoryOpen] = useState<boolean>(false);
  const [isGeneratingIdeas, setIsGeneratingIdeas] = useState<boolean>(false);
  const [interactiveIdeas, setInteractiveIdeas] = useState<InteractiveIdeasResponse | null>(null);
  
  // --- State for User-provided API Key ---
  const [apiKey, setApiKey] = useState<string>('');
  const [apiKeyInput, setApiKeyInput] = useState<string>('');


  useEffect(() => {
    try {
        const storedPersonas = localStorage.getItem('campaignOS_personas');
        if (storedPersonas) {
            setSavedPersonas(JSON.parse(storedPersonas));
        }
        const savedKey = localStorage.getItem('campaignOS_gemini_key');
        if (savedKey) {
            setApiKey(savedKey);
            setApiKeyInput(savedKey);
        }
    } catch (e) {
        console.error("Gagal memuat data dari localStorage", e);
    }
  }, []);
  
  const handleSetApiKey = () => {
    setApiKey(apiKeyInput);
    localStorage.setItem('campaignOS_gemini_key', apiKeyInput);
    setToastMessage('Kunci API Gemini berhasil diatur!');
  };

  const handleSavePersona = (name: string) => {
    const newPersona: SavedPersona = {
        id: Date.now().toString(),
        name,
        description: formData.persona,
    };
    const updatedPersonas = [...savedPersonas, newPersona];
    setSavedPersonas(updatedPersonas);
    localStorage.setItem('campaignOS_personas', JSON.stringify(updatedPersonas));
    setToastMessage(`Persona "${name}" berhasil disimpan!`);
  };

  const handleLoadPersona = (persona: SavedPersona) => {
    setFormData(prev => ({ ...prev, persona: persona.description }));
    setIsPersonaModalOpen(false);
    setToastMessage(`Persona "${persona.name}" berhasil dimuat!`);
  };

  const handleDeletePersona = (id: string) => {
    const updatedPersonas = savedPersonas.filter(p => p.id !== id);
    setSavedPersonas(updatedPersonas);
    localStorage.setItem('campaignOS_personas', JSON.stringify(updatedPersonas));
    setToastMessage('Persona berhasil dihapus.');
  };


  const handleSaveSession = useCallback(() => {
    try {
      const sessionData = {
        formData, campaignPlan, weeklyMaterials, adPackages, budgetStrategy,
        funnelStrategy, activeWeek, activeTab, performanceData,
        teamMembers, tasks // Save collaboration data
      };
      localStorage.setItem('campaignOS_session', JSON.stringify(sessionData));
      setToastMessage('Sesi berhasil disimpan di browser Anda!');
    } catch (error) {
      console.error("Failed to save session:", error);
      setError("Gagal menyimpan sesi. Mungkin penyimpanan lokal penuh.");
    }
  }, [
    formData, campaignPlan, weeklyMaterials, adPackages, budgetStrategy, 
    funnelStrategy, activeWeek, activeTab, performanceData, teamMembers, tasks
  ]);

  const handleLoadSession = useCallback(() => {
    try {
      const savedDataString = localStorage.getItem('campaignOS_session');
      if (savedDataString) {
        const savedData = JSON.parse(savedDataString);
        setFormData(savedData.formData || initialFormData);
        setCampaignPlan(savedData.campaignPlan || null);
        setWeeklyMaterials(savedData.weeklyMaterials || {});
        setAdPackages(savedData.adPackages || {});
        setBudgetStrategy(savedData.budgetStrategy || null);
        setFunnelStrategy(savedData.funnelStrategy || null);
        setActiveWeek(savedData.activeWeek || 1);
        setActiveTab(savedData.activeTab || 'research');
        setPerformanceData(savedData.performanceData || {});
        setTeamMembers(savedData.teamMembers || ['Andi (Content)', 'Budi (Desain)', 'Citra (Ads)']);
        setTasks(savedData.tasks || []);
        setToastMessage('Sesi terakhir berhasil dimuat!');
      } else {
        setToastMessage('Tidak ada sesi tersimpan yang ditemukan.');
      }
    } catch (error) {
      console.error("Failed to load session:", error);
      setError("Gagal memuat sesi. Data mungkin korup.");
    }
  }, []);

  const handleExportToCSV = useCallback(() => {
    if (!campaignPlan) {
        setError("Tidak ada rencana kampanye untuk diekspor.");
        return;
    }

    try {
        const materialsMap = new Map<number, WeeklyMaterial>();
        // FIX: Cast the result of Object.values to the correct type to avoid type errors.
        (Object.values(weeklyMaterials) as WeeklyMaterial[][]).flat().forEach(material => {
            materialsMap.set(material.day, material);
        });

        const headers = [
            'Day', 'Title', 'Format', 'Micro-Goal', 'Hook', 'Caption A', 'Caption B', 
            'Caption C', 'CTA', 'Hashtags', 'Visual Brief'
        ];

        const escapeCSV = (field: string | number) => {
            const str = String(field);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };

        const csvRows = [
            headers.join(','),
            ...campaignPlan.calendar_30d.map(day => {
                const material = materialsMap.get(day.day);
                return [
                    escapeCSV(day.day), escapeCSV(day.title), escapeCSV(day.format),
                    escapeCSV(day.micro_goal), escapeCSV(material?.hook || ''),
                    escapeCSV(material?.captions.A || ''), escapeCSV(material?.captions.B || ''),
                    escapeCSV(material?.captions.C || ''), escapeCSV(material?.cta || ''),
                    escapeCSV(material?.hashtags.join('; ') || ''), escapeCSV(material?.visual_brief || '')
                ].join(',');
            })
        ];

        const csvContent = csvRows.join('\n');
        const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        const filename = `campaign_plan_${formData.brand.replace(/\s+/g, '_')}.csv`;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        setToastMessage('Ekspor CSV berhasil!');
    } catch (error) {
        console.error("Failed to export to CSV:", error);
        setError("Gagal mengekspor data ke CSV.");
    }
}, [campaignPlan, weeklyMaterials, formData.brand]);


  const handleGenerateCampaign = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setCampaignPlan(null);
    setTrendsResult(null);
    setDiscoveredAudiencesResult(null);
    setCompetitorAnalysisResult(null);
    setBudgetStrategy(null);
    setFunnelStrategy(null);
    setWeeklyMaterials({});
    setAdPackages({});
    setPerformanceData({});
    setPerformanceReport(null);
    setTasks([]); // Reset tasks
    setInteractiveIdeas(null);
    setVideoScripts({});
    setActiveWeek(1);
    setActiveTab('research');

    try {
      const plan = await generateCampaignPlan(formData, apiKey);
      setCampaignPlan(plan);
      setWeeklyMaterials({ 1: plan.week1_materials });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [formData, apiKey]);
  
  const handleImageUpload = useCallback(async (file: File) => {
      setIsAnalyzingImage(true);
      setVisualAnalysis(null);
      setError(null);
      try {
          const base64Image = await blobToBase64(file);
          const result = await analyzeImageForCampaign(base64Image, file.type, apiKey);
          setVisualAnalysis(result);
      } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal menganalisis gambar.');
      } finally {
          setIsAnalyzingImage(false);
      }
  }, [apiKey]);

  const handleApplySuggestion = (field: keyof CampaignFormState, value: string) => {
      setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFindTrends = useCallback(async () => {
    setIsFindingTrends(true);
    setTrendsResult(null);
    setError(null);
    try {
        const result = await findTrends(formData.persona, formData.brand, apiKey);
        setTrendsResult(result);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal mencari tren.');
    } finally {
        setIsFindingTrends(false);
    }
  }, [formData.persona, formData.brand, apiKey]);
    
  const handleRepurposeClick = (day: CalendarDay) => {
    setRepurposedResult(null);
    setRepurposingDay(day);
  };

  const handleRepurpose = useCallback(async (targetFormat: string) => {
    if (!repurposingDay) return;
    setIsRepurposing(true);
    setRepurposedResult(null);
    setError(null);
    try {
        const result = await repurposeContent(repurposingDay.title, repurposingDay.format, targetFormat, apiKey);
        setRepurposedResult(result);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal me-repurpose konten.');
    } finally {
        setIsRepurposing(false);
    }
  }, [repurposingDay, apiKey]);

  const handleGenerateWeek = useCallback(async (weekNumber: number) => {
    if (!campaignPlan) return;
    setIsGeneratingWeek(weekNumber);
    setError(null);
    try {
        const materials = await generateWeeklyMaterials(formData, campaignPlan.calendar_30d, weekNumber, apiKey);
        setWeeklyMaterials(prev => ({ ...prev, [weekNumber]: materials }));
        setActiveWeek(weekNumber);
        setActiveTab('materials');
    } catch (err) {
        setError(err instanceof Error ? err.message : `Gagal membuat materi untuk Minggu ${weekNumber}.`);
    } finally {
        setIsGeneratingWeek(null);
    }
  }, [campaignPlan, formData, apiKey]);

  const handleGenerateAd = useCallback(async (adGoal: string) => {
      if (!materialForAdPackage) return;
      setIsGeneratingAd(true);
      setError(null);
      try {
          const brandContext = { brand: formData.brand, persona: formData.persona, tone: formData.tone };
          const adPackage = await generateAdPackage(materialForAdPackage, adGoal, brandContext, apiKey);
          setAdPackages(prev => ({ ...prev, [materialForAdPackage.day]: adPackage }));
          setMaterialForAdPackage(null);
          setActiveTab('paid_ads');
      } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal membuat paket iklan.');
      } finally {
          setIsGeneratingAd(false);
      }
  }, [materialForAdPackage, formData, apiKey]);
  
  const handleConfirmRegeneration = useCallback(async ({ week, instruction }: { week: number; instruction: string; }) => {
    if (!campaignPlan) return;
    
    setIsRegenerating(true);
    setError(null);
    
    try {
      const startDay = (week - 1) * 7 + 1;
      const endDay = week * 7;
      const originalWeekData = campaignPlan.calendar_30d.filter(d => d.day >= startDay && d.day <= endDay);
      const newWeekData = await regenerateWeekCalendar(formData, originalWeekData, week, instruction, apiKey);
      
      setCampaignPlan(prevPlan => {
          if (!prevPlan) return null;
          const updatedCalendar = prevPlan.calendar_30d.filter(d => d.day < startDay || d.day > endDay);
          return { ...prevPlan, calendar_30d: [...updatedCalendar, ...newWeekData].sort((a,b) => a.day - b.day) };
      });
      
      setWeeklyMaterials(prev => {
          const newMaterials = { ...prev };
          delete newMaterials[week];
          return newMaterials;
      });
      
      setToastMessage(`Rencana untuk Minggu ke-${week} berhasil di-generate ulang!`);
      setWeekToRegenerate(null);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal me-regenerasi rencana minggu ini.');
    } finally {
      setIsRegenerating(false);
    }

  }, [campaignPlan, formData, apiKey]);

  const handleConfirmDayRegeneration = useCallback(async ({ day, instruction }: { day: CalendarDay; instruction: string }) => {
      if (!campaignPlan) return;
      
      setIsRegeneratingDay(true);
      setError(null);

      try {
          const newDayData = await regenerateSingleDay(formData, day, instruction, apiKey);
          
          setCampaignPlan(prevPlan => {
              if (!prevPlan) return null;
              const updatedCalendar = prevPlan.calendar_30d.map(d => d.day === newDayData.day ? newDayData : d);
              return { ...prevPlan, calendar_30d: updatedCalendar };
          });
          
          const weekNumber = Math.ceil(day.day / 7);
          setWeeklyMaterials(prev => {
              const newMaterials = { ...prev };
              delete newMaterials[weekNumber];
              return newMaterials;
          });

          setToastMessage(`Rencana untuk Hari ke-${day.day} berhasil di-generate ulang!`);
          setDayToRegenerate(null);
      } catch (err) {
          setError(err instanceof Error ? err.message : `Gagal me-regenerasi Hari ke-${day.day}.`);
      } finally {
          setIsRegeneratingDay(false);
      }
  }, [campaignPlan, formData, apiKey]);

  const handleDiscoverAudiences = useCallback(async (instruction: string) => {
    setIsDiscoveringAudiences(true);
    setDiscoveredAudiencesResult(null);
    setError(null);
    try {
        const brandContext = { brand: formData.brand, goal: formData.goal, persona: formData.persona };
        const result = await discoverNewAudiences(brandContext, instruction, apiKey);
        setDiscoveredAudiencesResult(result);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menemukan audiens baru.');
    } finally {
        setIsDiscoveringAudiences(false);
    }
  }, [formData, apiKey]);

  const handleAnalyzeCompetitors = useCallback(async (competitors: string) => {
    setIsAnalyzingCompetitors(true);
    setCompetitorAnalysisResult(null);
    setError(null);
    try {
        const brandContext = { brand: formData.brand, goal: formData.goal };
        const competitorArray = competitors.split(',').map(c => c.trim()).filter(Boolean);
        if (competitorArray.length === 0) throw new Error("Tidak ada nama pengguna kompetitor yang valid dimasukkan.");
        const result = await analyzeCompetitors(competitorArray, brandContext, apiKey);
        setCompetitorAnalysisResult(result);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal menganalisis kompetitor.');
    } finally {
        setIsAnalyzingCompetitors(false);
    }
}, [formData.brand, formData.goal, apiKey]);


  const handleGenerateBudget = useCallback(async (totalBudget: string, period: string) => {
      setIsGeneratingBudget(true);
      setBudgetStrategy(null);
      setError(null);
      try {
          // FIX: Cast the result of Object.values to AdPackage[] to ensure type safety.
          const packages = Object.values(adPackages) as AdPackage[];
          if (packages.length === 0) throw new Error("Tidak ada paket iklan yang tersedia.");
          const result = await generateBudgetStrategy(packages, totalBudget, period, apiKey);
          setBudgetStrategy(result);
      } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal membuat strategi anggaran.');
      } finally {
          setIsGeneratingBudget(false);
      }
  }, [adPackages, apiKey]);

  const handleGenerateFunnel = useCallback(async () => {
      setIsGeneratingFunnel(true);
      setFunnelStrategy(null);
      setError(null);
      try {
          // FIX: Cast the result of Object.values to AdPackage[] to ensure type safety.
          const packages = Object.values(adPackages) as AdPackage[];
           if (packages.length < 2) throw new Error("Dibutuhkan setidaknya 2 paket iklan untuk membangun funnel.");
          const result = await generateFunnelStrategy(packages, apiKey);
          setFunnelStrategy(result);
      } catch (err) {
          setError(err instanceof Error ? err.message : 'Gagal membangun arsitektur funnel.');
      } finally {
          setIsGeneratingFunnel(false);
      }
  }, [adPackages, apiKey]);

    const handleGenerateABTest = useCallback(async (testVariable: ABTestVariable) => {
        if (!adPackageForABTest) return;
        setIsGeneratingABTest(true);
        setError(null);
        try {
            const brandContext = { brand: formData.brand, persona: formData.persona, goal: formData.goal };
            const plan = await generateABTestPlan(adPackageForABTest, testVariable, brandContext, apiKey);
            setABTestPlan(plan);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal merancang A/B Test.');
        } finally {
            setIsGeneratingABTest(false);
        }
    }, [adPackageForABTest, formData, apiKey]);

    const handleGenerateROAS = useCallback(async (aov: number, targetROAS: string) => {
        if (!budgetStrategy) return;
        setIsGeneratingROAS(true);
        setError(null);
        try {
            // FIX: Cast the result of Object.values to AdPackage[] to ensure type safety.
            const packages = Object.values(adPackages) as AdPackage[];
            const forecast = await generateROASForecast(packages, budgetStrategy.total_budget, aov, targetROAS, apiKey);
            setROASForecast(forecast);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal membuat proyeksi ROAS.');
        } finally {
            setIsGeneratingROAS(false);
        }
    }, [adPackages, budgetStrategy, apiKey]);
    
    const handleGenerateOptimizedBudget = useCallback(async (goal: OptimizationGoal, goalValue: string, aov: number) => {
        if (!budgetStrategy) return;
        setIsOptimizingBudget(true);
        setError(null);
        try {
            // FIX: Cast the result of Object.values to AdPackage[] to ensure type safety.
            const packages = Object.values(adPackages) as AdPackage[];
            const plan = await generateOptimizedBudgetPlan(packages, budgetStrategy.total_budget, goal, goalValue, aov, apiKey);
            setOptimizedBudgetPlan(plan);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal mengoptimalkan anggaran.');
        } finally {
            setIsOptimizingBudget(false);
        }
    }, [adPackages, budgetStrategy, apiKey]);

    const handleKpiChange = useCallback((day: number, metric: keyof KpiData, value: number) => {
      setPerformanceData(prev => ({
          ...prev,
          [day]: {
              ...(prev[day] || { likes: 0, comments: 0, shares: 0, reach: 0, clicks: 0 }),
              [metric]: value,
          }
      }));
    }, []);


    const handleGenerateReport = useCallback(async () => {
        if (!campaignPlan) return;
        setIsGeneratingReport(true);
        setPerformanceReport(null);
        setError(null);
        try {
            const brandContext = { brand: formData.brand, goal: formData.goal };
            const result = await generatePerformanceReport(campaignPlan.calendar_30d, performanceData, brandContext, apiKey);
            setPerformanceReport(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal membuat laporan kinerja.');
        } finally {
            setIsGeneratingReport(false);
        }
    }, [campaignPlan, performanceData, formData.brand, formData.goal, apiKey]);

    // --- Collaboration Handlers ---
    const handleAddMember = (name: string) => {
        if (name && !teamMembers.includes(name)) {
            setTeamMembers(prev => [...prev, name]);
            setToastMessage(`Anggota "${name}" ditambahkan.`);
        }
    };
    
    const handleDeleteMember = (name: string) => {
        setTeamMembers(prev => prev.filter(m => m !== name));
        // Also unassign tasks from this member
        setTasks(prev => prev.map(t => t.assignee === name ? { ...t, assignee: undefined } : t));
        setToastMessage(`Anggota "${name}" dihapus.`);
    };
    
    const handleAssignTask = ({ day, title, assignee, notes }: { day: number; title: string; assignee?: string; notes?: string; }) => {
        setTasks(prev => {
            const existingTask = prev.find(t => t.day === day);
            if (existingTask) {
                return prev.map(t => t.day === day ? { ...t, assignee, notes } : t);
            }
            const newTask: Task = {
                id: day.toString(),
                day,
                title,
                status: 'To Do',
                assignee,
                notes,
                comments: []
            };
            return [...prev, newTask];
        });
        setDayToAssignTask(null);
        setToastMessage(`Tugas untuk Hari ke-${day} telah ditugaskan.`);
    };

    const handleUpdateTask = (taskId: string, updates: Partial<Pick<Task, 'status' | 'assignee'>>) => {
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t));
        if (taskToView && taskToView.id === taskId) {
            setTaskToView(prev => prev ? { ...prev, ...updates } : null);
        }
    };

    const handleAddComment = (taskId: string, commentText: string) => {
        const newComment: Comment = {
            id: Date.now().toString(),
            author: 'Anda', // Simplifikasi, bisa diganti dengan profil pengguna
            text: commentText,
            timestamp: new Date().toISOString()
        };
        setTasks(prev => prev.map(t => {
            if (t.id === taskId) {
                const updatedTask = { ...t, comments: [...t.comments, newComment] };
                if (taskToView && taskToView.id === taskId) {
                    setTaskToView(updatedTask);
                }
                return updatedTask;
            }
            return t;
        }));
    };

    // --- AI Assistant Handlers ---
    const handleOpenAIAssistant = (material: WeeklyMaterial, captionKey: 'A' | 'B' | 'C') => {
        setMaterialToEnhance({ material, captionKey });
        setEnhancedTextResult(null);
    };
    
    const handleEnhanceText = useCallback(async (action: string) => {
        if (!materialToEnhance) return;
        setIsEnhancingText(true);
        setEnhancedTextResult(null);
        setError(null);
        try {
            const originalText = materialToEnhance.material.captions[materialToEnhance.captionKey];
            const result = await enhanceTextWithAI(originalText, action, apiKey);
            setEnhancedTextResult(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal menyempurnakan teks.');
        } finally {
            setIsEnhancingText(false);
        }
    }, [materialToEnhance, apiKey]);
    
    const handleApplyEnhancedText = useCallback(() => {
        if (!materialToEnhance || !enhancedTextResult) return;

        const { material, captionKey } = materialToEnhance;
        const weekNumber = Math.ceil(material.day / 7);

        setWeeklyMaterials(prev => {
            const updatedWeekMaterials = (prev[weekNumber] || []).map(m => {
                if (m.day === material.day) {
                    return {
                        ...m,
                        captions: {
                            ...m.captions,
                            [captionKey]: enhancedTextResult,
                        }
                    };
                }
                return m;
            });
            return { ...prev, [weekNumber]: updatedWeekMaterials };
        });
        setToastMessage('Caption berhasil diperbarui!');
        setMaterialToEnhance(null);
    }, [materialToEnhance, enhancedTextResult]);

    // --- AI Director Handler ---
    const handleFetchVideoScript = useCallback(async (day: CalendarDay) => {
        setIsGeneratingVideoScript(true);
        setError(null);
        try {
            const brandContext = { brand: formData.brand, persona: formData.persona, tone: formData.tone };
            const result = await generateVideoScript(day, brandContext, apiKey);
            setVideoScripts(prev => ({...prev, [day.day]: result }));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal membuat skrip video.');
        } finally {
            setIsGeneratingVideoScript(false);
        }
    }, [formData, apiKey]);

    const handleOpenVideoScriptModal = useCallback((day: CalendarDay) => {
        setDayForVideoScript(day);
        if (!videoScripts[day.day]) {
            handleFetchVideoScript(day);
        }
    }, [videoScripts, handleFetchVideoScript]);


    // --- Interactive Idea Factory Handler ---
    const handleGenerateInteractiveIdeas = useCallback(async () => {
        setIsGeneratingIdeas(true);
        setInteractiveIdeas(null);
        setError(null);
        try {
            const brandContext = { brand: formData.brand, persona: formData.persona, tone: formData.tone };
            const result = await generateInteractiveIdeas(brandContext, apiKey);
            setInteractiveIdeas(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Gagal membuat ide interaktif.');
        } finally {
            setIsGeneratingIdeas(false);
        }
    }, [formData, apiKey]);


  return (
    <div className="min-h-screen bg-slate-background font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
            <div className="flex items-center gap-2">
                 <svg className="h-8 w-8 text-brand-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                 <h1 className="text-2xl font-bold text-slate-800">
                    Fluxio<span className="font-extrabold text-brand-primary">Campaign</span>
                </h1>
            </div>
            <div className="flex items-center gap-3">
             <div className="flex items-center gap-1">
                <input 
                    type="password"
                    placeholder="Kunci API Gemini Anda..."
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    className="w-48 text-sm p-2 border border-slate-300 rounded-lg shadow-sm focus:ring-brand-primary focus:border-brand-primary transition"
                />
                <button onClick={handleSetApiKey} className="bg-brand-secondary text-white font-semibold py-2 px-3 rounded-lg hover:bg-brand-secondary/90 transition text-sm">Atur</button>
            </div>
             <button onClick={handleSaveSession} className="bg-slate-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-slate-700 transition text-sm">💾 Simpan</button>
             <button onClick={handleLoadSession} className="bg-slate-200 text-slate-800 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition text-sm">📂 Muat</button>
            </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
        
        <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800">Dashboard Perencana Kampanye</h2>
            <p className="mt-2 text-lg text-slate-600">Isi detail brand Anda untuk memulai, atau muat sesi terakhir Anda.</p>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-slate-200">
           {isAnalyzingImage && <Loader message="Menganalisis visual..." />}
           {visualAnalysis && !isAnalyzingImage && (
                <VisualAnalysisBrief
                    analysis={visualAnalysis}
                    onApply={handleApplySuggestion}
                    onClose={() => setVisualAnalysis(null)}
                />
            )}
          <CampaignForm 
            formData={formData} 
            setFormData={setFormData}
            onSubmit={handleGenerateCampaign}
            isLoading={isLoading}
            onImageUpload={handleImageUpload}
            onOpenPersonaLibrary={() => setIsPersonaModalOpen(true)}
          />
        </div>

        <div>
          {isLoading && <div className="mt-12"><Loader message="Fluxio sedang menyusun strategi..." /></div>}
          {error && <div className="mt-8 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">{error}</div>}
          {campaignPlan && <CampaignResults 
            plan={campaignPlan} onFindTrends={handleFindTrends} isFindingTrends={isFindingTrends} trendsResult={trendsResult}
            onRepurposeClick={handleRepurposeClick} weeklyMaterials={weeklyMaterials} activeWeek={activeWeek}
            setActiveWeek={setActiveWeek} onGenerateWeek={handleGenerateWeek} isGeneratingWeek={isGeneratingWeek}
            onCreateAdPackageClick={(material) => setMaterialForAdPackage(material)} adPackages={adPackages} activeTab={activeTab} setActiveTab={setActiveTab}
            highlightedElement={highlightedElement} onRegenerateClick={(week) => setWeekToRegenerate(week)} onRegenerateDayClick={setDayToRegenerate}
            onDiscoverAudiences={() => setIsAudienceModalOpen(true)} isDiscoveringAudiences={isDiscoveringAudiences} discoveredAudiencesResult={discoveredAudiencesResult}
            onAnalyzeCompetitors={() => setIsCompetitorModalOpen(true)} isAnalyzingCompetitors={isAnalyzingCompetitors} competitorAnalysisResult={competitorAnalysisResult}
            onGenerateBudget={handleGenerateBudget} isGeneratingBudget={isGeneratingBudget} budgetStrategy={budgetStrategy}
            onGenerateFunnel={handleGenerateFunnel} isGeneratingFunnel={isGeneratingFunnel} funnelStrategy={funnelStrategy}
            onOpenABTestModal={(pkg) => { setAdPackageForABTest(pkg); setABTestPlan(null); }} 
            onOpenROASModal={() => setIsROASModalOpen(true)} roasForecast={roasForecast}
            onOpenOptimizerModal={() => setIsOptimizerModalOpen(true)} optimizedBudgetPlan={optimizedBudgetPlan} 
            onExportToCSV={handleExportToCSV}
            performanceData={performanceData} onKpiChange={handleKpiChange} onOpenReportModal={() => setIsReportModalOpen(true)}
            teamMembers={teamMembers} onAddMember={handleAddMember} onDeleteMember={handleDeleteMember}
            tasks={tasks} onAssignTaskClick={setDayToAssignTask} onUpdateTask={handleUpdateTask} onViewTaskDetails={setTaskToView}
            onOpenAIAssistant={handleOpenAIAssistant}
            onOpenVideoScriptModal={handleOpenVideoScriptModal}
            onOpenIdeaFactory={() => setIsIdeaFactoryOpen(true)}
            />}
        </div>

        <RepurposeModal day={repurposingDay} onClose={() => setRepurposingDay(null)} onRepurpose={handleRepurpose} isLoading={isRepurposing} result={repurposedResult} />
        <AdGeneratorModal material={materialForAdPackage} onClose={() => setMaterialForAdPackage(null)} onGenerate={handleGenerateAd} isLoading={isGeneratingAd} />
        <RegenerateWeekModal weekNumber={weekToRegenerate} onClose={() => setWeekToRegenerate(null)} onConfirm={handleConfirmRegeneration} isLoading={isRegenerating} />
        <RegenerateDayModal day={dayToRegenerate} onClose={() => setDayToRegenerate(null)} onConfirm={handleConfirmDayRegeneration} isLoading={isRegeneratingDay} />
        <PersonaLibraryModal isOpen={isPersonaModalOpen} onClose={() => setIsPersonaModalOpen(false)} personas={savedPersonas} currentPersonaText={formData.persona} onSave={handleSavePersona} onLoad={handleLoadPersona} onDelete={handleDeletePersona} />
        {isAudienceModalOpen && <AudienceDiscoveryModal onClose={() => setIsAudienceModalOpen(false)} onDiscover={handleDiscoverAudiences} isLoading={isDiscoveringAudiences} />}
        {isCompetitorModalOpen && <CompetitorAnalysisModal onClose={() => setIsCompetitorModalOpen(false)} onAnalyze={handleAnalyzeCompetitors} isLoading={isAnalyzingCompetitors} />}
        {adPackageForABTest && <ABTestDesignerModal adPackage={adPackageForABTest} onClose={() => setAdPackageForABTest(null)} onGenerate={handleGenerateABTest} isLoading={isGeneratingABTest} testPlan={abTestPlan} />}
        {isROASModalOpen && <ROASForecasterModal onClose={() => setIsROASModalOpen(false)} onGenerate={handleGenerateROAS} isLoading={isGeneratingROAS} forecast={roasForecast} totalBudget={budgetStrategy?.total_budget.toString() || null} />}
        {isOptimizerModalOpen && <PerformanceOptimizerModal onClose={() => setIsOptimizerModalOpen(false)} onGenerate={handleGenerateOptimizedBudget} isLoading={isOptimizingBudget} plan={optimizedBudgetPlan} initialBudget={budgetStrategy?.total_budget || null} />}
        {dayToAssignTask && <AssignTaskModal day={dayToAssignTask} teamMembers={teamMembers} tasks={tasks} onClose={() => setDayToAssignTask(null)} onAssign={handleAssignTask} />}
        {taskToView && <TaskDetailModal task={taskToView} teamMembers={teamMembers} onClose={() => setTaskToView(null)} onAddComment={handleAddComment} onUpdateTask={handleUpdateTask} />}
        {materialToEnhance && <AIAssistantModal
            materialInfo={materialToEnhance}
            onClose={() => setMaterialToEnhance(null)}
            onEnhance={handleEnhanceText}
            isLoading={isEnhancingText}
            result={enhancedTextResult}
            onApply={handleApplyEnhancedText}
        />}
         {dayForVideoScript && <VideoScriptModal
            day={dayForVideoScript}
            onClose={() => setDayForVideoScript(null)}
            isLoading={isGeneratingVideoScript}
            result={dayForVideoScript ? videoScripts[dayForVideoScript.day] : null}
            onRegenerate={handleFetchVideoScript}
        />}
        {isReportModalOpen && <ReportModal
            report={performanceReport}
            isLoading={isGeneratingReport}
            onClose={() => setIsReportModalOpen(false)}
            onGenerate={handleGenerateReport}
        />}
        {isIdeaFactoryOpen && <InteractiveIdeaModal
            isOpen={isIdeaFactoryOpen}
            onClose={() => setIsIdeaFactoryOpen(false)}
            onGenerate={handleGenerateInteractiveIdeas}
            isLoading={isGeneratingIdeas}
            ideas={interactiveIdeas}
        />}


         <footer className="text-center mt-12 py-6 border-t border-slate-200">
          <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} FluxioCampaign. Ditenagai oleh Gemini API.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;