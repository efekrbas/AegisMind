import { useCallback, useEffect, useRef, useState } from "react";
import { MidnightZKService } from "@/lib/midnight";
import {
  AMBIENT_LOGS,
  INCIDENT_TEMPLATES,
  SEED_NODES,
  clockStamp,
  stepsForIncident,
  type Incident,
  type RegionNode,
  type Severity,
} from "@/lib/aegis";

export interface ConsoleLine {
  id: string;
  ts: string;
  text: string;
  kind: "cmd" | "ok" | "warn" | "sys";
}

let seq = 0;
const uid = () => `x${++seq}${Math.random().toString(36).slice(2, 6)}`;

const BOOT: ConsoleLine[] = [
  { id: uid(), ts: "00:00:00", text: "aegismind agent v4.2.1 :: autonomous runtime online", kind: "sys" },
  { id: uid(), ts: "00:00:00", text: "loaded 8 skills from registry · signatures verified", kind: "ok" },
  { id: uid(), ts: "00:00:00", text: "connecting to Midnight Testnet...", kind: "sys" },
  { id: uid(), ts: "00:00:01", text: "ZK proving circuits loaded · ledger connected", kind: "ok" },
  { id: uid(), ts: "00:00:01", text: "watching 12 nodes · telemetry stream established", kind: "ok" },
  { id: uid(), ts: "00:00:01", text: "awaiting anomaly signal ...", kind: "sys" },
];

