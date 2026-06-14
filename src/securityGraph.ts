import { ChatOpenAI } from "@langchain/openai";
import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import dotenv from "dotenv";

dotenv.config();

export interface AgentState {
  inputType: string;
  rawInput: string;
  affectedComponent: string;
  relevantKBContext: string;
  logMonitorOutput: string;
  threatIntelOutput: string;
  vulnScannerOutput: string;
  incidentResponseOutput: string;
  policyOutput: string;
  synopsis: string;
  threatDetected: boolean;
  threatSeverity: string;
  selectedLLM?: string;
}

// Annotation setup for v0.2+ LangGraph compatibility
export const SecurityStateAnnotation = Annotation.Root({
  inputType: Annotation<string>(),
  rawInput: Annotation<string>(),
  affectedComponent: Annotation<string>(),
  relevantKBContext: Annotation<string>(),
  logMonitorOutput: Annotation<string>(),
  threatIntelOutput: Annotation<string>(),
  vulnScannerOutput: Annotation<string>(),
  incidentResponseOutput: Annotation<string>(),
  policyOutput: Annotation<string>(),
  synopsis: Annotation<string>(),
  threatDetected: Annotation<boolean>({
    reducer: (x: boolean, y: boolean) => y !== undefined ? y : x,
    default: () => false,
  }),
  threatSeverity: Annotation<string>({
    reducer: (x: string, y: string) => y ?? x,
    default: () => "NONE",
  }),
  selectedLLM: Annotation<string>({
    reducer: (x: string, y: string) => y ?? x,
    default: () => "gemini-2.5-flash",
  }),
});

// Helper getter function to initialize ChatOpenAI via direct Google Gemini API compatibility
function getLLM(selectedLLM?: string): ChatOpenAI {
  const modelToUse = selectedLLM || "gemini-2.5-flash";
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    throw new Error("No Gemini API key found in your environment. Please configure GEMINI_API_KEY.");
  }
  let directModel = modelToUse;
  if (directModel.startsWith("google/")) {
    directModel = directModel.replace("google/", "");
  }
  return new ChatOpenAI({
    apiKey: geminiKey,
    configuration: {
      baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
    },
    model: directModel,
    temperature: 0.1,
  });
}

// 1. Log Monitor Agent Node
export async function logMonitorNode(state: typeof SecurityStateAnnotation.State): Promise<Partial<typeof SecurityStateAnnotation.State>> {
  try {
    const chat = getLLM(state.selectedLLM);
    const prompt = `You are the Log Monitor Agent. Your task is to ingest server/network operational logs or context and identify unusual patterns or security anomalies.

    - Target Affected Component: ${state.affectedComponent}
    - Type of Input: ${state.inputType}
    - Telemetry Data:
    ${state.rawInput}

    Analyze traffic, payloads, state shifts, or authorization failure sequences.
    Return a highly comprehensive, paragraph-long audit starting with "[Log Monitor Agent]". Be technically rigorous and point out details like timestamps, source IPs, and injection terms if any.`;

    const res = await chat.invoke(prompt);
    const content = typeof res.content === "string" ? res.content : JSON.stringify(res.content);

    // Dynamic heuristic detection of security compromises
    const textLower = content.toLowerCase();
    const threatDetected = textLower.includes("cve-") ||
      textLower.includes("exploit") ||
      textLower.includes("attack") ||
      textLower.includes("vulnerab") ||
      textLower.includes("compromise") ||
      textLower.includes("unauthorized") ||
      textLower.includes("ldap") ||
      textLower.includes("injection") ||
      textLower.includes("failed password");

    return {
      logMonitorOutput: content,
      threatDetected,
    };
  } catch (error: any) {
    console.error("error at logMonitorNode:", error);
    return {
      logMonitorOutput: `[Log Monitor Agent] Error executing telemetry node parsing: ${error.message || error}`,
      threatDetected: false,
    };
  }
}

