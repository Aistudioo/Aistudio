// FIX: Removed circular/unnecessary import of CampaignFormState.
// The interface is defined in this file, so it doesn't need to be imported.

export interface CampaignFormState {
  brand: string;
  platforms: string;
  goal: string;
  persona: string;
  productUSP: string;
  tone: string;
  period: string;
  constraints: string;
  startDate: string;
}

export interface PainPoint {
  point: string;
  why: string;
}

export interface Trend {
  idea: string;
  why: string;
}

export interface Research {
  pain_points: PainPoint[];
  trends: Trend[];
}

export interface CalendarDay {
  day: number;
  title: string;
  format: string;
  micro_goal: string;
  event_name?: string;
  event_icon?: string;
}

export interface Captions {
  A: string;
  B: string;
  C: string;
}

export interface WeeklyMaterial {
  day: number;
  hook: string;
  captions: Captions;
  cta: string;
  hashtags: string[];
  visual_brief: string;
}

export interface BrandGuidelines {
  do: string[];
  dont: string[];
}

export interface CampaignPlan {
  research: Research;
  calendar_30d: CalendarDay[];
  week1_materials: WeeklyMaterial[];
  brand_guidelines: BrandGuidelines;
}

export interface VisualAnalysisResult {
  toneSuggestion: {
    suggestion: string;
    reasoning: string;
  };
  personaSuggestion: {
    suggestion: string;
    reasoning: string;
  };
  uspSuggestion: {
    suggestion: string;
    reasoning: string;
  };
}

// --- Tipe Baru untuk Asisten Iklan AI ---

export interface AdCopy {
  headline: string;
  body_text: string;
}

export interface AudienceTargeting {
  description: string;
  interests: string[];
  behaviors: string[];
}

export interface AdPackage {
  day: number;
  originalTitle: string;
  adGoal: string;
  targeting: AudienceTargeting;
  ad_copies: {
    A: AdCopy;
    B: AdCopy;
    C: AdCopy;
  };
  visual_brief: string;
  cta_recommendations: string[];
}

// --- Tipe Baru untuk AI Budget Planner ---
export interface BudgetAllocation {
  phase: string;
  allocated_budget: number;
  focus_days: number[];
  rationale: string;
}

export interface BudgetStrategy {
  total_budget: number;
  period: string;
  allocations: BudgetAllocation[];
  summary: string;
}

// --- Tipe Baru untuk AI Campaign Funnel ---
export interface FunnelStageAd {
  day: number;
  originalTitle: string;
  rationale: string;
}

export interface FunnelStage {
  stage_name: 'Top of Funnel (Awareness)' | 'Middle of Funnel (Consideration)' | 'Bottom of Funnel (Conversion)';
  description: string;
  ads: FunnelStageAd[];
}

export interface FunnelStrategy {
  stages: FunnelStage[];
  retargeting_advice: string;
}

// --- Tipe Baru untuk AI A/B Test Designer ---
export type ABTestVariable = 'Audiens' | 'Headline' | 'Visual';

export interface ABTestGroup {
  group_name: string;
  variable_tested: string;
  hypothesis: string;
  targeting_description: string;
  ad_copy: AdCopy;
  visual_brief: string;
}

export interface ABTestPlan {
  test_variable: ABTestVariable;
  primary_goal: string;
  test_duration_suggestion: string;
  test_groups: ABTestGroup[];
}

// --- Tipe Baru untuk AI ROAS & GMV Forecaster ---
export interface ROASScenario {
  scenario_name: string;
  description: string;
  estimated_gmv: number;
  estimated_roas: string;
  strategic_rationale: string;
  budget_allocation_summary: string;
}

export interface ROASForecast {
  scenarios: ROASScenario[];
  summary_recommendation: string;
}

// --- Tipe Baru untuk AI Performance Forecaster & Budget Optimizer ---
export type OptimizationGoal = 'MAX_GMV' | 'TARGET_ROAS' | 'MAX_LEADS' | 'MAX_REACH';

export interface PerformanceCurvePoint {
  spend: number;
  result: number;
}

export interface OptimizedAllocation {
  funnel_stage: 'Awareness' | 'Consideration' | 'Conversion';
  allocated_budget: number;
  focus_days: number[];
}

export interface OptimizedBudgetPlan {
  recommended_total_budget: number;
  allocations: OptimizedAllocation[];
  performance_curve: PerformanceCurvePoint[];
  diminishing_returns_point: PerformanceCurvePoint;
  summary: string;
}

// --- Tipe Baru untuk Fitur 1: Dasbor Kinerja ---
export interface KpiData {
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  clicks: number;
}

export interface PerformanceData {
  [day: number]: KpiData;
}

// --- Tipe Baru untuk Fitur 2: Ruang Kolaborasi & Manajemen Tugas ---
export type TaskStatus = 'To Do' | 'In Progress' | 'Done';

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface Task {
  id: string; // Will be the day number as a string for simplicity
  day: number;
  title: string;
  status: TaskStatus;
  assignee?: string;
  notes?: string;
  comments: Comment[];
}

// --- Tipe Baru untuk Fitur 2: Sutradara AI ---
export interface StoryboardScene {
  scene_number: number;
  duration_seconds: number;
  visual_description: string;
  voiceover_or_text: string;
}

export interface VideoStoryboard {
  title: string;
  target_platform: string;
  target_duration_seconds: number;
  suggested_audio: string;
  scenes: StoryboardScene[];
}

// --- Tipe Baru untuk Fitur 4: Analis Laporan AI ---
export interface PerformanceReportItem {
  day: number;
  title: string;
  format: string;
  analysis: string;
}

export interface PerformanceReport {
  executiveSummary: string;
  topPerformers: PerformanceReportItem[];
  underPerformers: PerformanceReportItem[];
  formatInsights: string;
  strategicRecommendations: string[];
}

// --- Tipe Baru untuk Fitur 6: Pabrik Ide Interaktif ---
export interface PollIdea {
  question: string;
  option_a: string;
  option_b: string;
}

export interface QuizIdea {
  question: string;
  options: string[];
  correct_answer_feedback: string;
}

export interface QAIdea {
  prompt_text: string;
}

export interface InteractiveIdeasResponse {
  polls: PollIdea[];
  quizzes: QuizIdea[];
  qas: QAIdea[];
}