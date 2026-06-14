import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { SCENARIOS, KNOWLEDGE_BASE } from './src/data';
import { securityGraph } from './src/securityGraph';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// RAG matching logic based on keyword overlap
function getRelevantKB(text: string): string {
  if (!text) return '';
  const searchStr = text.toLowerCase();
  const matched = KNOWLEDGE_BASE.filter((item) => {
    const titleMatch = item.title.toLowerCase().includes(searchStr);
    const descMatch = item.description.toLowerCase().includes(searchStr);
    const remMatch = item.remediation.toLowerCase().includes(searchStr);
    const stdMatch = item.standard?.toLowerCase().includes(searchStr);
    
    if (titleMatch || descMatch || remMatch || stdMatch) return true;
    
    const keywords = ['log4j', 'sql', 'injection', 's3', 'bucket', 'root', 'docker', 'brute', 'ssh', 'nist', 'compliance', 'iso'];
    return keywords.some((kw) => searchStr.includes(kw) && (item.title.toLowerCase().includes(kw) || item.description.toLowerCase().includes(kw)));
  });

  if (matched.length === 0) {
    return JSON.stringify(KNOWLEDGE_BASE.slice(0, 3), null, 2);
  }
  return JSON.stringify(matched, null, 2);
}

// REST route to fetch pre-populated simulator templates
app.get('/api/security/scenarios', (req, res) => {
  res.json(SCENARIOS);
});

// REST route to search/query the local static RAG database directly
app.post('/api/security/kb', (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Query parameter is required' });
  }
  const kbData = getRelevantKB(query);
  try {
    res.json(JSON.parse(kbData));
  } catch (err) {
    res.json({ raw: kbData });
  }
});

// REST route to orchestrate the multi-agent security pipeline through LangGraph
app.post('/api/security/orchestrate', async (req, res) => {
  const { inputType, rawInput, affectedComponent = 'primary-gateway', selectedLLM = 'gemini-2.5-flash' } = req.body;

  if (!rawInput) {
    return res.status(400).json({ error: 'Raw input content is required' });
  }

  try {
    const startOverall = Date.now();
    
    // Retrieve initial RAG context
    const relevantKBContext = getRelevantKB(rawInput);

    // Call LangGraph Security Orchestrator StateGraph compile pipeline
    const finalState = await securityGraph.invoke({
      inputType,
      rawInput,
      affectedComponent,
      relevantKBContext,
      selectedLLM,
    });

    const overallTimeMs = Date.now() - startOverall;
    const splitTimeMs = Math.round(overallTimeMs / 5);

    // Format agent execution stages in structured cascade order for rendering
    const executions = [
      {
        agentId: 'log-monitor',
        agentName: 'Log Monitor Agent',
        status: 'completed' as const,
        input: rawInput,
        output: finalState.logMonitorOutput,
        durationMs: splitTimeMs,
      },
      {
        agentId: 'threat-intel',
        agentName: 'Threat Intelligence Agent',
        status: 'completed' as const,
        input: finalState.logMonitorOutput,
        output: finalState.threatIntelOutput,
        durationMs: splitTimeMs,
      },
      {
        agentId: 'vuln-scanner',
        agentName: 'Vulnerability Scanner Agent',
        status: 'completed' as const,
        input: rawInput,
        output: finalState.vulnScannerOutput,
        durationMs: splitTimeMs,
      },
      {
        agentId: 'incident-response',
        agentName: 'Incident Response Agent',
        status: 'completed' as const,
        input: `Log: ${finalState.logMonitorOutput}\nVuln: ${finalState.vulnScannerOutput}`,
        output: finalState.incidentResponseOutput,
        durationMs: splitTimeMs,
      },
      {
        agentId: 'policy-checker',
        agentName: 'Policy Checker Agent',
        status: 'completed' as const,
        input: `Severity: ${finalState.threatSeverity}\nVuln: ${finalState.vulnScannerOutput}`,
        output: finalState.policyOutput,
        durationMs: splitTimeMs,
      },
    ];

    const result = {
      inputType,
      rawInput,
      routingOrder: [
        'Log Monitor Agent',
        'Threat Intelligence Agent',
        'Vulnerability Scanner Agent',
        'Incident Response Agent',
        'Policy Checker Agent',
      ],
      executions,
      summary: {
        threatDetected: finalState.threatDetected,
        threatSeverity: finalState.threatSeverity || 'LOW',
        primaryMitigation: finalState.incidentResponseOutput ? finalState.incidentResponseOutput.slice(0, 180) + '...' : '',
        complianceImpact: finalState.policyOutput ? finalState.policyOutput.slice(0, 180) + '...' : '',
      },
      synopsis: finalState.synopsis,
    };

    res.json(result);
  } catch (error: any) {
    console.error('Orchestration failure:', error);
    res.status(500).json({ error: `AI Orchestration (LangGraph Flow) failed: ${error.message || error}` });
  }
});

// Configure Vite integration for Dev or Serve Static Assets for Prod
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lead Cybersecurity AI Orchestrator running on http://localhost:${PORT}`);
  });
}

startServer();
