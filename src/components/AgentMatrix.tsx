import React from 'react';
import { Terminal, ShieldAlert, Cpu, Zap, CheckSquare, Server, Pocket, UserCheck, Play } from 'lucide-react';
import { AgentInfo, AgentExecution } from '../types';

interface AgentMatrixProps {
  agents: AgentInfo[];
  executions: AgentExecution[];
  currentRunningAgent: string | null;
  onSelectAgent: (agentId: string) => void;
  selectedAgentId: string | null;
}

export default function AgentMatrix({
  agents,
  executions,
  currentRunningAgent,
  onSelectAgent,
  selectedAgentId,
}: AgentMatrixProps) {
  
  const getAgentIcon = (id: string, colorClass: string) => {
    switch (id) {
      case 'log-monitor':
        return <Terminal className={`w-5 h-5 text-emerald-400`} />;
      case 'threat-intel':
        return <ShieldAlert className={`w-5 h-5 text-amber-400`} />;
      case 'vuln-scanner':
        return <Cpu className={`w-5 h-5 text-blue-400`} />;
      case 'incident-response':
        return <Zap className={`w-5 h-5 text-rose-400`} />;
      case 'policy-checker':
        return <CheckSquare className={`w-5 h-5 text-violet-400`} />;
      default:
        return <Server className={`w-5 h-5 text-slate-400`} />;
    }
  };

  const getColorTheme = (color: string) => {
    switch (color) {
      case 'emerald':
        return {
          bg: 'bg-emerald-950/20',
          border: 'border-emerald-800/50',
          activeBorder: 'border-emerald-400',
          text: 'text-emerald-400',
          accent: 'bg-emerald-500',
          badge: 'bg-emerald-950 text-emerald-400 border border-emerald-800/60',
        };
      case 'amber':
        return {
          bg: 'bg-amber-950/20',
          border: 'border-amber-800/50',
          activeBorder: 'border-amber-400',
          text: 'text-amber-400',
          accent: 'bg-amber-500',
          badge: 'bg-amber-950 text-amber-400 border border-amber-800/60',
        };
      case 'blue':
        return {
          bg: 'bg-blue-950/20',
          border: 'border-blue-800/40',
          activeBorder: 'border-blue-400',
          text: 'text-blue-400',
          accent: 'bg-blue-500',
          badge: 'bg-blue-950 text-blue-400 border border-blue-800/60',
        };
      case 'rose':
        return {
          bg: 'bg-rose-950/20',
          border: 'border-rose-800/40',
          activeBorder: 'border-rose-400',
          text: 'text-rose-400',
          accent: 'bg-rose-500',
          badge: 'bg-rose-950 text-rose-400 border border-rose-800/60',
        };
      case 'violet':
        return {
          bg: 'bg-violet-950/20',
          border: 'border-violet-800/40',
          activeBorder: 'border-violet-400',
          text: 'text-violet-400',
          accent: 'bg-violet-500',
          badge: 'bg-violet-950 text-violet-400 border border-violet-800/60',
        };
      default:
        return {
          bg: 'bg-slate-950/20',
          border: 'border-slate-800',
          activeBorder: 'border-slate-400',
          text: 'text-slate-400',
          accent: 'bg-slate-500',
          badge: 'bg-slate-900 text-slate-400',
        };
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Server className="w-3.5 h-3.5 text-slate-500" />
          Specialized Agent Command Matrix
        </h3>
        {currentRunningAgent && (
          <span className="text-[10px] bg-sky-950 text-sky-400 px-2 py-0.5 rounded border border-sky-850 flex items-center gap-1 font-mono animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            DISPATCHING ACTIVE THREAD
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid grid-cols-5 gap-3">
        {agents.map((agent) => {
          const execution = executions.find((e) => e.agentId === agent.id);
          const isRunning = currentRunningAgent === agent.id;
          const isCompleted = execution && execution.status === 'completed';
          const theme = getColorTheme(agent.color);
          const isSelected = selectedAgentId === agent.id;

          return (
            <button
              key={agent.id}
              onClick={() => onSelectAgent(agent.id)}
              className={`text-left p-3.5 rounded-xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-40 ${theme.bg} ${
                isSelected 
                  ? `${theme.activeBorder} shadow-lg ring-1 ring-offset-slate-950 ring-${agent.color}-400/20`
                  : `${theme.border} hover:border-slate-700 hover:bg-slate-900/50`
              }`}
            >
              {/* Background scanning laser effect */}
              {isRunning && (
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-sky-500/5 to-transparent animate-[pulse_2s_infinite]" />
              )}

              {/* Status indicator top right */}
              <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
                {isRunning ? (
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-sky-500"></span>
                  </span>
                ) : isCompleted ? (
                  <span className={`w-2 h-2 rounded-full ${theme.accent}`} />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-slate-700" />
                )}
              </div>

              {/* Header Info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg bg-slate-950 border border-slate-800`}>
                    {getAgentIcon(agent.id, agent.color)}
                  </div>
                  <div className="font-mono text-[10px] text-slate-500">
                    {agent.id.toUpperCase()}
                  </div>
                </div>

                <div className="space-y-0.5">
                  <h4 className="font-semibold text-sm text-slate-100 tracking-tight leading-snug">
                    {agent.name.split(' ')[0]} {agent.name.split(' ')[1] || ''}
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-normal line-clamp-2">
                    {agent.description}
                  </p>
                </div>
              </div>

              {/* Footer status pill */}
              <div className="mt-3 pt-2 border-t border-slate-900/40 flex items-center justify-between text-[10px] font-mono">
                <span className="text-slate-500">STATUS</span>
                {isRunning ? (
                  <span className="text-sky-400 font-semibold uppercase tracking-wider">RUNNING...</span>
                ) : isCompleted ? (
                  <span className={`${theme.text} font-semibold uppercase tracking-wider flex items-center gap-1`}>
                    COMPLETED
                    <span className="text-[9px] text-slate-500">({execution?.durationMs}ms)</span>
                  </span>
                ) : (
                  <span className="text-slate-600 uppercase tracking-wider">IDLE</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
