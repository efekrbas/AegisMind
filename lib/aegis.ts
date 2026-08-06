export type NodeState = "healthy" | "critical" | "healing";
export type Severity = "CRITICAL" | "WARNING" | "INFO";

export interface RegionNode {
  id: string;
  label: string;
  region: string;
  lat: number;
  lon: number;
  state: NodeState;
  cpu: number;
  memory: number;
  latency: number;
}

export interface Incident {
  id: string;
  ts: string;
  nodeId: string;
  severity: Severity;
  title: string;
  message: string;
  rca: {
    summary: string;
    signal: string;
    confidence: number;
    blastRadius: string;
    remediation: string;
  };
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  latencyMs: number;
  runs: number;
  category: string;
}

export const SEED_NODES: RegionNode[] = [
  { id: "us-east", label: "US-East", region: "Ashburn, VA", lat: 39.0, lon: -77.5, state: "healthy", cpu: 41, memory: 58, latency: 14 },
  { id: "us-west", label: "US-West", region: "Portland, OR", lat: 45.5, lon: -122.7, state: "healthy", cpu: 33, memory: 47, latency: 21 },
  { id: "sa-east", label: "SA-East", region: "São Paulo", lat: -23.5, lon: -46.6, state: "healthy", cpu: 52, memory: 61, latency: 38 },
  { id: "eu-west", label: "EU-West", region: "Dublin, IE", lat: 53.3, lon: -6.2, state: "healthy", cpu: 47, memory: 55, latency: 17 },
  { id: "eu-central", label: "EU-Central", region: "Frankfurt, DE", lat: 50.1, lon: 8.7, state: "healthy", cpu: 39, memory: 64, latency: 19 },
  { id: "af-south", label: "AF-South", region: "Cape Town, ZA", lat: -33.9, lon: 18.4, state: "healthy", cpu: 28, memory: 44, latency: 44 },
  { id: "me-central", label: "ME-Central", region: "Dubai, AE", lat: 25.2, lon: 55.2, state: "healthy", cpu: 36, memory: 51, latency: 33 },
  { id: "ap-south", label: "AP-South", region: "Mumbai, IN", lat: 19.0, lon: 72.8, state: "healthy", cpu: 58, memory: 66, latency: 29 },
  { id: "ap-southeast", label: "AP-Southeast", region: "Singapore", lat: 1.3, lon: 103.8, state: "healthy", cpu: 44, memory: 59, latency: 26 },
  { id: "ap-east", label: "AP-East", region: "Tokyo, JP", lat: 35.6, lon: 139.7, state: "healthy", cpu: 49, memory: 53, latency: 22 },
  { id: "ap-northeast", label: "AP-Northeast", region: "Seoul, KR", lat: 37.5, lon: 127.0, state: "healthy", cpu: 35, memory: 49, latency: 24 },
  { id: "oc-southeast", label: "OC-Southeast", region: "Sydney, AU", lat: -33.8, lon: 151.2, state: "healthy", cpu: 31, memory: 42, latency: 41 },
];

export const NODE_LINKS: [string, string][] = [
  ["us-east", "eu-west"],
  ["us-east", "us-west"],
  ["us-east", "sa-east"],
  ["us-west", "ap-east"],
  ["eu-west", "eu-central"],
  ["eu-central", "me-central"],
  ["eu-central", "af-south"],
  ["me-central", "ap-south"],
  ["ap-south", "ap-southeast"],
  ["ap-southeast", "ap-east"],
  ["ap-east", "ap-northeast"],
  ["ap-southeast", "oc-southeast"],
  ["oc-southeast", "us-west"],
  ["sa-east", "af-south"],
];

export const SKILLS: Skill[] = [
  { id: "log-parser", name: "Log Anomaly Parser", description: "Streams container stdout through an entropy model to isolate deviant patterns before thresholds trip.", latencyMs: 42, runs: 18432, category: "Observability" },
  { id: "docker-scaler", name: "Docker Auto-Scaler", description: "Rebalances replica counts against p99 saturation and pre-warms cold pods in the target region.", latencyMs: 310, runs: 6721, category: "Compute" },
  { id: "webhook-trigger", name: "Webhook Alert Trigger", description: "Fans out signed incident payloads to on-call, status page, and downstream automation sinks.", latencyMs: 88, runs: 9310, category: "Comms" },
  { id: "db-reset", name: "Database Connection Resetter", description: "Drains and recycles saturated connection pools without dropping in-flight transactions.", latencyMs: 640, runs: 2184, category: "Data" },
  { id: "cache-flush", name: "Cache Flush Orchestrator", description: "Performs staged edge cache invalidation with rollback on hit-ratio regression.", latencyMs: 205, runs: 4402, category: "Edge" },
  { id: "cert-rotator", name: "TLS Certificate Rotator", description: "Detects expiry windows and rotates leaf certificates across the mesh with zero downtime.", latencyMs: 1120, runs: 812, category: "Security" },
  { id: "traffic-shift", name: "Traffic Shift Controller", description: "Shifts weighted traffic away from degraded regions using live health scores.", latencyMs: 156, runs: 3277, category: "Network" },
  { id: "mem-profiler", name: "Heap Leak Profiler", description: "Captures live heap snapshots and diffs retained sets to localize leaking allocations.", latencyMs: 980, runs: 1544, category: "Runtime" },
];