// 2. Threat Intelligence Agent Node
export async function threatIntelNode(state: typeof SecurityStateAnnotation.State): Promise<Partial<typeof SecurityStateAnnotation.State>> {
  try {
    const chat = getLLM(state.selectedLLM);
    const prompt = `You are the Threat Intelligence Agent. Your job is to correlate active log logs or code vulnerabilities with external global threat intelligence sources, MITRE ATT&CK guidelines, and known CVE databases.

    - Log Monitor Findings:
    ${state.logMonitorOutput}

    - Security Knowledge Context retrieved from RAG:
    ${state.relevantKBContext}

    Correlate known CVE payloads, threat vectors, risk level of active payloads (such as LDAP queries, direct JDBC headers, SQL tokens). 
    Return a detailed analysis starting with "[Threat Intelligence Agent]" explaining CVE connections, severe vectors, and target details.`;

    const res = await chat.invoke(prompt);
    const content = typeof res.content === "string" ? res.content : JSON.stringify(res.content);

    return {
      threatIntelOutput: content,
    };
  } catch (error: any) {
    return {
      threatIntelOutput: `[Threat Intelligence Agent] Offline correlation error: ${error.message || error}`,
    };
  }
}

// 3. Vulnerability Scanner Agent Node
export async function vulnScannerNode(state: typeof SecurityStateAnnotation.State): Promise<Partial<typeof SecurityStateAnnotation.State>> {
  try {
    const chat = getLLM(state.selectedLLM);
    const prompt = `You are the Vulnerability Scanner Agent. Look at static artifacts like code triggers, Docker rules, or YAML configurations to detect weaknesses.

    - Material Type: ${state.inputType}
    - Original Payload:
    ${state.rawInput}

    - Context Log Monitor Findings:
    ${state.logMonitorOutput}

    Highlight precise coding issues, unsanitized concatenation SQL routes, root security flags, open public configurations, or lack of authorization parameters.
    Provide a paragraph stating findings starting with "[Vulnerability Scanner Agent]".`;

    const res = await chat.invoke(prompt);
    const content = typeof res.content === "string" ? res.content : JSON.stringify(res.content);

    // Quantify risk severity
    let threatSeverity = "LOW";
    const combinedHistory = (state.rawInput + " " + content + " " + state.logMonitorOutput).toLowerCase();
    if (combinedHistory.includes("log4j") || combinedHistory.includes("log4shell") || combinedHistory.includes("rc_") || combinedHistory.includes("remote code execution") || combinedHistory.includes("critical")) {
      threatSeverity = "CRITICAL";
    } else if (combinedHistory.includes("sqli") || combinedHistory.includes("sql injection") || combinedHistory.includes("root") || combinedHistory.includes("brute") || combinedHistory.includes("unauthorized")) {
      threatSeverity = "HIGH";
    } else if (combinedHistory.includes("warning") || combinedHistory.includes("mfa") || combinedHistory.includes("compliance")) {
      threatSeverity = "MEDIUM";
    }

    return {
      vulnScannerOutput: content,
      threatSeverity,
    };
  } catch (error: any) {
    return {
      vulnScannerOutput: `[Vulnerability Scanner Agent] Node audit error: ${error.message || error}`,
      threatSeverity: "LOW",
    };
  }
}

// 4. Incident Response Agent Node
export async function incidentResponseNode(state: typeof SecurityStateAnnotation.State): Promise<Partial<typeof SecurityStateAnnotation.State>> {
  try {
    const chat = getLLM(state.selectedLLM);
    const prompt = `You are the Incident Response Agent. Your role is to build a thorough step-by-step mitigation containment blueprint based on reports.

    - Active Severity Level: ${state.threatSeverity}
    - Log monitor: ${state.logMonitorOutput}
    - Threat Intelligence: ${state.threatIntelOutput}
    - Vulnerability details: ${state.vulnScannerOutput}

    Return a comprehensive markdown guide starting with "[Incident Response Agent]" detailing:
    1. IMMEDIATE CONTAINMENT ACTIONS (WAF, Firewall commands, token revocations, connection drops, cluster limits).
    2. SANITIZED remediated code or configuration patch blocks.
    3. STEP-BY-STEP operational tasks.`;

    const res = await chat.invoke(prompt);
    const content = typeof res.content === "string" ? res.content : JSON.stringify(res.content);

    return {
      incidentResponseOutput: content,
    };
  } catch (error: any) {
    return {
      incidentResponseOutput: `[Incident Response Agent] Code pipeline response compiling failed: ${error.message || error}`,
    };
  }
}

