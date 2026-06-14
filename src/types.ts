export type InputType = 'log' | 'code' | 'config' | 'cve' | 'policy';

export interface ThreatScenario {
  id: string;
  name: string;
  category: string;
  description: string;
  type: InputType;
  rawInput: string;
  affectedComponent: string;
}

export interface AgentInfo {
  id: string;
  name: string;
  role: string;
  description: string;
  icon: string;
  color: string;
}

export interface AgentExecution {
  agentId: string;
  agentName: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  input: string;
  output: string;
  durationMs?: number;
}

export interface OrchestrationResult {
  inputType: InputType;
  rawInput: string;
  routingOrder: string[];
  executions: AgentExecution[];
  summary: {
    threatDetected: boolean;
    threatSeverity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
    primaryMitigation: string;
    complianceImpact: string;
  };
  synopsis: string; // Combined Executive Directive
}

export interface KnowledgeItem {
  id: string;
  title: string;
  category: 'CVE' | 'Control' | 'TTP' | 'Guide'; // CVE info, ISO/NIST controls, Tactics/Techniques, Patching guide
  description: string;
  standard?: string; // NIST 800-53, ISO 27001, etc.
  remediation: string;
}

export interface GeneratedReport {
  id: string;
  timestamp: string;
  title: string;
  type: 'log' | 'code' | 'config' | 'policy';
  source: string;
  integrity: 'SECURE' | 'VULNERABLE';
  status: 'QUEUED' | 'ANALYZING' | 'COMPLETED' | 'FAILED';
  severity: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  payload: string;
  result?: OrchestrationResult;
}

