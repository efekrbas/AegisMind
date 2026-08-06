# 🛡️ AegisMind
> **Autonomous Infrastructure Monitoring & Self-Healing Platform**  
> *Built for the INTO the Midnight Hackathon (AI Track)*

AegisMind is a next-generation observability and remediation platform powered by AI agents. Designed for modern distributed systems, it provides real-time telemetry analysis, autonomous root cause detection, and automated self-healing mechanisms. 

To ensure enterprise-grade security and trust, AegisMind integrates natively with the **Midnight Network** to generate **Zero-Knowledge (ZK) Proofs** of all autonomous remediation actions. This guarantees an immutable, verifiable audit trail of AI decisions without ever leaking underlying sensitive company telemetry data to the public ledger.

All of this is visualized through an interactive, cyberpunk-inspired 3D globe and a glassmorphic Next.js command center.

## ✨ Core Features
- **Zero-Knowledge Audit Trails (Midnight Integration)**: RCA (Root Cause Analysis) payloads and remediation steps are cryptographically verified via ZK snarks and committed to the Midnight blockchain.
- **Dual-Agent AI Engine**: Features a Telemetry Analyzer to parse logs/metrics and a Remediator to execute localized repair scripts dynamically.
- **Dynamic Skill Registry**: Automatically ingests declarative and programmatic tools from a local repository to expand AI capabilities without rebuilding the app.
- **3D Infrastructure Visualizer**: React Three Fiber-powered network globe that renders nodes dynamically based on real-time health data with custom bloom shaders.
- **Live Agent Console**: Real-time terminal feed streaming AI logic, ZK proof generation, and ledger transaction confirmations directly to the dashboard.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Infrastructure
        M[System Logs & Metrics]
    end

    subgraph AegisMind Core [AegisMind Dual-Agent Engine]
        TA[Telemetry Analyzer Agent]
        RA[Remediation Agent]
    end

    subgraph Midnight Network [Midnight ZK Blockchain]
        ZK[ZK Proving Circuit]
        L[Midnight Ledger]
    end

    subgraph Frontend Client
        UI[Glassmorphic React HUD]
        3D((Three.js 3D Canvas))
    end

    %% Data Flow
    M -->|Streams Data| TA
    TA -->|Generates RCA Payload| RA
    
    RA -->|Requests Proof| ZK
    ZK -->|Commits Audit Trail| L
    
    RA -->|Streams Agent Logic & ZK tx| UI
    UI -->|Triggers Node Animations| 3D
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js v18+

### 1. Clone & Install
```bash
# Clone the repository
git clone https://github.com/your-username/aegismind.git
cd aegismind

# Install all necessary dependencies (Next.js, Tailwind v4, Three.js, etc.)
npm install
```

### 2. Run the Command Center
```bash
# Boot the Next.js App Router server
npm run dev
```
Navigate to `http://localhost:3000` to interact with the autonomous core and watch the Midnight ZK proofs generate in real-time.

---

## 🧠 Payload & Status Reference

### Agent RCA (Root Cause Analysis) JSON Payload
When the Telemetry Analyzer detects an anomaly, it generates the following structured payload to hand off to the Remediator:

```json
{
  "severity": "CRITICAL",
  "rootCause": "Severe resource exhaustion likely due to an infinite loop and memory leak in the core processor.",
  "affectedNodes": [
    "node-cluster-1-worker"
  ],
  "remediationSteps": [
    "restart_container", 
    "flush_cache"
  ]
}
```

### ZK Proof Generation (Mocked)
Once the remediation successfully completes, AegisMind invokes `lib/midnight.ts` to simulate compiling the ZK circuit, hashing the RCA payload securely, and committing the transaction to the Midnight Testnet.

---
*Built with Next.js 15, React 19, Tailwind CSS v4, Three.js, and designed for the Midnight Network.*