
export interface DisasterAnalysis {
  alert_type: 'critical' | 'none';
  severity?: string;
  event_detected?: string;
  message?: string;
  instructions?: string;
}

export interface SafetyReportData {
  green?: string[];
  red?: string[];
  mitigations?: string[];
  disaster?: DisasterAnalysis;
  audioUrl?: string; // Blob URL for the voice alert
  error?: string;
}

export interface FileWithPreview {
  file: File;
  preview: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  READY = 'READY',
  ANALYZING = 'ANALYZING',
  DONE = 'DONE',
  STOPPED = 'STOPPED',
}
