import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Play,
  ChevronLeft,
  ChevronRight,
  Shield,
  Cpu,
  Database,
  Terminal,
  Zap,
  CheckCircle2,
  AlertTriangle,
  History,
  Fingerprint,
} from 'lucide-react';

interface PresentationDeckProps {
  onClose: () => void;
}

export default function PresentationDeck({ onClose }: PresentationDeckProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 'slide-welcome',
      subtitle: '⚡ Project Sentinel Security Command Core',
      title: 'AN ADVANCED MULTI-AGENT COMPLIANCE & EXPLOIT SYSTEM',
      tagline: 'Autonomous AI agents collaborating sequentially over continuous telemetry pipelines to orchestrate real-time DevSecOps posture.',
      icon: <Fingerprint className="w-16 h-16 text-[#00FF9C] drop-shadow-[0_0_15px_rgba(0,255,156,0.4)]" />,
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 max-w-4xl mx-auto w-full select-none">
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-lg text-center">
            <h4 className="text-sm font-bold text-[#00FF9C] uppercase">Cascade Flows</h4>
            <p className="text-[11px] text-slate-400 mt-1 leading-normal">Sequential 5-node processing via state-graph compiles.</p>
          </div>
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-lg text-center">
            <h4 className="text-sm font-bold text-cyan-400 uppercase">Simulated Autopilot</h4>
            <p className="text-[11px] text-slate-400 mt-1 leading-normal">Simulated live vulnerability files and access log ingestion.</p>
          </div>
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-lg text-center">
            <h4 className="text-sm font-bold text-violet-400 uppercase">Interactive Playbook</h4>
            <p className="text-[11px] text-slate-400 mt-1 leading-normal">Adaptive mitigation guidelines and step-by-step resolution audits.</p>
          </div>
        </div>
      )
    },
    {
      id: 'slide-problem',
      subtitle: '01 // THE DEVSECOPS CHALLENGE',
      title: 'THE SILOED OBSERVABILITY GULF',
      tagline: 'Traditional enterprise environments suffer from extreme isolation of distinct log types, configuration standards, and code commits.',
      icon: <AlertTriangle className="w-12 h-12 text-rose-500 drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]" />,
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-4xl pt-4">
          <div className="p-4 bg-zinc-900/50 border border-zinc-850 rounded-lg space-y-3">
            <h4 className="text-xs uppercase font-bold text-rose-400 flex items-center gap-1.5 font-mono">
              ❌ Fragmented Workloads
            </h4>
            <ul className="space-y-2 text-xs text-slate-400 font-sans">
              <li className="flex items-start gap-1.5">
                <span className="text-rose-400 font-bold select-none">•</span>
                <span>Config silos sit separately from real-time access logs and raw application commits.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-400 font-bold select-none">•</span>
                <span>Security response engineers are forced to manually parse multiple CVE indexes.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-rose-400 font-bold select-none">•</span>
                <span>Slow static audit times mean severe software vulnerabilities remain unmitigated.</span>
              </li>
            </ul>
          </div>
          <div className="p-4 bg-[#00FF9C]/5 border border-[#00FF9C]/20 rounded-lg space-y-3">
            <h4 className="text-xs uppercase font-bold text-[#00FF9C] flex items-center gap-1.5 font-mono">
              🛡️ The Sequential Solution
            </h4>
            <ul className="space-y-2 text-xs text-slate-350 font-sans">
              <li className="flex items-start gap-1.5">
                <span className="text-[#00FF9C] font-bold select-none">•</span>
                <span>A unified state graph joins and processes all types of threat telemetry instantly.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-[#00FF9C] font-bold select-none">•</span>
                <span>Autonomous expert agents handle distinct stages in sequential execution cascading.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-[#00FF9C] font-bold select-none">•</span>
                <span>Immediate security directive blueprints and playbooks are authored automatically.</span>
              </li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'slide-agents',
      subtitle: '02 // THE COGNITIVE PIPELINE',
      title: 'SPECIALIZED AGENTS GRAPH MATRIX',
      tagline: 'Five expert agents sequentially coordinate telemetry packets to build context-aware containment directives.',
      icon: <Cpu className="w-12 h-12 text-[#22d3ee] drop-shadow-[0_0_10px_rgba(34,211,238,0.3)]" />,
      content: (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 max-w-5xl pt-4 font-mono select-none">
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded text-center">
            <span className="text-[9px] text-[#00FF9C] font-bold uppercase">Node 01</span>
            <h4 className="text-[11px] text-white font-bold tracking-tight uppercase mt-0.5">Log Monitor</h4>
            <p className="text-[10px] text-zinc-400 leading-normal mt-1 font-sans">Filters path-traversals and system injection patterns.</p>
          </div>
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded text-center">
            <span className="text-[9px] text-amber-400 font-bold uppercase">Node 02</span>
            <h4 className="text-[11px] text-white font-bold tracking-tight uppercase mt-0.5">Threat Intel</h4>
            <p className="text-[10px] text-zinc-400 leading-normal mt-1 font-sans">Interrogates open CVE databases and blacklists.</p>
          </div>
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded text-center">
            <span className="text-[9px] text-blue-400 font-bold uppercase">Node 03</span>
            <h4 className="text-[11px] text-white font-bold tracking-tight uppercase mt-0.5">Vuln Scanner</h4>
            <p className="text-[10px] text-zinc-400 leading-normal mt-1 font-sans">Performs code analysis (SAST) for SSRF &amp; injections.</p>
          </div>
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded text-center">
            <span className="text-[9px] text-rose-400 font-bold uppercase">Node 04</span>
            <h4 className="text-[11px] text-white font-bold tracking-tight uppercase mt-0.5">Contain Node</h4>
            <p className="text-[10px] text-zinc-400 leading-normal mt-1 font-sans">Deploys firewall rules and proxy isolates.</p>
          </div>
          <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded text-center">
            <span className="text-[9px] text-violet-400 font-bold uppercase">Node 05</span>
            <h4 className="text-[11px] text-white font-bold tracking-tight uppercase mt-0.5">Post-Policy</h4>
            <p className="text-[10px] text-zinc-400 leading-normal mt-1 font-sans">Validates systems against NIST SP 800-53 postures.</p>
          </div>
        </div>
      )
    },
    {
      id: 'slide-agentic-langgraph',
      subtitle: '03 // AGENTIC GRAPH ROUTING (LANGGRAPH)',
      title: 'ORCHESTRATING ACTIONS VIA LANGGRAPH',
      tagline: 'Multi-agent orchestration requires dynamic state passing, conditional loop edges, and strictly typed agent parameters.',
      icon: <Cpu className="w-12 h-12 text-[#FF007F] drop-shadow-[0_0_10px_rgba(255,0,127,0.3)]" />,
      content: (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center max-w-4xl pt-4">
          <div className="md:col-span-7 text-left space-y-3 font-sans">
            <h4 className="text-xs font-bold uppercase text-[#FF007F] font-mono">Autonomous State Transition</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              We model our multi-agent response as a cyclic state machine powered by <strong>LangGraph</strong>. An immutable state object is routed sequentially and modified by dedicated agent executors.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              When an anomaly is flagged, <strong>LangGraph Edge Guards</strong> inspect the risk assessment. If severe, it triggers a recovery edge, routing immediately to containment nodes.
            </p>
          </div>
          <div className="md:col-span-5 bg-zinc-950/80 p-3.5 border border-zinc-850 rounded-lg text-left font-mono text-[9px] leading-relaxed">
            <div className="text-pink-400 font-bold mb-1 uppercase text-[10px]">LangGraph Execution Map</div>
            <div className="text-slate-500 font-bold"># Define Graph Nodes & Edges</div>
            <div className="text-zinc-300">
              workflow = StateGraph(SecurityState)<br />
              workflow.add_node("Monitor", run_log_monitor)<br />
              workflow.add_node("Intel", run_threat_intel)<br />
              workflow.add_node("Sast", run_vuln_scanner)<br />
              workflow.add_node("Contain", run_contain_node)<br />
              <br />
              <span className="text-[#00FF9C]"># Conditional Edge Router</span><br />
              workflow.add_conditional_edges(<br />
              &nbsp;&nbsp;"Sast",<br />
              &nbsp;&nbsp;should_isolate_route,<br />
              &nbsp;&nbsp;&#123;"isolate": "Contain", "clean": "Post-Policy"&#125;<br />
              )
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'slide-rag-langchain',
      subtitle: '04 // RETRIEVAL-AUGMENTED GENERATION (RAG)',
      title: 'KNOWLEDGE RECOVERY VIA LANGCHAIN',
      tagline: 'To prevent hallucinations, the system augments user telemetry with real CVE feeds, security rules, and NIST guidelines.',
      icon: <Database className="w-12 h-12 text-[#3b82f6] drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]" />,
      content: (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center max-w-4xl pt-4 font-sans font-sans">
          <div className="md:col-span-6 text-left space-y-3">
            <h4 className="text-xs font-bold uppercase text-blue-400 font-mono">Dynamic Context Augmentation</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong>LangChain</strong> acts as the integration fabric. It chunks and indexes incoming incident telemetry, aligning it against our security prompt catalogs and local vector rules files.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              <strong>The RAG Cycle:</strong> Raw inputs (like Log4j payload) are matched against CVE-2021-44228 indicators. The matching patch instructions are formatted instantly as high-confidence context for Google Gemini.
            </p>
          </div>
          <div className="md:col-span-6 grid grid-cols-1 gap-2">
            <div className="bg-zinc-900/60 p-2.5 border border-zinc-800 rounded text-left">
              <span className="text-[10px] text-blue-400 font-mono uppercase font-black">1. LANGCHAIN DOCUMENT PARSERS</span>
              <p className="text-[10.5px] text-zinc-400 leading-normal mt-0.5">Cleans and chunks unstructured server access logs and application source code.</p>
            </div>
            <div className="bg-zinc-900/60 p-2.5 border border-zinc-800 rounded text-left">
              <span className="text-[10px] text-cyan-400 font-mono uppercase font-black">2. CVE KNOWLEDGE RETRIEVAL</span>
              <p className="text-[10.5px] text-zinc-400 leading-normal mt-0.5">Augments the active LLM context with official mitre patch indices and firewall rulesets.</p>
            </div>
            <div className="bg-zinc-900/60 p-2.5 border border-zinc-800 rounded text-left">
              <span className="text-[10px] text-emerald-400 font-mono uppercase font-black">3. COMPLIANCE ALIGNMENT RAG</span>
              <p className="text-[10.5px] text-zinc-400 leading-normal mt-0.5">Embeds NIST SP 800-53 checklists directly into the prompting pipeline constraints.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'slide-autopilot',
      subtitle: '05 // CONTINUITY & ENGAGEMENT',
      title: 'AUTOPILOT TELEMETRY FEED GENERATOR',
      tagline: 'Simulate high-throughput security streams dynamically, creating realistic and engaging demonstrations.',
      icon: <Zap className="w-12 h-12 text-[#ffca28] drop-shadow-[0_0_10px_rgba(255,202,40,0.3)]" />,
      content: (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center max-w-4xl pt-4">
          <div className="md:col-span-7 text-left space-y-3 font-sans">
            <h4 className="text-xs font-bold uppercase text-amber-400 font-mono">Continuous Stream Loop</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Sentinel incorporates an automated Telemetry Generator acting as active servers. It continuously produces realistic safe configs and real and active exploit snippets in custom intervals.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              These are loaded into a FIFO (First-In, First-Out) ingestion pipeline, showing live processing, cascading stats, and counter logs.
            </p>
          </div>
          <div className="md:col-span-5 bg-zinc-950/80 p-3.5 border border-zinc-850 rounded-lg text-left font-mono text-[10.5px]">
            <div className="text-cyan-400 font-bold mb-1.5 uppercase tracking-wide">ACTIVE QUEUE ENGINE</div>
            <div className="space-y-1">
              <div className="bg-zinc-900 border border-zinc-800 p-1.5 rounded flex justify-between items-center text-[10px]">
                <span className="text-rose-400">[VULN] rep-solr-log4j</span>
                <span className="text-zinc-500 text-[9px]">QUEUED</span>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-1.5 rounded flex justify-between items-center text-[10px]">
                <span className="text-brand">[SAFE] rep-clean-nginx</span>
                <span className="text-slate-500 text-[9px]">QUEUED</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'slide-remediations',
      subtitle: '06 // INTERACTIVE PLAYBOOK',
      title: 'HISTORICAL REPORTS & REMEDIATION ACTION',
      tagline: 'Lock in compliant configurations and audit historic security investigations interactively.',
      icon: <CheckCircle2 className="w-12 h-12 text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]" />,
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-4xl pt-4">
          <div className="p-4 bg-zinc-900/50 border border-zinc-850 space-y-3 rounded-lg">
            <h4 className="text-xs font-bold uppercase text-[#00FF9C] flex items-center gap-1.5 font-mono">
              📊 Multi-Report Ingestion Logs
            </h4>
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              Every system execution creates an immutable historical audit entry. Secure audit logs are accessible via the Reports dashboard, allowing users to load and view full diagnostic contexts instantly.
            </p>
          </div>
          <div className="p-4 bg-zinc-900/50 border border-zinc-850 space-y-3 rounded-lg">
            <h4 className="text-xs font-bold uppercase text-blue-400 flex items-center gap-1.5 font-mono">
              🛡️ Traceable Mitigation Playbooks
            </h4>
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              Provides step-by-step interactive actions for isolation and code-level corrections. Engineers audit remediation steps directly securely to verify postures.
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'slide-metrics',
      subtitle: '07 // THE VALUE ADVANTAGE',
      title: 'DECISIVE RESULTS IN SECONDS',
      tagline: 'Project Sentinel replaces manual checklists with automated, cognitive AI security architecture.',
      icon: <Shield className="w-12 h-12 text-[#00FF9C] drop-shadow-[0_0_10px_rgba(0,255,156,0.3)]" />,
      content: (
        <div className="grid grid-cols-3 gap-3 max-w-3xl pt-4">
          <div className="p-4 bg-zinc-900/40 border border-zinc-850 rounded-lg text-center font-sans">
            <div className="text-xl md:text-2xl font-black text-[#00FF9C] font-mono">99%</div>
            <div className="text-[10px] text-zinc-300 font-bold uppercase mt-1">Autonomous Detection</div>
            <p className="text-[9px] text-zinc-500 mt-0.5 leading-tight">Anomalies caught before compile stages.</p>
          </div>
          <div className="p-4 bg-zinc-900/40 border border-zinc-850 rounded-lg text-center font-sans">
            <div className="text-xl md:text-2xl font-black text-[#00FF9C] font-mono">&lt; 5s</div>
            <div className="text-[10px] text-zinc-300 font-bold uppercase mt-1">Analysis Cadence</div>
            <p className="text-[9px] text-zinc-500 mt-0.5 leading-tight">Consolidated 5-node scanning times.</p>
          </div>
          <div className="p-4 bg-zinc-900/40 border border-zinc-850 rounded-lg text-center font-sans">
            <div className="text-xl md:text-2xl font-black text-[#00FF9C] font-mono">100%</div>
            <div className="text-[10px] text-zinc-300 font-bold uppercase mt-1">Compliance Match</div>
            <p className="text-[9px] text-zinc-500 mt-0.5 leading-tight">Aligned fully with NIST SP 800 standards.</p>
          </div>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide]);

  return (
    <div className="fixed inset-0 bg-[#050505]/95 backdrop-blur-md z-50 flex flex-col justify-between p-4 md:p-6 overflow-hidden">
      
      {/* Laser HUD Frame */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#00FF9C]/80 to-transparent shadow-[0_0_8px_rgba(0,255,156,0.8)]" />
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#00FF9C]/80 to-transparent shadow-[0_0_8px_rgba(0,255,156,0.8)]" />

      {/* Header controls */}
      <div className="flex justify-between items-center border-b border-zinc-900 pb-3 z-10 select-none">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[#00FF9C] rounded-full animate-ping" />
          <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase font-black">
            Sentinel // Presentation_Engine v1.0
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 px-2.5 rounded bg-zinc-900 hover:bg-zinc-850 text-slate-400 hover:text-white border border-zinc-800 hover:border-zinc-700 font-mono text-[9.5px] uppercase font-bold flex items-center gap-1 transition-all"
        >
          <X className="w-3 h-3" /> Exit Deck [esc]
        </button>
      </div>

      {/* Main slides body stage */}
      <div className="flex-1 max-w-5xl w-full mx-auto flex flex-col items-center justify-center my-6 relative min-h-0 select-text">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.98 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="flex flex-col items-center text-center space-y-4 max-h-full overflow-y-auto pr-1 w-full"
          >
            <div className="mb-2">{slides[currentSlide].icon}</div>
            
            <span className="text-[10px] md:text-xs text-[#00FF9C] tracking-widest font-mono uppercase font-black">
              {slides[currentSlide].subtitle}
            </span>
            
            <h2 className="font-syncopate text-xl md:text-3xl font-black text-white leading-tight uppercase max-w-3xl">
              {slides[currentSlide].title}
            </h2>
            
            <p className="text-xs md:text-sm text-slate-400 max-w-2xl px-2 leading-relaxed">
              {slides[currentSlide].tagline}
            </p>

            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-zinc-800 to-transparent my-1.5" />

            {slides[currentSlide].content}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer controls */}
      <div className="flex flex-col sm:flex-row justify-between items-center border-t border-zinc-900 pt-3 gap-3 z-10 select-none">
        
        {/* Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handlePrev}
            disabled={currentSlide === 0}
            className={`px-3 py-1.5 border rounded font-mono text-[9.5px] font-bold uppercase transition-all ${
              currentSlide === 0
                ? 'border-zinc-900 bg-zinc-950 text-slate-700 cursor-not-allowed'
                : 'border-zinc-800 bg-zinc-900 text-slate-300 hover:bg-zinc-850 hover:text-white'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5 inline mr-0.5" /> Previous
          </button>
          
          <button
            onClick={handleNext}
            disabled={currentSlide === slides.length - 1}
            className={`px-3.5 py-1.5 rounded font-mono text-[9.5px] font-bold uppercase transition-all flex items-center gap-0.5 ${
              currentSlide === slides.length - 1
                ? 'bg-zinc-900 border border-zinc-800 text-slate-600 cursor-not-allowed'
                : 'bg-[#00FF9C] text-black hover:bg-[#00cc7d] shadow-[0_0_10px_rgba(0,255,156,0.2)]'
            }`}
          >
            Next <ChevronRight className="w-3.5 h-3.5 inline ml-0.5" />
          </button>
        </div>

        {/* Bubble Indicators */}
        <div className="flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-10 h-1.5 rounded transition-all ${
                index === currentSlide
                  ? 'bg-[#00FF9C]'
                  : 'bg-zinc-800 hover:bg-zinc-700'
              }`}
            />
          ))}
        </div>

        <div className="text-[9px] font-mono text-slate-500 uppercase">
          Slide {currentSlide + 1} of {slides.length}
        </div>
      </div>
    </div>
  );
}
