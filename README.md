<div align="center">
  <h1>🛡️ AegisOps</h1>
  <p><strong>The Autonomous Software Operations Layer</strong></p>
  
  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
  [![Next.js](https://img.shields.io/badge/Next.js-14.0-black)](https://nextjs.org/)
  [![Prisma](https://img.shields.io/badge/Prisma-ORM-1B222D)](https://www.prisma.io/)
</div>

---

AegisOps is not just another coding assistant or generic chatbot. It is a complete **autonomous engineering workforce**. 

While standard coding agents focus strictly on implementation, AegisOps operates at the systems level. It autonomously observes your repositories, discovers vulnerabilities and regressions, delegates work to specialized AI agents, executes code changes, verifies the results, automatically recovers from test failures, and securely escalates high-risk operations to human engineers.

## ✨ Key Features

- 🧠 **Multi-Agent Topology**: Work is distributed among specialized agents (Mission Controller, Developer Agent, Security Agent, Testing Agent, Review Agent).
- 🔄 **Autonomous Self-Healing**: If a generated code change fails the testing suite, the Agentic Harness automatically routes the failure to the Debugging Agent to attempt a fix before escalating.
- 🛡️ **Deterministic Risk Engine**: Code changes are statically analyzed. Low-risk changes generate autonomous Pull Requests. High-risk changes (e.g., database schemas, CI workflows) trigger mandatory human approval loops.
- 📡 **Real-Time Observability**: Watch the AI workforce think and communicate in real-time. The Next.js AgentOps dashboard uses Server-Sent Events (SSE) to stream live terminal logs, A2A (Agent-to-Agent) communication, and MCP tool invocations.
- 🔌 **Model Context Protocol (MCP)**: Agents interact with the host system and GitHub securely via isolated MCP servers.
- 🔑 **Bring Your Own Key (BYOK)**: Native support for dynamically switching between flagship models (GPT-4o, Gemini 1.5 Pro, Claude 3.5 Sonnet, Kimi) based on task complexity.

---

## 🏗️ System Architecture

AegisOps is structured as a modern, type-safe TypeScript Monorepo:

```text
aegisops/
├── apps/
│   ├── api/            # Express backend, SQLite DB, Webhook listeners
│   ├── web/            # Next.js AgentOps UI, Real-time SSE streaming
│   └── worker/         # Long-running background Agentic Harness & EventBus
├── agents/
│   ├── core/           # Developer, Testing, Review Agents
│   └── security/       # Dedicated Security/Vulnerability Agent
├── shared/             # Model abstractions & dynamic routing logic
└── mcp/                # Model Context Protocol servers (GitHub, FileSystem)
```

### The Autonomous Loop
1. **Observe & Discover**: System detects a vulnerability or issue.
2. **Prioritize & Delegate**: Mission Controller activates and assigns the task to the Security Agent.
3. **Execute**: Security Agent utilizes MCP to read files, then delegates implementation to the Developer Agent via A2A messaging.
4. **Verify & Recover**: Testing Agent runs the CI suite. If tests fail, the Debugging Agent is invoked to recover autonomously.
5. **Assess Risk**: The deterministic Risk Engine classifies the final patch.
6. **Escalate or Deliver**: If `LOW` risk, an automated PR is generated via the GitHub MCP. If `HIGH` risk, the system halts and notifies a human via webhook.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18.x or higher
- npm 9.x or higher
- Git

### 1. Clone & Install
```bash
git clone https://github.com/griffin6569/aegisop1.git
cd aegisop1

# Install dependencies for all core modules
cd apps/api && npm install
cd ../web && npm install
cd ../worker && npm install
```

### 2. Database Initialization
AegisOps uses Prisma with a local SQLite database (`dev.db`) for the MVP to make setup instantaneous.
```bash
cd apps/api
npx prisma db push
```

### 3. Start the Platform
You need to run the API (for the EventBus and backend) and the Next.js Frontend (for the observability dashboard).

```bash
# Terminal 1: Start the Backend API (Port 4000)
cd apps/api
npm run dev

# Terminal 2: Start the AgentOps Dashboard (Port 3000)
cd apps/web
npm run dev
```

### 4. Configure Your Models
1. Navigate to `http://localhost:3000/settings` in your browser.
2. Click **Add Provider**.
3. Input your API credentials (e.g., OpenAI, Gemini, or a custom provider like Kimi with a custom Base URL).
4. *Security Note: Your API keys are encrypted at rest using AES-256-GCM and are never exposed to the frontend.*

---

## 📊 The AgentOps UI (Module 7)

The core innovation of AegisOps is its observability. Visit `http://localhost:3000/agentops` to view the control center.

The **Agent Activity Terminal** provides a real-time, color-coded stream of the autonomous workforce:
- 🔵 **[INFO]**: General Agent activity and task transitions.
- 🟢 **[TOOL]**: MCP invocations (e.g., `modify_file`, `create_commit`).
- 🟣 **[A2A]**: Inter-agent communication and delegations.
- 🟡 **[WARN]**: Verification failures and autonomous retry attempts.
- 🔴 **[ESCALATE]**: High-risk actions requiring human intervention.

To see the UI in action without connecting a live repository, run the deterministic demo script:
```bash
cd apps/worker
npx tsx scripts/run-demo.ts
```

---

## 🔐 Security & Governance

AegisOps is designed under the assumption that LLMs will occasionally hallucinate. 

1. **Strict Verification Pipeline**: An LLM is never trusted to merge its own code. It must pass the deterministic Testing Agent and the static Review Agent.
2. **Database EventBus**: Every single action, tool call, and A2A message is permanently recorded in the `AuditEvent` table for compliance and historical rollback.
3. **Approval Webhooks**: When a PR is flagged as high-risk, AegisOps pauses the mission. It listens for a specific GitHub Webhook (`pull_request: closed` + `merged: true`) triggered by a human engineer before it marks the mission as completed.

---

## 🤝 Contributing
Since AegisOps is built as a modular Agentic framework, contributing new Agents or MCP Tools is straightforward. 
1. Create a new directory in `agents/`.
2. Extend the `BaseAegisAgent` class.
3. Define your strict Zod `schema.ts`.
4. Register the agent in the `AgentRunner.ts` routing table.

## 📄 License
This project is licensed under the MIT License.
