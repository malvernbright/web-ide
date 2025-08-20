export interface CodeSubmission {
  code: string;
  language: 'javascript' | 'python' | 'xml';
}

export interface ExecutionResult {
  output: string;
  error?: string;
}