// 5. Policy Checker Agent Node
export async function policyCheckerNode(state: typeof SecurityStateAnnotation.State): Promise<Partial<typeof SecurityStateAnnotation.State>> {
  try {
    const chat = getLLM(state.selectedLLM);
    const prompt = `You are the Policy Checker Agent. Align current threat postures with compliance standard requirements (NIST CSF PR.AC-1, ISO 27001 A.8.15, and SOC2 logical credentials).

    - Log monitor details: ${state.logMonitorOutput}
    - Vulnerability: ${state.vulnScannerOutput}
    
    RAG Regulations data:
    ${state.relevantKBContext}

    Assess violated organizational compliance structures.
    Provide an output starting with "[Policy Checker Agent]" including gap evaluations and realignment action policies.`;

    const res = await chat.invoke(prompt);
    const content = typeof res.content === "string" ? res.content : JSON.stringify(res.content);

    return {
      policyOutput: content,
    };
  } catch (error: any) {
    return {
      policyOutput: `[Policy Checker Agent] ISO/NIST validation check failed: ${error.message || error}`,
    };
  }
}

// 6. Leader Orchestrator Synthesis Node
export async function orchestratorSynthesisNode(state: typeof SecurityStateAnnotation.State): Promise<Partial<typeof SecurityStateAnnotation.State>> {
  try {
    const chat = getLLM(state.selectedLLM);
    const prompt = `You are the Lead Cybersecurity AI Orchestrator, an elite GenAI SecOps coordinator.
    Your mission is to synthesize reports from 5 specialized agent nodes into a unified master "EXECUTIVE SECURITY DIRECTIVE".

    Specialized reports:
    1. Log Monitor: ${state.logMonitorOutput}
    2. Threat Intelligence: ${state.threatIntelOutput}
    3. Vulnerability Scanner: ${state.vulnScannerOutput}
    4. Incident Response: ${state.incidentResponseOutput}
    5. Policy Checker: ${state.policyOutput}

    Format a breathtaking security summary in clean Markdown. Include:
    - **Incident Identification & Impact Rating**: High-visibility score.
    - **Incident Timeline Sequence**: Step analysis of how the vector applies.
    - **Strategic Remediation Blueprint**: Patch recommendation overview.

    Always maintain high professional composure and technical authority.`;

    const res = await chat.invoke(prompt);
    const content = typeof res.content === "string" ? res.content : JSON.stringify(res.content);

    return {
      synopsis: content,
    };
  } catch (error: any) {
    return {
      synopsis: `### EXECUTIVE DIRECTIVE FAILURE\n\nUnable to synthetically align agent node logs. Reason: ${error.message || error}`,
    };
  }
}

// Configure StateGraph Flow
const workflow = new StateGraph(SecurityStateAnnotation)
  .addNode("log_monitor", logMonitorNode)
  .addNode("threat_intel", threatIntelNode)
  .addNode("vuln_scanner", vulnScannerNode)
  .addNode("incident_response", incidentResponseNode)
  .addNode("policy_checker", policyCheckerNode)
  .addNode("orchestrator_synthesis", orchestratorSynthesisNode);

// Linear cascading state dependency pipeline
workflow.addEdge(START, "log_monitor");
workflow.addEdge("log_monitor", "threat_intel");
workflow.addEdge("threat_intel", "vuln_scanner");
workflow.addEdge("vuln_scanner", "incident_response");
workflow.addEdge("incident_response", "policy_checker");
workflow.addEdge("policy_checker", "orchestrator_synthesis");
workflow.addEdge("orchestrator_synthesis", END);

export const securityGraph = workflow.compile();
