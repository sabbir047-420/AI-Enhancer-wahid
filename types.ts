export interface EnhancementConfig {
  mode: string;
  upscale: string;
  face_restore: boolean;
  model: string;
  priority: string;
  quality_score?: number; // 0-100
  issues?: string[];
}

export interface AnalysisResult {
  config: EnhancementConfig;
  rawAnalysis: string;
}

export enum AppState {
  IDLE,
  ANALYZING,
  READY_TO_ENHANCE,
  ENHANCING,
  COMPLETED,
  ERROR
}

export interface ComparisonState {
  original: string | null;
  enhanced: string | null;
}

// Augment window for the AI Studio key selection
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}
