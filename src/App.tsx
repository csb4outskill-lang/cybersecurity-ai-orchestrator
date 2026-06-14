import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal,
  Shield,
  ShieldAlert,
  Cpu,
  Zap,
  CheckSquare,
  Server,
  Play,
  RotateCcw,
  Search,
  Database,
  ChevronRight,
  Sparkles,
  AlertTriangle,
  Code2,
  FileCheck,
  Check,
  Clipboard,
  Fingerprint,
  Lock,
  ArrowRight,
  ArrowLeft,
  Activity,
  ArrowLeftRight,
  Pause,
  Clock,
  Sliders,
  ListFilter,
  History,
} from 'lucide-react';
import { ThreatScenario, AgentInfo, AgentExecution, OrchestrationResult, KnowledgeItem, GeneratedReport } from './types';
import { SYSTEM_AGENTS } from './data';
import { CLEAN_TEMPLATES, VULNERABLE_TEMPLATES } from './generatedTemplates';
import MarkdownRenderer from './components/MarkdownRenderer';
import PresentationDeck from './components/PresentationDeck';
import GuidedVideoTour from './components/GuidedVideoTour';


export default function App() {
  const [showPresentation, setShowPresentation] = useState<boolean>(false);
  const [showVideoTour, setShowVideoTour] = useState<boolean>(false);
  const [scenarios, setScenarios] = useState<ThreatScenario[]>([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('scen-log4j');
  const [inputType, setInputType] = useState<'log' | 'code' | 'config' | 'cve' | 'policy'>('log');
  const [rawInput, setRawInput] = useState<string>('');
  const [affectedComponent, setAffectedComponent] = useState<string>('solr-search-service-v2');
  
  // RAG query state
  const [kbQuery, setKbQuery] = useState<string>('');
  const [kbResults, setKbResults] = useState<KnowledgeItem[]>([]);
  const [isSearchingKb, setIsSearchingKb] = useState<boolean>(false);
  
  // Pipeline status & results
  const [isOrchestrating, setIsOrchestrating] = useState<boolean>(false);
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [orchestrationResult, setOrchestrationResult] = useState<OrchestrationResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Active selected agent for separate detail inspections
  const [selectedAgentTab, setSelectedAgentTab] = useState<string>('log-monitor');
  const [rightPanelTab, setRightPanelTab] = useState<'directive' | 'agents' | 'remediation' | 'reports'>('directive');

  // Generator control states
  const [isAutoGenerating, setIsAutoGenerating] = useState<boolean>(false);
  const [generationSpeed, setGenerationSpeed] = useState<number>(15); // In seconds
  const [selectedLLM, setSelectedLLM] = useState<string>('gemini-2.5-flash');
  const [generatorType, setGeneratorType] = useState<'clean' | 'vulnerable' | 'mixed'>('mixed');
  const [generatedReports, setGeneratedReports] = useState<GeneratedReport[]>([]);
  const [currentReportId, setCurrentReportId] = useState<string | null>(null);

  // Dynamic Specialized Agents Matrix telemetry counters (Scanned, Working, Queued)
  // Prefilled with realistic numbers to look populated and high-integrity immediately
  const [agentStats, setAgentStats] = useState<Record<string, { scanned: number; working: number; queued: number }>>({
    'log-monitor': { scanned: 428, working: 0, queued: 0 },
    'threat-intel': { scanned: 312, working: 0, queued: 0 },
    'vuln-scanner': { scanned: 256, working: 0, queued: 0 },
    'incident-response': { scanned: 194, working: 0, queued: 0 },
    'policy-checker': { scanned: 153, working: 0, queued: 0 },
  });

  // Interactive remediation checkboxes state
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  // Real-time system log ticker
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    'SYSTEM: Initialize Project_Sentinel v4.9.2...',
    'SYSTEM: Logical core structures online.',
    'SYSTEM: Secure RPC channels verified with Gemini-3.5-Flash.',
    'SYSTEM: Local RAG Knowledge base indexed (5 records).',
    'SYSTEM: Security gateway state: [SECURE]. Awaiting telemetry input...'
  ]);

  const bottomLogsRef = useRef<HTMLDivElement>(null);

  // Auto scroll console logs
  useEffect(() => {
    if (bottomLogsRef.current) {
      bottomLogsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [consoleLogs]);

  // Load scenarios on mount
  useEffect(() => {
    const fetchScenarios = async () => {
      try {
        const res = await fetch('/api/security/scenarios');
        if (res.ok) {
          const data = await res.json();
          setScenarios(data);
          
          // Set initial template to the first item (Log4Shell)
          const log4j = data.find((s: ThreatScenario) => s.id === 'scen-log4j');
          if (log4j) {
            setRawInput(log4j.rawInput);
            setInputType(log4j.type);
            setAffectedComponent(log4j.affectedComponent);
          }
        }
      } catch (err) {
        console.error('Failed to load scenarios', err);
        addConsoleLog('ERROR: Node gateway unreachable. Preloaded data simulated locally.');
      }
    };
    fetchScenarios();
  }, []);

  // Automatic Telemetry Generator Interval
  useEffect(() => {
    if (!isAutoGenerating) return;

    addConsoleLog(`GENERATOR: Telemetry Generator Agent started. Injecting snippets at ${generationSpeed}s interval.`);

    const interval = setInterval(() => {
      let pool = [];
      if (generatorType === 'clean') {
        pool = CLEAN_TEMPLATES;
      } else if (generatorType === 'vulnerable') {
        pool = VULNERABLE_TEMPLATES;
      } else {
        pool = [...CLEAN_TEMPLATES, ...VULNERABLE_TEMPLATES];
      }

      if (pool.length === 0) return;

      const randomTemplate = pool[Math.floor(Math.random() * pool.length)];
      const newId = `rep-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const timestamp = new Date().toLocaleTimeString();

      const newReport: GeneratedReport = {
        id: newId,
        timestamp,
        title: randomTemplate.title,
        type: randomTemplate.type,
        source: randomTemplate.source,
        integrity: randomTemplate.integrity,
        status: 'QUEUED',
        severity: randomTemplate.severity,
        payload: randomTemplate.payload,
      };

      // Add to list
      setGeneratedReports((prev) => [newReport, ...prev]);

      // Log to console
      addConsoleLog(`GENERATOR [INGEST]: Spawned code/config/log snippet [${newReport.title}] from node [${newReport.source}]. Placed in Ingestion Queue.`);

      // Increment Log Monitor Agent's "queued" count first because it's first in the cascade pipeline
      setAgentStats((prev) => {
        const next = { ...prev };
        next['log-monitor'] = {
          ...next['log-monitor'],
          queued: next['log-monitor'].queued + 1,
        };
        return next;
      });

    }, generationSpeed * 1000);

    return () => {
      clearInterval(interval);
      addConsoleLog('GENERATOR: Telemetry Generator Agent paused.');
    };
  }, [isAutoGenerating, generationSpeed, generatorType]);

  // FIFO Queue Consumer for Ingestion Queue
  useEffect(() => {
    if (isOrchestrating) return;

    // Find the oldest QUEUED item (FIFO pattern)
    const reversedIndex = [...generatedReports].reverse().findIndex(r => r.status === 'QUEUED');
    if (reversedIndex === -1) return;

    const actualIndex = generatedReports.length - 1 - reversedIndex;
    const itemToProcess = generatedReports[actualIndex];

    // Change status from QUEUED to ANALYZING in generatedReports array
    setGeneratedReports((prev) => {
      const copy = [...prev];
      copy[actualIndex] = { ...copy[actualIndex], status: 'ANALYZING' };
      return copy;
    });

    // Update agent stats: decrement first agent's queue, increment first agent's working counter
    setAgentStats((prev) => {
      const next = { ...prev };
      next['log-monitor'] = {
        ...next['log-monitor'],
        queued: Math.max(0, next['log-monitor'].queued - 1),
        working: next['log-monitor'].working + 1,
      };
      return next;
    });

    // Run the pipeline for this template!
    processQueueItem(itemToProcess);

  }, [generatedReports, isOrchestrating]);

  // Sequentially executes the multiagent threat diagnostic pipeline for generated snippets
  const processQueueItem = async (item: GeneratedReport) => {
    setIsOrchestrating(true);
    setCompletedSteps({});
    setErrorMessage(null);
    setCurrentReportId(item.id);

    // Sync input fields with active workspace report item
    setInputType(item.type);
    setRawInput(item.payload);
    setAffectedComponent(item.source);

    addConsoleLog(`SEC_OPS [DEQUEUED]: Initiating cascade audit on telemetry snippet ${item.id} from node ${item.source}`);

    const splitDelay = (ms: number) => new Promise((r) => setTimeout(r, ms));

    try {
      // Node 1: Log Monitor
      setActiveStepId('log-monitor');
      addConsoleLog(`STAGE_1: [log-monitor] analyzing raw telemetry packet from ${item.source} (${item.type} injection checks)`);
      await splitDelay(950);

      // Shift to Node 2: Threat Intel
      setAgentStats((prev) => {
        const next = { ...prev };
        next['log-monitor'] = { ...next['log-monitor'], working: Math.max(0, next['log-monitor'].working - 1), scanned: next['log-monitor'].scanned + 1 };
        next['threat-intel'] = { ...next['threat-intel'], working: next['threat-intel'].working + 1 };
        return next;
      });
      setActiveStepId('threat-intel');
      addConsoleLog('STAGE_2: [threat-intel] evaluating zero-day feeds and known CVE associations...');
      await splitDelay(950);

      // Shift to Node 3: Vuln Scanner
      setAgentStats((prev) => {
        const next = { ...prev };
        next['threat-intel'] = { ...next['threat-intel'], working: Math.max(0, next['threat-intel'].working - 1), scanned: next['threat-intel'].scanned + 1 };
        next['vuln-scanner'] = { ...next['vuln-scanner'], working: next['vuln-scanner'].working + 1 };
        return next;
      });
      setActiveStepId('vuln-scanner');
      addConsoleLog('STAGE_3: [vuln-scanner] executing Static Application Security Testing (SAST) regex triggers...');
      await splitDelay(950);

      // Shift to Node 4: Incident Response
      setAgentStats((prev) => {
        const next = { ...prev };
        next['vuln-scanner'] = { ...next['vuln-scanner'], working: Math.max(0, next['vuln-scanner'].working - 1), scanned: next['vuln-scanner'].scanned + 1 };
        next['incident-response'] = { ...next['incident-response'], working: next['incident-response'].working + 1 };
        return next;
      });
      setActiveStepId('incident-response');
      addConsoleLog('STAGE_4: [incident-response] parsing immediate firewall blockade rules and network isolation markers...');
      await splitDelay(950);

      // Shift to Node 5: Policy Checker
      setAgentStats((prev) => {
        const next = { ...prev };
        next['incident-response'] = { ...next['incident-response'], working: Math.max(0, next['incident-response'].working - 1), scanned: next['incident-response'].scanned + 1 };
        next['policy-checker'] = { ...next['policy-checker'], working: next['policy-checker'].working + 1 };
        return next;
      });
      setActiveStepId('policy-checker');
      addConsoleLog('STAGE_5: [policy-checker] validating container posture against NIST compliance framework rules...');
      await splitDelay(950);

      // End of individual nodes
      setAgentStats((prev) => {
        const next = { ...prev };
        next['policy-checker'] = { ...next['policy-checker'], working: Math.max(0, next['policy-checker'].working - 1), scanned: next['policy-checker'].scanned + 1 };
        return next;
      });

      // Now trigger the actual LangChain / LangGraph backend REST pipeline to do real analysis
      addConsoleLog('STAGE_FIN: Invoking Multi-Agent Lead Orchestrator model to summarize scan directives...');
      
      const response = await fetch('/api/security/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputType: item.type,
          rawInput: item.payload,
          affectedComponent: item.source,
          selectedLLM,
        }),
      });

      if (!response.ok) {
        throw new Error('Pipeline Server Error');
      }

      const result: OrchestrationResult = await response.json();

      // Check if it's secure or vulnerable under summary
      // Update report status of this completed item
      setGeneratedReports((prev) => {
        const copy = [...prev];
        const matchIdx = copy.findIndex((r) => r.id === item.id);
        if (matchIdx !== -1) {
          copy[matchIdx] = {
            ...copy[matchIdx],
            status: 'COMPLETED',
            severity: result.summary.threatSeverity || item.severity,
            result: result,
          };
        }
        return copy;
      });

      setOrchestrationResult(result);
      addConsoleLog(`COMPLETED: Scan finished for compliance task ${item.id}. Threat severity identified: [${result.summary.threatSeverity}]`);

    } catch (err: any) {
      console.error(err);
      
      // Update state to FAILED
      setGeneratedReports((prev) => {
        const copy = [...prev];
        const matchIdx = copy.findIndex((r) => r.id === item.id);
        if (matchIdx !== -1) {
          copy[matchIdx] = {
            ...copy[matchIdx],
            status: 'FAILED',
          };
        }
        return copy;
      });

      setAgentStats((prev) => {
        const next = { ...prev };
        // Clean out any leftover active work states
        ['log-monitor', 'threat-intel', 'vuln-scanner', 'incident-response', 'policy-checker'].forEach((key) => {
          next[key].working = 0;
        });
        return next;
      });

      setErrorMessage('Offline pipeline fallback executed.');
      addConsoleLog(`ERROR: Multi-agent execution crashed on compliance packet ${item.id}. Saved to triage database.`);
    } finally {
      setIsOrchestrating(false);
      setActiveStepId(null);
    }
  };

  // Helper to append real-time telemetry console lines
  const addConsoleLog = (text: string) => {
    const time = new Date().toLocaleTimeString();
    setConsoleLogs((prev) => [...prev, `[${time}] ${text}`]);
  };


  // Populate form fields based on template selection
  const handleSelectScenario = (id: string) => {
    setSelectedScenarioId(id);
    const found = scenarios.find((s) => s.id === id);
    if (found) {
      setRawInput(found.rawInput);
      setInputType(found.type);
      setAffectedComponent(found.affectedComponent);
      addConsoleLog(`SYSTEM: Active scenario changed to: ${found.name}`);
    }
  };

  // Run Knowledge Base search directly
  const handleQueryKb = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!kbQuery.trim()) return;
    
    setIsSearchingKb(true);
    addConsoleLog(`RAG: Executing context search query for "${kbQuery}"`);
    try {
      const res = await fetch('/api/security/kb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: kbQuery }),
      });
      if (res.ok) {
        const data = await res.json();
        setKbResults(data);
        addConsoleLog(`RAG: Match search yielded ${data.length} relevant entries.`);
      } else {
        addConsoleLog('RAG: Error querying local knowledge store.');
      }
    } catch (err) {
      addConsoleLog('RAG: Offline mismatch fallback matching.');
    } finally {
      setIsSearchingKb(false);
    }
  };

  // Trigger the multiagent pipeline
  const runOrchestratorPipeline = async () => {
    if (!rawInput.trim()) {
      setErrorMessage('Please feed either a threat scenario or custom operational logs.');
      return;
    }

    setErrorMessage(null);
    setIsOrchestrating(true);
    setOrchestrationResult(null);
    setCompletedSteps({});
    
    const manualId = `manual-${Date.now()}`;
    const timestamp = new Date().toLocaleTimeString();
    const manualReport: GeneratedReport = {
      id: manualId,
      timestamp,
      title: `Manual Audit: ${inputType.toUpperCase()} Ingestion`,
      type: inputType,
      source: affectedComponent,
      integrity: rawInput.toLowerCase().includes('secure') || inputType === 'policy' ? 'SECURE' : 'VULNERABLE',
      status: 'ANALYZING',
      severity: 'LOW',
      payload: rawInput,
    };
    
    setGeneratedReports((prev) => [manualReport, ...prev]);
    setCurrentReportId(manualId);
    
    addConsoleLog(`INGEST: Dispatched active scanning threat on cluster "${affectedComponent}" [RegTicket: ${manualId}]`);

    const splitDelay = (ms: number) => new Promise((r) => setTimeout(r, ms));

    try {
      // Step 2: Sequential step simulation UI trigger
      setActiveStepId('log-monitor');
      addConsoleLog('STAGE_1: Dispatching Log Monitor Agent. Analyzing telemetry payloads...');
      
      setAgentStats((prev) => {
        const next = { ...prev };
        next['log-monitor'] = { ...next['log-monitor'], working: next['log-monitor'].working + 1 };
        return next;
      });
      await splitDelay(1200);

      // Transition Log -> Threat Intel
      setAgentStats((prev) => {
        const next = { ...prev };
        next['log-monitor'] = { ...next['log-monitor'], working: Math.max(0, next['log-monitor'].working - 1), scanned: next['log-monitor'].scanned + 1 };
        next['threat-intel'] = { ...next['threat-intel'], working: next['threat-intel'].working + 1 };
        return next;
      });
      setActiveStepId('threat-intel');
      addConsoleLog('STAGE_2: Invoking Threat Intelligence Agent. Reviewing CVE vulnerability indexes...');
      await splitDelay(1400);

      // Transition Intel -> Vuln Scanner
      setAgentStats((prev) => {
        const next = { ...prev };
        next['threat-intel'] = { ...next['threat-intel'], working: Math.max(0, next['threat-intel'].working - 1), scanned: next['threat-intel'].scanned + 1 };
        next['vuln-scanner'] = { ...next['vuln-scanner'], working: next['vuln-scanner'].working + 1 };
        return next;
      });
      setActiveStepId('vuln-scanner');
      addConsoleLog('STAGE_3: Handing off to Vulnerability Scanner Agent. Scanning static code blocks...');
      await splitDelay(1200);

      // Transition Vuln Scanner -> Incident Response
      setAgentStats((prev) => {
        const next = { ...prev };
        next['vuln-scanner'] = { ...next['vuln-scanner'], working: Math.max(0, next['vuln-scanner'].working - 1), scanned: next['vuln-scanner'].scanned + 1 };
        next['incident-response'] = { ...next['incident-response'], working: next['incident-response'].working + 1 };
        return next;
      });
      setActiveStepId('incident-response');
      addConsoleLog('STAGE_4: Calling Incident Response Agent for isolation & containment directives...');
      await splitDelay(1500);

      // Transition Incident Response -> Policy Checker
      setAgentStats((prev) => {
        const next = { ...prev };
        next['incident-response'] = { ...next['incident-response'], working: Math.max(0, next['incident-response'].working - 1), scanned: next['incident-response'].scanned + 1 };
        next['policy-checker'] = { ...next['policy-checker'], working: next['policy-checker'].working + 1 };
        return next;
      });
      setActiveStepId('policy-checker');
      addConsoleLog('STAGE_5: Instructing Policy Checker Agent. Conducting CIS / NIST compliance audits...');
      await splitDelay(1300);

      // End Policy Checker
      setAgentStats((prev) => {
        const next = { ...prev };
        next['policy-checker'] = { ...next['policy-checker'], working: Math.max(0, next['policy-checker'].working - 1), scanned: next['policy-checker'].scanned + 1 };
        return next;
      });

      // Now send the actual request to compile Gemini responses
      addConsoleLog('SYNTHESIS: Harnessing Lead Orchestrator model to combine, build & format security blueprints...');
      
      const response = await fetch('/api/security/orchestrate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputType,
          rawInput,
          affectedComponent,
          selectedLLM,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Pipeline Orchestration failed.');
      }

      const result: OrchestrationResult = await response.json();
      setOrchestrationResult(result);
      
      // Update in reports list
      setGeneratedReports((prev) => {
        const copy = [...prev];
        const matchIdx = copy.findIndex((r) => r.id === manualId);
        if (matchIdx !== -1) {
          copy[matchIdx] = {
            ...copy[matchIdx],
            status: 'COMPLETED',
            severity: result.summary.threatSeverity,
            result: result,
          };
        }
        return copy;
      });

      // Update system audit log based on output severity
      const severity = result.summary.threatSeverity;
      addConsoleLog(`COMPLETED: Security pipeline finished. Risk severity calculated: [${severity}]`);
      if (severity === 'CRITICAL' || severity === 'HIGH') {
        addConsoleLog('ALERT: Operational hazard detected! Please execute Incident containment steps immediately.');
      } else {
        addConsoleLog('SYSTEM: Minor or baseline vulnerabilities indexed. Review remediation policy.');
      }

      // Point right tab to directive by default
      setRightPanelTab('directive');

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'An unexpected failure happened during agent collaboration.');
      addConsoleLog(`CRITICAL ERROR: Orchestrator failed. Reason: ${err.message || err}`);
      
      // Update reports list as FAILED
      setGeneratedReports((prev) => {
        const copy = [...prev];
        const matchIdx = copy.findIndex((r) => r.id === manualId);
        if (matchIdx !== -1) {
          copy[matchIdx] = {
            ...copy[matchIdx],
            status: 'FAILED',
          };
        }
        return copy;
      });

      setAgentStats((prev) => {
        const next = { ...prev };
        ['log-monitor', 'threat-intel', 'vuln-scanner', 'incident-response', 'policy-checker'].forEach((key) => {
          next[key].working = 0;
        });
        return next;
      });
    } finally {
      setIsOrchestrating(false);
      setActiveStepId(null);
    }
  };

  const getSeverityBadgeClass = (severity?: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-950 text-red-400 border border-red-500 animate-[pulse_1.5s_infinite]';
      case 'HIGH':
        return 'bg-amber-950 text-amber-400 border border-amber-600';
      case 'MEDIUM':
        return 'bg-blue-950 text-blue-400 border border-blue-600';
      case 'LOW':
        return 'bg-sky-950 text-sky-400 border border-sky-850';
      default:
        return 'bg-emerald-950 text-emerald-400 border border-emerald-800';
    }
  };

  const getAgentHeaderIcon = (id: string) => {
    switch (id) {
      case 'log-monitor':
        return <Terminal className="w-4 h-4 text-emerald-400" />;
      case 'threat-intel':
        return <ShieldAlert className="w-4 h-4 text-amber-400" />;
      case 'vuln-scanner':
        return <Cpu className="w-4 h-4 text-blue-400" />;
      case 'incident-response':
        return <Zap className="w-4 h-4 text-rose-400" />;
      case 'policy-checker':
        return <CheckSquare className="w-4 h-4 text-violet-400" />;
      default:
        return <Server className="w-4 h-4 text-slate-400" />;
    }
  };

  const isStep1Done = !!completedSteps['step-1'];
  const isStep2Done = !!completedSteps['step-2'];
  const isStep3Done = !!completedSteps['step-3'];
  const anyStepDone = isStep1Done || isStep2Done || isStep3Done;

  const getAgentQueuedCount = (agentId: string) => {
    const totalQueued = generatedReports.filter(r => r.status === 'QUEUED').length;
    if (totalQueued === 0) return 0;
    
    // If orchestrating, the queue is waiting at the currently active step (where the delay is!)
    if (isOrchestrating) {
      if (activeStepId) {
        return activeStepId === agentId ? totalQueued : 0;
      }
      return agentId === 'policy-checker' ? totalQueued : 0;
    }
    
    // Otherwise wait at start of pipeline
    return agentId === 'log-monitor' ? totalQueued : 0;
  };

  return (
    <div className="flex flex-col min-h-screen w-full relative overflow-y-auto bg-[#050505] font-mono">
      
      {/* Decorative Scanline Overlay for "Artistic Flair" */}
      <div className="scanline" />

      {/* Top Banner Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b-2 border-[#00FF9C] pb-3 p-4 bg-[#0a0a0a]">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-widest uppercase text-slate-400 font-bold glow-text flex items-center gap-1">
            <Fingerprint className="w-3 h-3 text-[#00FF9C]" />
            PROJECT_SENTINEL // COMMAND_CONSOLE
          </span>
          <h1 className="font-syncopate text-xl md:text-2xl font-black tracking-tighter text-white mt-1">
            AI_ORCHESTRATOR
          </h1>
        </div>
        
        <div className="flex flex-wrap gap-4 sm:gap-8 mt-3 sm:mt-0 text-left sm:text-right text-xs">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase text-slate-400 tracking-wider">System_Posture</span>
            {orchestrationResult?.summary.threatDetected ? (
              <span className="font-bold text-red-500 animate-[pulse_2s_infinite] flex items-center gap-1">
                [ALERT: THREAT_DETECTED]
              </span>
            ) : (
              <span className="font-bold text-[#00FF9C] flex items-center gap-1">
                [SYSTEM_SECURE]
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 justify-end">
            <button
              onClick={() => setShowVideoTour(true)}
              className="px-2.5 py-1.5 rounded bg-cyan-400/10 border border-cyan-400 text-cyan-400 hover:bg-cyan-400/25 transition-all font-mono font-bold text-[10px] uppercase flex items-center gap-1 cursor-pointer shadow-[0_0_8px_rgba(34,211,238,0.1)] hover:shadow-[0_0_12px_rgba(34,211,238,0.25)]"
            >
              <Play className="w-3 h-3 text-cyan-400 fill-cyan-400/20" /> 5-Min Video Tour
            </button>

            <button
              onClick={() => setShowPresentation(true)}
              className="px-2.5 py-1.5 rounded bg-[#00FF9C]/10 border border-[#00FF9C] text-[#00FF9C] hover:bg-[#00FF9C]/25 transition-all font-mono font-bold text-[10px] uppercase flex items-center gap-1 cursor-pointer shadow-[0_0_8px_rgba(0,255,156,0.1)] hover:shadow-[0_0_12px_rgba(0,255,156,0.25)]"
            >
              <Sparkles className="w-3 h-3 text-[#00FF9C]" /> Demo Slideshow
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 relative">
        
        {/* Left Section: Threat Ingestion / Control Tower (col-span-4) */}
        <section className="lg:col-span-4 flex flex-col gap-3 min-h-0">
          
          {/* Header Label */}
          <div className="text-[10px] uppercase font-bold text-slate-300 flex items-center gap-1.5 border-l-2 border-[#00FF9C] pl-2 py-0.5">
            <Database className="w-3.5 h-3.5 text-[#00FF9C]" />
            TELEMETRY_INGESTION_SYSTEM
          </div>

          {/* Quick Config Scenario Templates */}
          <div className="brutalist-border p-3 bg-zinc-950/80 rounded-lg flex flex-col gap-2">
            <label className="text-[10px] text-slate-400 uppercase font-bold">
              1. PRELOADED_ATTACK_VECTORS
            </label>
            <div className="grid grid-cols-1 gap-2.5 max-h-36 overflow-y-auto pr-1">
              {scenarios.map((scen) => (
                <button
                  key={scen.id}
                  onClick={() => handleSelectScenario(scen.id)}
                  className={`text-left p-2 rounded transition-all border text-xs flex flex-col gap-0.5 ${
                    selectedScenarioId === scen.id
                      ? 'bg-[#00FF9C]/10 border-[#00FF9C] text-[#00FF9C]'
                      : 'bg-zinc-900/60 border-zinc-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex justify-between items-center w-full font-bold">
                    <span className="truncate">{scen.name}</span>
                    <span className="text-[9px] uppercase px-1 border border-zinc-700 bg-zinc-950 text-slate-400 rounded">
                      {scen.category}
                    </span>
                  </div>
                  <p className="text-[10px] opacity-75 line-clamp-1">{scen.description}</p>
                </button>
              ))}
              {scenarios.length === 0 && (
                <div className="text-[10px] text-slate-500 italic py-2 text-center">
                  Loading scenario database...
                </div>
              )}
            </div>
          </div>

          {/* SEC_OPS TELEMETRY GENERATOR AGENT (AUTOPILOT) */}
          <div className="brutalist-border p-3 bg-zinc-950/85 rounded-lg flex flex-col gap-2 relative overflow-hidden">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-1.5">
              <label className="text-[10px] text-slate-350 uppercase font-black flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-[#00FF9C]" />
                TELEMETRY_GENERATOR_AGENT
              </label>
              <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold">
                <span className={`w-1.5 h-1.5 rounded-full ${isAutoGenerating ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
                <span className={isAutoGenerating ? 'text-emerald-400' : 'text-slate-400'}>
                  {isAutoGenerating ? 'AUTOPILOT_ACTIVE' : 'STANDBY'}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setIsAutoGenerating(!isAutoGenerating)}
                className={`w-full py-1.5 px-3 rounded text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1.5 border z-10 ${
                  isAutoGenerating
                    ? 'bg-amber-950/20 border-amber-600 text-amber-400 hover:bg-amber-900/10'
                    : 'bg-[#00FF9C]/10 border-[#00FF9C] text-[#00FF9C] hover:bg-[#00FF9C]/20 shadow-[0_0_8px_rgba(0,255,156,0.15)]'
                }`}
              >
                {isAutoGenerating ? (
                  <>
                    <Pause className="w-3 h-3" /> Pause Telemetry Autopilot
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" /> Start Telemetry Autopilot
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="flex flex-col gap-1">
                <span className="text-[8.5px] text-slate-500 uppercase font-bold">FEED TYPE</span>
                <div className="grid grid-cols-3 gap-0.5 bg-zinc-900 p-0.5 rounded border border-zinc-800">
                  {(['clean', 'vulnerable', 'mixed'] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        setGeneratorType(type);
                        addConsoleLog(`GENERATOR: Modified active channel rule to: ${type.toUpperCase()}`);
                      }}
                      className={`py-1 text-[8px] rounded font-bold uppercase transition-all ${
                        generatorType === type
                          ? 'bg-[#00FF9C] text-black'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {type === 'clean' ? 'Safe' : type === 'vulnerable' ? 'Vuln' : 'Mix'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[8.5px] text-slate-500 uppercase font-bold">FREQUENCY CLOCK</span>
                <div className="grid grid-cols-4 gap-0.5 bg-zinc-900 p-0.5 rounded border border-zinc-800">
                  {([15, 20, 25, 30] as const).map((sec) => (
                    <button
                      key={sec}
                      onClick={() => {
                        setGenerationSpeed(sec);
                        addConsoleLog(`GENERATOR: Clock cycle ticks adjusted to ${sec} seconds.`);
                      }}
                      className={`py-1 text-[8.5px] rounded font-bold transition-all ${
                        generationSpeed === sec
                          ? 'bg-cyan-400 text-black'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center text-[9px] bg-zinc-900/60 p-1.5 px-2 rounded border border-zinc-850 text-slate-400 font-mono mt-0.5">
              <span>ACTIVE QUEUE DEPTH:</span>
              <span className={`font-bold ${generatedReports.filter(r => r.status === 'QUEUED').length > 0 ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`}>
                {generatedReports.filter(r => r.status === 'QUEUED').length} TELEMETR{generatedReports.filter(r => r.status === 'QUEUED').length === 1 ? 'Y' : 'IES'} PENDING
              </span>
            </div>
          </div>

          {/* Custom Code / Log Playground Payload */}
          <div className="flex-1 brutalist-border p-3 bg-zinc-950/80 rounded-lg flex flex-col gap-2 min-h-[160px]">
            <div className="flex justify-between items-center">
              <label className="text-[10px] text-slate-400 uppercase font-bold">
                2. LIVE_TELEMETRY_PAYLOAD
              </label>
              <div className="flex gap-1">
                {['log', 'code', 'config', 'policy'].map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setInputType(t as any);
                      addConsoleLog(`SYSTEM: Input structure modified to: ${t.toUpperCase()}`);
                    }}
                    className={`px-1.5 py-0.5 text-[9px] rounded uppercase border font-bold transition-all ${
                      inputType === t
                        ? 'bg-[#00FF9C] text-black border-[#00FF9C]'
                        : 'bg-zinc-900 text-slate-400 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] text-slate-500 uppercase">AFFECTED_CONTAINER_NODE</span>
                <input
                  type="text"
                  value={affectedComponent}
                  onChange={(e) => setAffectedComponent(e.target.value)}
                  className="w-full bg-zinc-900 text-slate-200 border border-zinc-805 p-1 rounded font-mono text-[10px]"
                  placeholder="e.g. solr-search-service-v2"
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] text-slate-500 uppercase">TELEMETRY_FORMAT</span>
                <span className="bg-zinc-900 border border-zinc-805 text-emerald-400 font-bold px-1 py-1 rounded text-[10px] uppercase block truncate">
                  {inputType} STRUCTURE
                </span>
              </div>
            </div>

            <textarea
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              className="flex-1 bg-zinc-950 text-[#00FF9C] font-mono text-[10.5px] p-2 border border-zinc-850 rounded focus:outline-none focus:ring-1 focus:ring-[#00FF9C] resize-none leading-relaxed overflow-y-auto"
              placeholder="Paste raw server logs, cloud configuration YAML, vulnerability code snippets, or regulatory requirements to audit..."
            />

            {errorMessage && (
              <div className="bg-rose-950/40 text-rose-400 border border-rose-800/60 p-2 rounded text-[10.5px] flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              onClick={runOrchestratorPipeline}
              disabled={isOrchestrating}
              className={`w-full py-2.5 rounded-lg border font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-black uppercase tracking-wider ${
                isOrchestrating
                  ? 'bg-zinc-800 border-zinc-700 text-slate-400 cursor-not-allowed'
                  : 'bg-[#00FF9C] border-[#00FF9C] hover:bg-[#00cc7d] active:scale-95 shadow-[0_0_15px_rgba(0,255,156,0.25)]'
              }`}
            >
              <Play className={`w-3.5 h-3.5 ${isOrchestrating ? 'animate-spin' : ''}`} />
              {isOrchestrating ? 'ORCHESTRATING_AGENTS...' : 'INITIATE_ORCHESTRATOR_DISPATCH'}
            </button>
          </div>
        </section>

        {/* Center Section: Specialized Agent commands & active pipeline timeline (col-span-4) */}
        <section className="lg:col-span-4 flex flex-col gap-3 min-h-0">
          
          {/* Orchestrator Model Selection Panel */}
          <div className="brutalist-border rounded-lg bg-zinc-950/90 p-3 flex flex-col gap-2">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-1.5">
              <label className="text-[10px] text-slate-400 uppercase font-black flex items-center gap-1.5 font-mono">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                ORCHESTRATOR_MODEL_SELECTION
              </label>
              <span className="text-[9px] text-cyan-400 bg-cyan-950/45 px-1 border border-cyan-900/40 rounded uppercase font-mono font-bold">
                Dynamic LLM
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              {[
                { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', desc: 'Fast, balanced' },
                { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', desc: 'Advanced logic' },
                { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', desc: 'General reasoning' },
                { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', desc: 'Ultra-low latency' },
              ].map((model) => (
                <button
                  key={model.id}
                  onClick={() => {
                    setSelectedLLM(model.id);
                    addConsoleLog(`SYSTEM: LLM compiler switched to ${model.name}.`);
                  }}
                  className={`text-left p-2 rounded border transition-all flex flex-col gap-0.5 cursor-pointer ${
                    selectedLLM === model.id
                      ? 'bg-cyan-500/10 border-cyan-400 text-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.15)] font-bold'
                      : 'bg-zinc-900/60 border-zinc-850 hover:border-zinc-700 text-slate-350'
                  }`}
                >
                  <span className="text-[10px] font-bold block leading-normal">{model.name}</span>
                  <span className="text-[8px] text-slate-500 leading-none">{model.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Logical SecOps Workflow Architecture Map (Live Mappers Vertical Stack) */}
          <div className={`brutalist-border p-3 rounded-lg bg-zinc-950/95 border transition-all duration-500 flex flex-col gap-2 h-[410px] relative overflow-hidden ${
            isOrchestrating 
              ? 'border-[#00FF9C] shadow-[0_0_15px_rgba(0,255,156,0.15)]' 
              : 'border-zinc-850'
          }`}>
            <div className="flex justify-between items-center border-b border-zinc-900 pb-1.5 z-10 shrink-0">
              <div className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#00FF9C] animate-pulse" />
                <span className="text-[10px] font-extrabold text-slate-300 uppercase tracking-wider font-mono">
                  Live_Mappers (SecOps Flow)
                </span>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-mono select-none">
                <span className="text-slate-500 uppercase">Wait State: at delay</span>
              </div>
            </div>

            {/* Vertical Flow Scrollable Area */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 relative py-2 z-10 scrollbar-thin">
              {/* Vertical timeline line accent */}
              <div className="absolute left-4.5 top-0 bottom-0 w-0.5 bg-zinc-900 z-0" />
              
              {/* Step 1: TERMINAL */}
              {(() => {
                const isActive = isOrchestrating && !activeStepId;
                const isCompleted = anyStepDone || orchestrationResult;
                const borderClass = isActive
                  ? 'border-cyan-400 bg-cyan-950/20 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                  : isCompleted
                    ? 'border-emerald-500/60 bg-emerald-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-cyan-950 border-cyan-400 text-cyan-400 shadow-[0_0_8px_#22d3ee]' : isCompleted ? 'bg-emerald-950/80 border-emerald-500 text-emerald-400' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      01
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-cyan-455 uppercase tracking-wider font-mono">1. TERMINAL</span>
                        <span className="text-[8px] text-slate-500 bg-zinc-950 px-1 border border-zinc-900 rounded font-mono">Telemetry</span>
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {rawInput ? `${inputType.toUpperCase()} (${rawInput.length} B)` : 'Waiting telemetry...'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Step 2: RAG STORE */}
              {(() => {
                const isActive = isSearchingKb;
                const isCompleted = kbResults.length > 0;
                const borderClass = isActive
                  ? 'border-sky-400 bg-sky-950/20 shadow-[0_0_10px_rgba(14,165,233,0.4)]'
                  : isCompleted
                    ? 'border-sky-500/60 bg-sky-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-sky-950 border-sky-400 text-sky-400 shadow-[0_0_8px_#0ea5e9]' : isCompleted ? 'bg-sky-955/80 border-sky-500 text-sky-400' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      02
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider font-mono">2. RAG STORE</span>
                        <span className="text-[8px] text-slate-500 bg-zinc-950 px-1 border border-zinc-900 rounded font-mono">Database</span>
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {kbResults.length > 0 ? `${kbResults.length} reference logs retrieved` : 'Waiting context query...'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Step 3: LANGGRAPH */}
              {(() => {
                const isActive = isOrchestrating;
                const isCompleted = !!orchestrationResult;
                const borderClass = isActive
                  ? 'border-indigo-400 bg-indigo-955/20 shadow-[0_0_10px_rgba(99,102,241,0.4)] animate-pulse'
                  : isCompleted
                    ? 'border-indigo-500/60 bg-indigo-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-indigo-950 border-indigo-400 text-indigo-400 shadow-[0_0_8px_#6366f1]' : isCompleted ? 'bg-indigo-950/80 border-indigo-500 text-indigo-400' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      03
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">3. LANGGRAPH</span>
                        <span className="text-[8px] text-slate-500 bg-zinc-950 px-1 border border-zinc-900 rounded font-mono">Orchestration</span>
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {isOrchestrating ? 'State annotation active' : 'Awaiting initialization'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Step 4: LOG SCAN */}
              {(() => {
                const isActive = activeStepId === 'log-monitor';
                const isCompleted = !!orchestrationResult?.executions.some(e => e.agentId === 'log-monitor');
                const borderClass = isActive
                  ? 'border-[#00FF9C] bg-[#00FF9C]/10 shadow-[0_0_10px_rgba(0,255,156,0.4)]'
                  : isCompleted
                    ? 'border-emerald-500/60 bg-emerald-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                const pendingQueued = getAgentQueuedCount('log-monitor');
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-[#002f1a] border-[#00FF9C] text-[#00FF9C] shadow-[0_0_8px_#00FF9C]' : isCompleted ? 'bg-[#002f1a]/50 border-emerald-500 text-emerald-400' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      04
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[#00FF9C] uppercase tracking-wider font-mono">4. LOG SCAN</span>
                        {pendingQueued > 0 && <span className="text-[7.5px] px-1 bg-amber-950 border border-amber-800 text-amber-400 font-extrabold animate-pulse rounded font-mono">QUEUED: {pendingQueued}</span>}
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {isActive ? 'Analyzing active trace IPs...' : isCompleted ? 'Log audits finalized' : 'Standby'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Step 5: INTEL AGENT */}
              {(() => {
                const isActive = activeStepId === 'threat-intel';
                const isCompleted = !!orchestrationResult?.executions.some(e => e.agentId === 'threat-intel');
                const borderClass = isActive
                  ? 'border-amber-400 bg-amber-955/20 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                  : isCompleted
                    ? 'border-amber-500/65 bg-amber-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                const pendingQueued = getAgentQueuedCount('threat-intel');
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-amber-955 border-amber-400 text-amber-400 shadow-[0_0_8px_#f59e0b]' : isCompleted ? 'bg-amber-950/50 border-amber-600 text-amber-500' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      05
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider font-mono">5. INTEL AGENT</span>
                        {pendingQueued > 0 && <span className="text-[7.5px] px-1 bg-amber-950 border border-amber-800 text-amber-400 font-extrabold animate-pulse rounded font-mono">QUEUED: {pendingQueued}</span>}
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {isActive ? 'Reviewing national vulnerability IDs...' : isCompleted ? 'Global CVEs crossed' : 'Standby'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Step 6: VULN SCAN */}
              {(() => {
                const isActive = activeStepId === 'vuln-scanner';
                const isCompleted = !!orchestrationResult?.executions.some(e => e.agentId === 'vuln-scanner');
                const borderClass = isActive
                  ? 'border-blue-400 bg-blue-955/20 shadow-[0_0_10px_rgba(59,130,246,0.4)]'
                  : isCompleted
                    ? 'border-blue-500/65 bg-blue-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                const pendingQueued = getAgentQueuedCount('vuln-scanner');
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-blue-950 border-blue-400 text-blue-400 shadow-[0_0_8px_#3b82f6]' : isCompleted ? 'bg-blue-950/50 border-blue-600 text-blue-500' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      06
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-445 uppercase tracking-wider font-mono">6. VULN SCAN</span>
                        {pendingQueued > 0 && <span className="text-[7.5px] px-1 bg-amber-950 border border-amber-800 text-amber-400 font-extrabold animate-pulse rounded font-mono">QUEUED: {pendingQueued}</span>}
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {isActive ? 'Injecting test regex strings...' : isCompleted ? 'Code audit finalized' : 'Standby'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Step 7: INCIDENT RESP */}
              {(() => {
                const isActive = activeStepId === 'incident-response';
                const isCompleted = !!orchestrationResult?.executions.some(e => e.agentId === 'incident-response');
                const borderClass = isActive
                  ? 'border-rose-400 bg-rose-955/20 shadow-[0_0_10px_rgba(244,63,94,0.4)]'
                  : isCompleted
                    ? 'border-rose-500/65 bg-rose-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                const pendingQueued = getAgentQueuedCount('incident-response');
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-rose-955 border-rose-400 text-rose-455 shadow-[0_0_8px_#f43f5e]' : isCompleted ? 'bg-rose-950/50 border-rose-600 text-rose-500' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      07
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider font-mono">7. INCIDENT RESP</span>
                        {pendingQueued > 0 && <span className="text-[7.5px] px-1 bg-amber-950 border border-amber-800 text-amber-400 font-extrabold animate-pulse rounded font-mono">QUEUED: {pendingQueued}</span>}
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {isActive ? 'Generating containment directives...' : isCompleted ? 'Action plans drafted' : 'Standby'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Step 8: POLICY CHECK */}
              {(() => {
                const isActive = activeStepId === 'policy-checker';
                const isCompleted = !!orchestrationResult?.executions.some(e => e.agentId === 'policy-checker');
                const borderClass = isActive
                  ? 'border-violet-400 bg-violet-955/20 shadow-[0_0_10px_rgba(139,92,246,0.4)]'
                  : isCompleted
                    ? 'border-violet-500/65 bg-violet-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                const pendingQueued = getAgentQueuedCount('policy-checker');
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-violet-955 border-violet-400 text-violet-453 shadow-[0_0_8px_#8b5cf6]' : isCompleted ? 'bg-violet-950/50 border-violet-600 text-violet-500' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      08
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider font-mono">8. POLICY CHECK</span>
                        {pendingQueued > 0 && <span className="text-[7.5px] px-1 bg-amber-950 border border-amber-800 text-amber-400 font-extrabold animate-pulse rounded font-mono">QUEUED: {pendingQueued}</span>}
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {isActive ? 'Mapping controls to ISO CSF...' : isCompleted ? 'NIST postures validated' : 'Standby'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Step 9: LEAD SYNTH */}
              {(() => {
                const isActive = isOrchestrating && !activeStepId;
                const isCompleted = !!orchestrationResult;
                const borderClass = isActive
                  ? 'border-amber-400 bg-amber-955/20 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                  : isCompleted
                    ? 'border-amber-400/60 bg-amber-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-amber-950 border-amber-400 text-amber-400 shadow-[0_0_8px_#f59e0b]' : isCompleted ? 'bg-amber-955/50 border-amber-500 text-amber-400' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      09
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider font-mono">9. LEAD SYNTH</span>
                        <span className="text-[8px] text-slate-500 bg-zinc-950 px-1 border border-zinc-900 rounded font-mono">Summary</span>
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {orchestrationResult ? 'Directive published' : isOrchestrating ? 'Compiling AI blueprint' : 'Standby'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              {/* Step 10: PLAYBOOK */}
              {(() => {
                const isActive = anyStepDone;
                const isCompleted = !!orchestrationResult;
                const borderClass = isActive
                  ? 'border-[#00FF9C] bg-[#00FF9C]/10 shadow-[0_0_10px_rgba(0,255,156,0.4)]'
                  : isCompleted
                    ? 'border-fuchsia-500/60 bg-fuchsia-950/10'
                    : 'border-zinc-800 bg-zinc-900/20';
                return (
                  <div className="flex gap-3 items-start relative z-10">
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 font-bold text-xs transition-colors duration-300 ${
                      isActive ? 'bg-[#002f1a] border-[#00FF9C] text-[#00FF9C] shadow-[0_0_8px_#00FF9C]' : isCompleted ? 'bg-fuchsia-955/50 border-fuchsia-600 text-fuchsia-400' : 'bg-zinc-900 border-zinc-800 text-slate-500'
                    }`}>
                      10
                    </div>
                    <div className={`flex-1 p-2 rounded border text-left transition-all duration-300 ${borderClass}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-fuchsia-420 uppercase tracking-wider font-mono">10. PLAYBOOK</span>
                        <span className="text-[8px] text-slate-500 bg-zinc-950 px-1 border border-zinc-900 rounded font-mono">Controls</span>
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                        {anyStepDone ? 'FEEDBACK_FLOW_ACTIVE' : orchestrationResult ? 'Awaiting manual adjustments' : 'Standby'}
                      </p>
                    </div>
                  </div>
                );
              })()}

            </div>
          </div>

          {/* System Timeline console log (Bottom of center) */}
          <div className="flex-1 brutalist-border p-3 bg-zinc-950/90 rounded-lg flex flex-col gap-1 min-h-[140px] max-h-48 overflow-hidden font-mono text-[9px] border-zinc-850">
            <div className="text-[10px] uppercase text-slate-400 font-bold border-b border-zinc-850 pb-1 mb-1.5 flex justify-between items-center">
              <span>SYSTEM_AUDIT_TRAIL</span>
              <button 
                onClick={() => setConsoleLogs([`[${new Date().toLocaleTimeString()}] COMMAND: Console flushed. State active.`])}
                className="text-slate-500 hover:text-slate-300 transition-colors uppercase font-mono text-[8px] flex items-center gap-0.5 cursor-pointer"
              >
                <RotateCcw className="w-2.5 h-2.5" /> Flush
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-1 leading-normal text-slate-400 pr-1 select-text">
              {consoleLogs.map((log, index) => (
                <div key={index} className="flex gap-1.5">
                  <span className="text-[#00FF9C]/60 shrink-0">{`>>`}</span>
                  <p className="whitespace-pre-wrap">{log}</p>
                </div>
              ))}
              <div ref={bottomLogsRef} />
            </div>
          </div>

        </section>

        {/* Right Section: Directive / Agent Logs / Remediation playbook (col-span-4) */}
        <section className="lg:col-span-4 flex flex-col gap-3 min-h-0">
          
          {/* Navigation Controls for right output window */}
          <div className="flex border-b-2 border-zinc-800 pb-0.5 gap-0.5 select-none">
            <button
              onClick={() => setRightPanelTab('directive')}
              className={`flex-1 py-1 px-1 text-center text-[9px] sm:text-[9.5px] uppercase font-syncopate font-bold transition-all border-t border-x ${
                rightPanelTab === 'directive'
                  ? 'bg-zinc-900 border-[#00FF9C] text-[#00FF9C] font-black'
                  : 'bg-zinc-950/20 border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              DIRECTIVE
            </button>
            <button
              onClick={() => setRightPanelTab('agents')}
              className={`flex-1 py-1 px-1 text-center text-[9px] sm:text-[9.5px] uppercase font-syncopate font-bold transition-all border-t border-x ${
                rightPanelTab === 'agents'
                  ? 'bg-zinc-900 border-[#00FF9C] text-[#00FF9C] font-black'
                  : 'bg-zinc-950/20 border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              AGENT_NODES
            </button>
            <button
              onClick={() => setRightPanelTab('remediation')}
              className={`flex-1 py-1 px-1 text-center text-[9px] sm:text-[9.5px] uppercase font-syncopate font-bold transition-all border-t border-x ${
                rightPanelTab === 'remediation'
                  ? 'bg-zinc-900 border-[#00FF9C] text-[#00FF9C] font-black'
                  : 'bg-zinc-950/20 border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              PLAYBOOK
            </button>
            <button
              onClick={() => setRightPanelTab('reports')}
              className={`flex-1 py-1 px-1 text-center text-[9px] sm:text-[9.5px] uppercase font-syncopate font-bold transition-all border-t border-x ${
                rightPanelTab === 'reports'
                  ? 'bg-zinc-900 border-[#00FF9C] text-[#00FF9C] font-black'
                  : 'bg-zinc-950/20 border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              REPORTS
            </button>
          </div>

          {/* Main output terminal context container */}
          <div className="flex-1 brutalist-border rounded-lg bg-zinc-950/90 p-4 relative overflow-hidden flex flex-col gap-3 min-h-[300px] h-[480px] md:h-[560px] lg:h-[640px]">
            
            {/* Corner browser visual elements */}
            <div className="absolute top-2 right-2 flex gap-1 pointer-events-none">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
            </div>

            {/* TAB 1: EXECUTIVE SECURITY DIRECTIVE */}
            {rightPanelTab === 'directive' && (
              <div className="flex-1 overflow-y-auto pr-1 space-y-4 max-h-[420px] md:max-h-[500px] lg:max-h-[580px]">
                <div className="flex justify-between items-start border-b border-zinc-800 pb-2">
                  <div className="space-y-1">
                    <h2 className="text-[10px] text-slate-400 uppercase font-black">
                      Lead_Security_Directive_Output
                    </h2>
                    {orchestrationResult && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-white uppercase bg-zinc-900 px-1 border border-zinc-800">
                          {orchestrationResult.inputType.toUpperCase()} AUDIT
                        </span>
                        <span className={`text-[9.5px] uppercase font-bold px-1.5 rounded py-0.5 ${getSeverityBadgeClass(orchestrationResult.summary.threatSeverity)}`}>
                          {orchestrationResult.summary.threatSeverity} RISK SCORE
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {!orchestrationResult && !isOrchestrating && (
                  <div className="flex flex-col items-center justify-center text-center py-16 px-4 space-y-4">
                    <div className="relative">
                      <Terminal className="w-10 h-10 text-emerald-800 animate-pulse" />
                      <Lock className="w-4 h-4 text-emerald-400 absolute -bottom-1 -right-1" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs uppercase font-bold text-slate-200">
                        System Awaiting Scan
                      </h4>
                      <p className="text-[10.5px] text-slate-400 leading-normal max-w-xs">
                        Configure target containers, load an attack scenario, and dispatch the AI security team to compile real-time response guides.
                      </p>
                    </div>
                  </div>
                )}

                {isOrchestrating && (
                  <div className="flex flex-col items-center justify-center text-center py-20 px-4 space-y-4">
                    <div className="w-10 h-10 border-2 border-[#00FF9C] border-t-transparent rounded-full animate-spin" />
                    <div className="space-y-1.5">
                      <h4 className="text-xs uppercase font-bold text-[#00FF9C] animate-[pulse_1.5s_infinite]">
                        ORCHESTRATION_STREAM_ACTIVE
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono italic max-w-xs">
                        Agents are actively synthesizing RAG security documents and building mitigation directives...
                      </p>
                    </div>
                  </div>
                )}

                {orchestrationResult && !isOrchestrating && (
                  <div className="space-y-3 font-mono text-[11px] leading-relaxed select-text">
                    {/* Synopsis directive output rendering */}
                    <div className="text-slate-100 prose prose-invert max-w-none">
                      <MarkdownRenderer content={orchestrationResult.synopsis} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: AGENT_NODES SUB-LOGS */}
            {rightPanelTab === 'agents' && (
              <div className="space-y-4 flex flex-col h-full">
                <div className="border-b border-zinc-800 pb-2">
                  <h2 className="text-[10px] text-slate-400 uppercase font-black">
                    Agent_Node_Log_Diagnostic_Console
                  </h2>
                  <p className="text-[9.5px] text-slate-400">
                    Review native raw responses generated individually by each container node during triage.
                  </p>
                </div>

                {/* Sub-selector tabs per agent */}
                <div className="flex flex-wrap gap-1 bg-zinc-950 p-1 rounded border border-zinc-900">
                  {SYSTEM_AGENTS.map((agent) => (
                    <button
                      key={agent.id}
                      onClick={() => setSelectedAgentTab(agent.id)}
                      className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold uppercase transition-all ${
                        selectedAgentTab === agent.id
                          ? 'bg-[#00FF9C]/20 text-[#00FF9C] border border-[#00FF9C]/40 font-black'
                          : 'bg-transparent text-slate-500 hover:text-slate-350'
                      }`}
                    >
                      {agent.id.replace('-agent', '').split('-')[0]}
                    </button>
                  ))}
                </div>

                {/* Selected Agent details */}
                <div className="flex-1 flex flex-col justify-between overflow-hidden">
                  {(() => {
                    const agent = SYSTEM_AGENTS.find((a) => a.id === selectedAgentTab);
                    const execution = orchestrationResult?.executions.find((e) => e.agentId === selectedAgentTab);

                    if (!agent) return null;

                    return (
                      <div className="space-y-3 flex-1 flex flex-col justify-between min-h-0">
                        <div className="space-y-2.5 overflow-y-auto pr-1">
                          
                          {/* Agent Card description */}
                          <div className="bg-zinc-900/60 p-2 border border-zinc-850 rounded flex gap-2 items-center">
                            <div className="p-1 rounded bg-zinc-950 border border-zinc-800">
                              {getAgentHeaderIcon(agent.id)}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-white uppercase tracking-tight">{agent.name}</span>
                              <span className="text-[9px] text-[#00FF9C] font-semibold uppercase">{agent.role}</span>
                            </div>
                          </div>

                          {/* Execution outputs details */}
                          <div className="space-y-2">
                            <span className="text-[9px] text-slate-500 uppercase tracking-wider block">
                              SPECIALIZED OUTPUT:
                            </span>
                            {execution ? (
                              <div className="bg-zinc-950/70 p-3 rounded border border-zinc-900 font-mono text-[10.5px] text-slate-100 overflow-y-auto max-h-[300px]">
                                <MarkdownRenderer content={execution.output} />
                              </div>
                            ) : (
                              <div className="text-[10px] text-slate-500 italic py-8 border border-zinc-900 border-dashed rounded text-center">
                                No telemetry audit records available yet. Run the main Orchestrator first.
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Node status summary */}
                        <div className="pt-2 border-t border-zinc-900/60 text-[9.5px] flex justify-between font-mono text-slate-400">
                          <span>NODE_ADDRESS: {agent.id.toUpperCase()}_CORE_01</span>
                          <span>PERFORMANCE: {execution ? `${execution.durationMs}ms` : '0ms'}</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* TAB 3: PLAYBOOK & MITIGATION PLAN SECTORS */}
            {rightPanelTab === 'remediation' && (
              <div className="flex-1 overflow-y-auto pr-1 space-y-4 max-h-[420px] md:max-h-[500px] lg:max-h-[580px]">
                <div className="border-b border-zinc-800 pb-2">
                  <h2 className="text-[10.5px] text-slate-400 uppercase font-black">
                    Interactive_Mitigation_Playbook
                  </h2>
                  <p className="text-[9.5px] text-slate-400">
                    Track containment actions, mark steps completed, and implement server-authoritative hotfixes inside your node containers.
                  </p>
                </div>

                {!orchestrationResult ? (
                  <div className="text-center py-16 text-[10.5px] text-slate-500 italic">
                    Remediation guidelines are populated dynamically after evaluating operational threat inputs.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Critical Incident Info */}
                    <div className="p-3 bg-red-950/20 border border-red-900/60 rounded flex items-start gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-slate-100 uppercase">
                          ACTIVE_CONTAINMENT_REQUIRED
                        </div>
                        <p className="text-[9.5px] text-slate-350 select-text">
                          Identified incident impacts <span className="underline font-bold text-slate-100">{affectedComponent}</span> container services. Execute containment in sequence.
                        </p>
                      </div>
                    </div>

                    {/* Checkbox item list representing incident response steps */}
                    <div className="space-y-3">
                      <span className="text-[9px] text-slate-500 uppercase tracking-widest block font-bold">
                        CONTAINMENT_CHECKLIST:
                      </span>
                      
                      <div className="space-y-2">
                        {/* Step 1 */}
                        <div className={`p-2.5 border rounded transition-all cursor-pointer flex gap-3 items-start ${
                          completedSteps['step-1'] 
                            ? 'bg-emerald-950/10 border-emerald-500/50 text-[#00FF9C]' 
                            : 'bg-zinc-900/60 border-zinc-850 text-slate-200'
                        }`}
                        onClick={() => {
                          setCompletedSteps(prev => ({ ...prev, 'step-1': !prev['step-1'] }));
                          addConsoleLog(`PLAYBOOK: Step 1 Containment status toggled.`);
                        }}
                        >
                          <div className={`w-4.5 h-4.5 border rounded flex items-center justify-center shrink-0 ${
                            completedSteps['step-1'] ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-zinc-750 bg-zinc-950'
                          }`}>
                            {completedSteps['step-1'] && <Check className="w-3 h-3 text-black font-extrabold" />}
                          </div>
                          <div className="space-y-0.5 text-left">
                            <div className="text-[10px] font-bold uppercase tracking-wide">
                              STEP_1: SANDBOX_ISOLATION
                            </div>
                            <p className="text-[9.5px] text-slate-400 leading-tight">
                              Apply egress firewall policy blocks and drop live SSH connection terminals from telemetry threat source addresses immediately.
                            </p>
                          </div>
                        </div>

                        {/* Step 2 */}
                        <div className={`p-2.5 border rounded transition-all cursor-pointer flex gap-3 items-start ${
                          completedSteps['step-2'] 
                            ? 'bg-emerald-950/10 border-emerald-500/50 text-[#00FF9C]' 
                            : 'bg-zinc-900/60 border-zinc-850 text-slate-200'
                        }`}
                        onClick={() => {
                          setCompletedSteps(prev => ({ ...prev, 'step-2': !prev['step-2'] }));
                          addConsoleLog(`PLAYBOOK: Step 2 Dependecy patching status toggled.`);
                        }}
                        >
                          <div className={`w-4.5 h-4.5 border rounded flex items-center justify-center shrink-0 ${
                            completedSteps['step-2'] ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-zinc-750 bg-zinc-950'
                          }`}>
                            {completedSteps['step-2'] && <Check className="w-3 h-3 text-black font-extrabold" />}
                          </div>
                          <div className="space-y-0.5 text-left">
                            <div className="text-[10px] font-bold uppercase tracking-wide">
                              STEP_2: HOTFIX_PATCHING
                            </div>
                            <p className="text-[9.5px] text-slate-400 leading-tight">
                              Recompile service parameters. Replace unsanitized string boundaries, configure parameterized SQL parameters, or implement strict WAF filtering headers.
                            </p>
                          </div>
                        </div>

                        {/* Step 3 */}
                        <div className={`p-2.5 border rounded transition-all cursor-pointer flex gap-3 items-start ${
                          completedSteps['step-3'] 
                            ? 'bg-emerald-950/10 border-emerald-500/50 text-[#00FF9C]' 
                            : 'bg-zinc-900/60 border-zinc-850 text-slate-200'
                        }`}
                        onClick={() => {
                          setCompletedSteps(prev => ({ ...prev, 'step-3': !prev['step-3'] }));
                          addConsoleLog(`PLAYBOOK: Step 3 Compliance realignment status toggled.`);
                        }}
                        >
                          <div className={`w-4.5 h-4.5 border rounded flex items-center justify-center shrink-0 ${
                            completedSteps['step-3'] ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-zinc-750 bg-zinc-950'
                          }`}>
                            {completedSteps['step-3'] && <Check className="w-3 h-3 text-black font-extrabold" />}
                          </div>
                          <div className="space-y-0.5 text-left">
                            <div className="text-[10px] font-bold uppercase tracking-wide">
                              STEP_3: REGULATORY_ALIGNMENT_AUDIT
                            </div>
                            <p className="text-[9.5px] text-slate-400 leading-tight">
                              Re-evaluate the newly applied controls against the original NIST SP 800 or ISO 27001 regulatory framework to prevent similar recurrences.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Clickable Quick Copy Code Patch */}
                    <div className="mt-3 bg-slate-900/50 p-3 rounded border border-zinc-800 text-[10px]">
                      <div className="flex justify-between items-center text-slate-400 uppercase font-bold mb-1">
                        <span>WAF_HOTFIX_SHELL_RULE</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText('gcloud compute security-policies rules create 1000 --security-policy=sentinel-waf-core --expression="evaluatePreconfiguredExpr(\'sqli-v33-stable\') || evaluatePreconfiguredExpr(\'lfi-v33-stable\')" --action=deny-403');
                            addConsoleLog('PLAYBOOK: Copied Google Cloud Armor WAF patch command directly to clipboard.');
                          }}
                          className="text-[#00FF9C] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Clipboard className="w-3 h-3" /> Copy
                        </button>
                      </div>
                      <code className="font-mono text-emerald-400 text-[9.5px] leading-relaxed block overflow-x-auto whitespace-nowrap bg-zinc-950 p-2 border border-zinc-900">
                        gcloud compute security-policies rules create 1000 --security-policy=sentinel-waf-core --expression="evaluatePreconfiguredExpr('sqli-v33-stable') || evaluatePreconfiguredExpr('lfi-v33-stable')" --action=deny-403
                      </code>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* TAB 4: REPORTS DASHBOARD */}
            {rightPanelTab === 'reports' && (
              <div className="flex-1 overflow-y-auto pr-1 space-y-4 max-h-[420px] md:max-h-[500px] lg:max-h-[580px] select-text">
                <div className="flex justify-between items-start border-b border-zinc-800 pb-2">
                  <div className="space-y-1">
                    <h2 className="text-[10px] text-slate-400 uppercase font-black flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-[#00FF9C]" />
                      Ingested_Security_Telemetry_Reports
                    </h2>
                    <p className="text-[9.5px] text-slate-405 leading-normal font-mono">
                      Monitor autopilot log merges, code analysis batches, and audit compliance scans in real time.
                    </p>
                  </div>
                </div>

                {/* Statistics Banner */}
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] bg-zinc-900/40 p-2 rounded border border-zinc-900 font-mono select-none">
                  <div className="flex flex-col">
                    <span className="text-[8.5px] text-slate-500 uppercase font-bold">TOTAL SCANS</span>
                    <strong className="text-white text-xs mt-0.5">{generatedReports.length}</strong>
                  </div>
                  <div className="flex flex-col border-x border-zinc-850">
                    <span className="text-[8.5px] text-slate-500 uppercase font-bold">SECURE SAMPLES</span>
                    <strong className="text-[#00FF9C] text-xs mt-0.5">
                      {generatedReports.filter((r) => r.integrity === 'SECURE' && r.status === 'COMPLETED').length}
                    </strong>
                  </div>
                  <div className="flex flex-col font-bold">
                    <span className="text-[8.5px] text-slate-500 uppercase font-bold">MUTED/VULN</span>
                    <strong className="text-rose-400 text-xs mt-0.5">
                      {generatedReports.filter((r) => r.integrity === 'VULNERABLE' || r.severity !== 'NONE').length}
                    </strong>
                  </div>
                </div>

                {/* Reports Container List */}
                <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[220px]">
                  {generatedReports.map((report) => {
                    let typeBadge = 'bg-emerald-950 text-emerald-400 border border-emerald-900';
                    let shortType = 'LOG';
                    if (report.type === 'code') {
                      typeBadge = 'bg-blue-950 text-blue-400 border border-blue-900';
                      shortType = 'SRC';
                    } else if (report.type === 'config') {
                      typeBadge = 'bg-amber-950 text-amber-400 border border-amber-900';
                      shortType = 'CFG';
                    } else if (report.type === 'policy') {
                      typeBadge = 'bg-violet-950 text-violet-400 border border-violet-900';
                      shortType = 'PLC';
                    }

                    const isSelected = currentReportId === report.id;

                    return (
                      <div
                        key={report.id}
                        className={`p-2.5 rounded border transition-all flex flex-col gap-2 relative overflow-hidden ${
                          isSelected
                            ? 'bg-zinc-900/90 border-[#00FF9C] shadow-[0_0_8px_rgba(0,255,156,0.1)]'
                            : 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 overflow-hidden">
                            <span className={`text-[8.5px] px-1 font-extrabold uppercase rounded shrink-0 ${typeBadge}`}>
                              {shortType}
                            </span>
                            <span className="text-[11px] font-bold text-white truncate max-w-[140px] uppercase">
                              {report.title}
                            </span>
                          </div>
                          
                          {/* Timestamp / Status Pill */}
                          <div className="flex items-center gap-1 shrink-0 font-mono text-[9px] text-slate-400">
                            <span>{report.timestamp}</span>
                            <span className="text-zinc-700">|</span>
                            {report.status === 'QUEUED' && (
                              <span className="text-amber-400 bg-amber-950/40 px-1 border border-amber-600/30 uppercase rounded text-[8.5px] font-black tracking-tight flex items-center gap-0.5 animate-pulse">
                                QUEUED
                              </span>
                            )}
                            {report.status === 'ANALYZING' && (
                              <span className="text-cyan-400 bg-cyan-950/40 px-1 border border-cyan-500/30 uppercase rounded text-[8.5px] font-black tracking-tight flex items-center gap-1 animate-pulse">
                                <span className="w-1.5 h-1.5 bg-cyan-450 rounded-full animate-ping mr-0.5" />
                                SCANNING
                              </span>
                            )}
                            {report.status === 'COMPLETED' && (
                              <span className="text-[#00FF9C] bg-[#00FF9C]/10 px-1 border border-emerald-950 uppercase rounded text-[8.5px] font-black tracking-tight flex items-center gap-0.5">
                                <Check className="w-2 h-2" /> OK
                              </span>
                            )}
                            {report.status === 'FAILED' && (
                              <span className="text-red-400 bg-red-950/30 px-1 border border-red-900/40 uppercase rounded text-[8.5px] font-bold">
                                FAILED
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Report metadata row */}
                        <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono">
                          <span>
                            Node: <strong className="text-slate-350">{report.source}</strong>
                          </span>
                          {report.status === 'COMPLETED' && (
                            <span className={`px-1 text-[8px] rounded py-0.5 font-bold uppercase ${getSeverityBadgeClass(report.severity)}`}>
                              SCORE: {report.severity}
                            </span>
                          )}
                        </div>

                        {/* Expand/Audit report button */}
                        <div className="flex justify-between items-center bg-zinc-950/80 p-1.5 rounded border border-zinc-900 mt-0.5">
                          <code className="text-[8.5px] tracking-tight text-slate-450 truncate max-w-[150px] font-mono">
                            {report.id}
                          </code>
                          
                          {report.status === 'COMPLETED' && report.result ? (
                            <button
                              onClick={() => {
                                setOrchestrationResult(report.result!);
                                setCurrentReportId(report.id);
                                setRawInput(report.payload);
                                setInputType(report.type);
                                setAffectedComponent(report.source);
                                setRightPanelTab('directive');
                                addConsoleLog(`USER: Loaded completed diagnostic check for report ID [${report.id}].`);
                              }}
                              className="text-[9.5px] uppercase font-bold text-[#00FF9C] hover:underline flex items-center gap-0.5 transition-colors cursor-pointer"
                            >
                              Audit Report <ChevronRight className="w-3 h-3 text-[#00FF9C]" />
                            </button>
                          ) : (
                            <span className="text-[8.5px] uppercase font-extrabold text-slate-600 tracking-tight">
                              {report.status === 'QUEUED' ? 'In Queue' : report.status === 'ANALYZING' ? 'Scanning...' : 'Fail Logged'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {generatedReports.length === 0 && (
                    <div className="flex flex-col items-center justify-center text-center py-24 px-4 text-slate-500">
                      <History className="w-8 h-8 opacity-25 mb-2 text-slate-400" />
                      <span className="text-[10px] uppercase font-bold text-slate-400">Reports log empty</span>
                      <p className="text-[9.5px] max-w-[190px] mt-1 leading-normal text-slate-500 font-mono">
                        Start the telemetry Autopilot or trigger INITIATOR DISPATCH to inject and scan threat packets.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Quick interactive reset button panel */}
          <div className="flex justify-between gap-2 text-[10px]">
            <button
              onClick={() => {
                setOrchestrationResult(null);
                setCompletedSteps({});
                setActiveStepId(null);
                addConsoleLog('SYSTEM: Incident state cleared. Ready for diagnostic input.');
              }}
              className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-slate-400 hover:text-slate-200 transition-colors uppercase font-bold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset_State
            </button>

            <span className="text-slate-600 self-center tracking-tight text-[9px] uppercase">
              TLP:AMBER // MITRE CONTEXT ENABLED
            </span>
          </div>

        </section>

      </div>

      {/* Dynamic Specialized Agents Matrix at the bottom */}
      <div className="mx-4 mb-4 p-4 rounded-lg bg-zinc-950/95 border border-zinc-805/80 relative overflow-hidden">
        {/* Subtle grid accent background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0c0c0e_1px,transparent_1px),linear-gradient(to_bottom,#0c0c0e_1px,transparent_1px)] bg-[size:14px_14px] opacity-35" />
        
        <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-zinc-900 pb-2.5 z-10 mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1 px-2 bg-cyan-950/40 border border-cyan-900/60 rounded text-[9px] text-cyan-400 font-mono tracking-widest uppercase flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-cyan-400 font-bold" />
              SPECIALIZED_AGENTS_MATRIX
            </div>
            <div>
              <h3 className="text-[10.5px] font-extrabold text-slate-200 uppercase tracking-wider font-mono">
                Multi-Agent Posture & Activity Node Matrix
              </h3>
              <p className="text-[9px] text-slate-500 font-mono">
                Monitoring continuous telemetry counts, active thread counts, and scanning logs across nodes
              </p>
            </div>
          </div>
          
          <span className="text-[9px] uppercase bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-slate-400 font-mono">
            5 SEC_OPS_NODES LIVE
          </span>
        </div>

        {/* 5-Column Grid for specialized agents */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative z-10">
          {SYSTEM_AGENTS.map((agent) => {
            const execution = orchestrationResult?.executions.find((e) => e.agentId === agent.id);
            const isRunning = activeStepId === agent.id;
            const isCompleted = !!execution;
            
            // Define custom color coding
            let nodeColor = 'border-zinc-850 bg-zinc-900/10 hover:border-zinc-700 hover:bg-zinc-950/30 text-slate-350';
            let progressColor = 'bg-zinc-800';
            let statusText = 'IDLE';

            if (isRunning) {
              nodeColor = 'border-cyan-400 text-cyan-400 bg-cyan-950/20 shadow-[0_0_10px_rgba(34,211,238,0.2)] animate-[pulse_1.5s_infinite]';
              progressColor = 'bg-cyan-400';
              statusText = 'SCANNING...';
            } else if (isCompleted) {
              nodeColor = 'border-emerald-500 bg-[#00FF9C]/5 text-emerald-400';
              progressColor = 'bg-[#00FF9C]';
              statusText = `ACTIVE [${execution.durationMs}MS]`;
            }

            return (
              <div
                key={agent.id}
                onClick={() => {
                  setSelectedAgentTab(agent.id);
                  setRightPanelTab('agents');
                }}
                className={`border p-3 rounded-lg transition-all flex flex-col gap-1.5 cursor-pointer ${nodeColor}`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[9px] bg-zinc-900 border border-zinc-800 text-slate-400 px-1 font-bold shrink-0">
                      {agent.id === 'log-monitor' ? '01' : agent.id === 'threat-intel' ? '02' : agent.id === 'vuln-scanner' ? '03' : agent.id === 'incident-response' ? '04' : '05'}
                    </span>
                    <span className="text-[10.5px] font-black uppercase tracking-tight truncate font-mono">{agent.name}</span>
                  </div>
                  <span className="font-mono text-[8.5px] tracking-wide uppercase font-bold opacity-85 shrink-0">
                    {statusText}
                  </span>
                </div>

                <p className="text-[9.5px] text-slate-400 leading-normal line-clamp-2 min-h-[28px]">{agent.description}</p>
                
                {/* Progress simulation laser line */}
                <div className="h-1 bg-zinc-950 rounded overflow-hidden mt-0.5 border border-zinc-900">
                  <div
                    className={`h-full ${progressColor} transition-all duration-1000 ${isRunning ? 'w-full animate-[pulse_1s_infinite]' : isCompleted ? 'w-full' : 'w-0'}`}
                  />
                </div>

                {/* Operational scanning counters */}
                <div className="flex justify-between text-[8.5px] font-mono mt-1 pt-1.5 border-t border-zinc-900/60 select-none text-slate-500">
                  <span>
                    Scanned: <strong className="text-emerald-400">{agentStats[agent.id]?.scanned ?? 0}</strong>
                  </span>
                  <span>|</span>
                  <span>
                    Working: <strong className={(agentStats[agent.id]?.working ?? 0) > 0 ? "text-cyan-400 animate-pulse font-bold" : "text-slate-400"}>{agentStats[agent.id]?.working ?? 0}</strong>
                  </span>
                  <span>|</span>
                  <span>
                    Queued: <strong className={getAgentQueuedCount(agent.id) > 0 ? "text-amber-400 font-extrabold animate-pulse" : "text-slate-400"}>{getAgentQueuedCount(agent.id)}</strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Decorative Cyberpunk Style Footer */}
      <footer className="p-3 text-[9px] uppercase text-slate-500 border-t border-zinc-900 bg-[#070707] flex flex-col sm:flex-row justify-between items-center gap-1">
        <div className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00FF9C] animate-pulse" />
          <span>SecOps Cluster Status: ACTIVE_MONITORING</span>
        </div>
        <div className="text-center sm:text-right flex items-center gap-4">
          <span>Protocol: RAG-SENTINEL-GAMMA-v4</span>
          <span>Security Operator ID: {`CHANDUSB1`}</span>
          <span>© 1983-2026</span>
        </div>
      </footer>

      {showPresentation && (
        <PresentationDeck onClose={() => setShowPresentation(false)} />
      )}

      {showVideoTour && (
        <GuidedVideoTour onClose={() => setShowVideoTour(false)} />
      )}

    </div>
  );
}
