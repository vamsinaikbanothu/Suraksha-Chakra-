
export interface DisasterAnalysis {
  alert_type: 'critical' | 'none';
  severity?: string;
  event_detected?: string;
  message?: string;
  instructions?: string;
}

export interface StandardAnalysis {
  code: string;
  status: 'compliant' | 'violation' | 'not_applicable';
  observation: string; // The specific detail found in the file
}

export interface SafetyReportData {
  green?: string[];
  red?: string[];
  mitigations?: string[];
  disaster?: DisasterAnalysis;
  standards_breakdown?: StandardAnalysis[];
  audioUrl?: string; // Blob URL for the voice alert
  error?: string;
}

export interface FileWithPreview {
  file: File;
  preview: string;
}

export interface AppSettings {
  enableDisasterCheck: boolean;
  fastMode: boolean;
}

export enum AppStatus {
  IDLE = 'IDLE',
  READY = 'READY',
  ANALYZING = 'ANALYZING',
  DONE = 'DONE',
  STOPPED = 'STOPPED',
}