export function useAegis() {
  const [nodes, setNodes] = useState<RegionNode[]>(SEED_NODES);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lines, setLines] = useState<ConsoleLine[]>(BOOT);
  const [autoMode, setAutoMode] = useState(true);
  const [pending, setPending] = useState<Incident | null>(null);
  const [uptime, setUptime] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const autoRef = useRef(autoMode);
  autoRef.current = autoMode;

  const push = useCallback((text: string, kind: ConsoleLine["kind"] = "sys") => {
    setLines((prev) => [...prev.slice(-120), { id: uid(), ts: clockStamp(), text, kind }]);
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
  }, []);

  useEffect(() => {
    return () => timers.current.forEach(clearTimeout);
  }, []);

  /* metric jitter + uptime */
  useEffect(() => {
    const i = setInterval(() => {
      setUptime((u) => u + 1);
      setNodes((prev) =>
        prev.map((n) => {
          const drift = n.state === "healthy" ? 4 : 14;
          const base = n.state === "critical" ? 1.6 : 1;
          return {
            ...n,
            cpu: clamp(n.cpu + rand(-drift, drift), n.state === "critical" ? 78 : 18, n.state === "critical" ? 99 : 74),
            memory: clamp(n.memory + rand(-drift, drift), n.state === "critical" ? 82 : 30, n.state === "critical" ? 99 : 79),
            latency: Math.round(clamp(n.latency + rand(-3, 3), 11, 60) * base),
          };
        }),
      );
    }, 2000);
    return () => clearInterval(i);
  }, []);

  const addIncident = useCallback((inc: Incident) => {
    setIncidents((prev) => [inc, ...prev].slice(0, 40));
  }, []);

  /* ambient feed */
  useEffect(() => {
    const i = setInterval(() => {
      const tpl = pick(AMBIENT_LOGS);
      const node = pick(SEED_NODES);
      addIncident({
        id: uid(),
        ts: clockStamp(),
        nodeId: node.id,
        severity: tpl.severity,
        title: tpl.title,
        message: tpl.message,
        rca: {
          summary: `${tpl.title} on ${node.label}. No autonomous action required — signal remains inside tolerance envelope.`,
          signal: tpl.message,
          confidence: 0.72,
          blastRadius: "None · advisory only",
          remediation: "Continue passive monitoring",
        },
      });
    }, 7000);
    return () => clearInterval(i);
  }, [addIncident]);

  const remediate = useCallback(
    (inc: Incident) => {
      setPending(null);
      setNodes((prev) => prev.map((n) => (n.id === inc.nodeId ? { ...n, state: "healing" } : n)));
      push(`remediation plan accepted for ${inc.nodeId.toUpperCase()}`, "ok");
      const steps = stepsForIncident(inc.title);
      steps.forEach((s, idx) => {
        later(() => {
          push(`[${idx + 1}] ${s}`, idx === steps.length - 1 ? "ok" : "cmd");
        }, 1100 * (idx + 1));
      });
      
      const zkDelay = 1100 * (steps.length + 1);
      
      // Execute the actual Midnight ZK logic async
      later(async () => {
        push("generating ZK proof for RCA payload ...", "sys");
        const proofHash = await MidnightZKService.generateRemediationProof(inc.rca);
        push(`ZK proof verified [snark: ${proofHash.slice(0, 12)}...]`, "ok");
        
        push("submitting encrypted audit trail to Midnight Network ...", "sys");
        const txId = await MidnightZKService.commitToLedger(proofHash);
        push(`transaction confirmed on Midnight ledger [tx: ${txId.slice(0, 16)}...]`, "ok");

        setNodes((prev) =>
          prev.map((n) =>
            n.id === inc.nodeId
              ? { ...n, state: "healthy", cpu: rand(28, 48), memory: rand(38, 58), latency: rand(14, 24) }
              : n,
          ),
        );
        push("self-healing cycle complete · cluster nominal", "ok");
        addIncident({
          id: uid(),
          ts: clockStamp(),
          nodeId: inc.nodeId,
          severity: "INFO",
          title: "Incident auto-resolved",
          message: `${inc.title} remediated by autonomous agent in ${steps.length} steps.`,
          rca: {
            summary: `Autonomous remediation succeeded. ZK audit trail written to Midnight. ${inc.rca.summary}`,
            signal: "all probes green",
            confidence: 0.99,
            blastRadius: "Contained · no customer impact",
            remediation: "Post-incident snapshot written to registry",
          },
        });
      }, zkDelay);
    },
    [addIncident, later, push],
  );

  const runDiagnostic = useCallback(() => {
    const tpl = pick(INCIDENT_TEMPLATES);
    const node = pick(SEED_NODES.filter((n) => n.id !== "us-east"));
    const inc: Incident = {
      id: uid(),
      ts: clockStamp(),
      nodeId: node.id,
      severity: tpl.severity,
      title: tpl.title,
      message: tpl.message,
      rca: tpl.rca,
    };
    setNodes((prev) => prev.map((n) => (n.id === node.id ? { ...n, state: "critical" } : n)));
    addIncident(inc);
    setSelectedId(inc.id);
    push(`anomaly detected :: ${node.label} :: ${tpl.title}`, "warn");
    push(`root cause analysis complete · confidence ${(tpl.rca.confidence * 100).toFixed(0)}%`, "sys");

    if (autoRef.current) {
      later(() => remediate(inc), 1400);
    } else {
      push("manual approval mode — remediation plan held for operator sign-off", "warn");
      setPending(inc);
    }
  }, [addIncident, later, push, remediate]);

  const selected = incidents.find((i) => i.id === selectedId) ?? null;
  const criticalCount = nodes.filter((n) => n.state === "critical").length;
  const healingCount = nodes.filter((n) => n.state === "healing").length;
  const systemState: "optimal" | "healing" | "critical" =
    criticalCount > 0 ? "critical" : healingCount > 0 ? "healing" : "optimal";

  const avgLatency = Math.round(nodes.reduce((a, n) => a + n.latency, 0) / nodes.length);

  return {
    nodes,
    incidents,
    selected,
    selectIncident: setSelectedId,
    lines,
    autoMode,
    setAutoMode,
    pending,
    approve: () => pending && remediate(pending),
    dismiss: () => {
      if (!pending) return;
      push("remediation plan rejected by operator", "warn");
      setPending(null);
    },
    runDiagnostic,
    systemState,
    avgLatency,
    healthyCount: nodes.length - criticalCount - healingCount,
    uptime,
  };
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] as T;
}
function rand(a: number, b: number) {
  return Math.round(a + Math.random() * (b - a));
}
function clamp(v: number, a: number, b: number) {
  return Math.min(b, Math.max(a, v));
}