interface IncidentTemplate {
  severity: Severity;
  title: string;
  message: string;
  rca: Incident["rca"];
  steps: string[];
}

export const INCIDENT_TEMPLATES: IncidentTemplate[] = [
  {
    severity: "CRITICAL",
    title: "Memory leak — Docker Container #4821",
    message: "RSS growth 12.4MB/min sustained over 9 intervals; OOM projected in 6m.",
    rca: {
      summary: "Memory Leak detected in Docker Container #4821. An unbounded in-memory session map is retaining expired websocket handles.",
      signal: "heap.retained_set +412MB / 9m · gc.reclaim_ratio 0.03",
      confidence: 0.96,
      blastRadius: "1 container · 3 dependent services · 0 customer-visible errors",
      remediation: "Heap Leak Profiler → Cache Flush Orchestrator → rolling pod restart",
    },
    steps: [
      "Invoking skill: mem_profiler.py --pid 4821",
      "Heap diff complete → retained set: SessionRegistry (412MB)",
      "Invoking skill: cache_flush.py --scope container:4821",
      "Draining connections (14 in-flight) ...",
      "Restarting service pods (rolling, maxUnavailable=1) ...",
      "Health probe 200 OK · RSS 148MB · Status restored",
    ],
  },
  {
    severity: "CRITICAL",
    title: "Connection pool exhaustion — primary Postgres",
    message: "pool.active 200/200 for 45s; checkout wait p99 4.2s.",
    rca: {
      summary: "Connection pool exhaustion caused by a long-running analytical query holding 61 idle-in-transaction sessions.",
      signal: "pg.idle_in_txn 61 · checkout_wait_p99 4200ms",
      confidence: 0.91,
      blastRadius: "1 primary · 2 read replicas · elevated 5xx on checkout API",
      remediation: "Terminate offending sessions → Database Connection Resetter → shed read traffic",
    },
    steps: [
      "Invoking skill: db_reset.py --pool primary",
      "Terminating 61 idle-in-transaction sessions ...",
      "Recycling pool (drain 8s, warm 12 connections) ...",
      "Invoking skill: traffic_shift.py --read-replicas 0.7",
      "checkout_wait_p99 → 38ms · Status restored",
    ],
  },
  {
    severity: "WARNING",
    title: "Latency regression on edge tier",
    message: "p99 latency +214% vs 7d baseline at ingress gateway.",
    rca: {
      summary: "Edge latency regression traced to a cold cache tier after an unplanned node recycle; origin fetch ratio spiked to 0.62.",
      signal: "cache.hit_ratio 0.38 (baseline 0.97) · origin.rps 4.1k",
      confidence: 0.88,
      blastRadius: "Regional · degraded TTFB, no errors",
      remediation: "Pre-warm edge cache → Traffic Shift Controller → verify hit ratio",
    },
    steps: [
      "Invoking skill: cache_flush.py --prewarm top:5000",
      "Pre-warming 5000 hot objects ...",
      "Invoking skill: traffic_shift.py --weight 0.35",
      "cache.hit_ratio → 0.94 · p99 → 21ms",
      "Status restored",
    ],
  },
  {
    severity: "CRITICAL",
    title: "Replica set desync — shard 07",
    message: "Replication lag 148s and climbing; write quorum at risk.",
    rca: {
      summary: "Replica desync on shard 07 after a network partition; the follower fell outside the WAL retention window.",
      signal: "repl.lag 148s · wal.retained 0.87 · partition detected 03:41Z",
      confidence: 0.93,
      blastRadius: "1 shard · read-after-write inconsistency risk",
      remediation: "Fence follower → reseed from snapshot → rejoin quorum",
    },
    steps: [
      "Fencing follower shard-07-b from read pool ...",
      "Invoking skill: db_reset.py --reseed shard-07-b",
      "Streaming base backup (4.2GB) ...",
      "Rejoining quorum · repl.lag 0.4s",
      "Status restored",
    ],
  },
];

export function stepsForIncident(title: string): string[] {
  return (
    INCIDENT_TEMPLATES.find((t) => t.title === title)?.steps ?? [
      "Invoking skill: log_parser.py --tail 500",
      "Correlating signals across 12 nodes ...",
      "Status restored",
    ]
  );
}

export const AMBIENT_LOGS = [
  { severity: "INFO" as Severity, title: "Telemetry sweep complete", message: "12/12 nodes reporting · 0 drift detected." },
  { severity: "INFO" as Severity, title: "Skill registry synced", message: "8 skills verified · signature check passed." },
  { severity: "WARNING" as Severity, title: "Disk pressure advisory", message: "Volume /var/lib/docker at 78% on 1 node." },
  { severity: "INFO" as Severity, title: "Certificate scan", message: "No leaf certificates expiring within 30d." },
  { severity: "INFO" as Severity, title: "Autoscaler tick", message: "Replica set stable · no scaling action required." },
  { severity: "WARNING" as Severity, title: "Retry rate elevated", message: "Upstream retry ratio 2.4% on ingress gateway." },
];

export function clockStamp(d = new Date()): string {
  return d.toISOString().slice(11, 19);
}

export const severityToken: Record<Severity, string> = {
  CRITICAL: "text-crimson",
  WARNING: "text-amber",
  INFO: "text-cyan",
};
