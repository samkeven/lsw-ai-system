export type PipelineStep =
  | "download"
  | "extract-audio"
  | "transcribe"
  | "analyze";

export type StepStatus = "start" | "done" | "error";

export interface ProgressEvent {
  type: "progress";
  step: PipelineStep;
  status: StepStatus;
  message: string;
}

export interface ResultEvent {
  type: "result";
  data: AnalysisResult;
}

export interface ErrorEvent {
  type: "error";
  step: PipelineStep | "unknown";
  message: string;
}

export type StreamEvent = ProgressEvent | ResultEvent | ErrorEvent;

export interface AnalysisResult {
  title: string;
  transcript: string;
  hookAnalysis: string;
  rewrite: string;
  lishaowenStyle: string;
}
