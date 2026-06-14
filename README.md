# 🛡️ Cybersecurity AI Orchestrator

An advanced multi-agent security automation system powered by **Gemini 2.5** and built with **React**, **Express**, and **LangGraph**. This application simulates a live Security Operations Center (SOC) dashboard that ingest inputs (logs, code fragments, static configs, reports) and orchestrates collaborative AI agents to analyze, isolate, and remediate cyber threats in real-time.

---

## 🚀 Key Features

- **Multi-Agent Orchestration**: Outfitted with five specialized LangGraph-driven AI security agents working in a structured DAG pipeline:
  1. **Log Monitor Agent**: Ingests operational logs to identify unusual traffic patterns, authorization failures, and anomaly footprints.
  2. **Threat Intelligence Agent**: Correlates telemetry against global CVEs, MITRE ATT&CK concepts, and external threat knowledge bases.
  3. **Vulnerability Scanner Agent**: Conducts deep static scans on configuration scripts or code templates to catch structural vulnerabilities.
  4. **Incident Response Agent**: Prescribes precise, time-sensitive containment mechanisms (e.g., firewall modifications, container isolation).
  5. **Policy & Compliance Agent**: Evaluates compliance posture against industry standards like CIS Benchmarks, GDPR, and HIPAA.
- **Dynamic Threat Graphs**: Visualizes the flow of security context between agents as they collaborate, highlighting the detection status and threat severity.
- **Direct Gemini Direct API Core**: Built on the direct OpenAI-compatible endpoint of Google Gemini (`generativelanguage.googleapis.com/v1beta/openai`), ensuring rapid responses, complete endpoint resilience, and zero third-party routing dependencies.
- **Model Variety Support**: Offers flexible toggling between:
  - `gemini-2.5-flash`: Optimized, low-latency, balanced inference.
  - `gemini-2.5-pro`: Deep analytical reasoning for complex intrusion chains.

---

## 🛠️ Technical Stack

- **Frontend**: SPA framework using **React 19**, styled beautifully with **Tailwind CSS**, and interactive transitions powered by **Motion**.
- **Backend**: Lightweight proxy server using **Express** with high-speed compilation bundlers via **esbuild** / **tsx**.
- **Orchestration**: State management and agent workflow defined elegantly using `@langchain/langgraph` to persist systemic annotations and multi-agent execution steps.

---

## 🔧 Setup & Configuration

### Prerequisites
- Node.js (v18+)

### Environment Setup
Create a `.env` file in the root directory or configure your system environment with your Gemini API key:

```env
# Google Gemini API Key
GEMINI_API_KEY="your_gemini_api_key_here"
```

### Installation
Install the project dependencies:
```bash
npm install
```

### Run in Development
Start the Express server and Vite development bundler concurrently:
```bash
npm run dev
```
The server binds to port `3000`. You can preview the application in your browser at `http://localhost:3000`.

### Production Build & Deploy
Build a highly optimized production bundle:
```bash
npm run build
```
Start the production server:
```bash
npm run start
```

---

## 📊 Workflow & Architecture

1. **Ingress**: Users submit raw logs or code blocks through the interactive SOC terminal interface.
2. **Analysis Routing**: The input is injected into the LangGraph state machine. Each node represents a secure sandbox where an agent processes specific aspects.
3. **Graph Execution**: 
   - `Log Monitor` parses the telemetry -> detects active threats.
   - `Threat Intel` correlates the anomaly with internal knowledge databases and CVE matrices.
   - `Vulnerability Scanner` extracts weaknesses from static materials.
   - `Incident Response` computes defensive isolations.
   - `Compliance` validates regulatory compliance.
4. **Dashboard Update**: The frontend dynamic graph registers step-by-step progress, rendering real-time stream summaries, severity classification, and playbooks.
