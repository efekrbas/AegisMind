import { motion } from "motion/react";
import { Activity, Github, Radar, Settings, ShieldCheck, Zap } from "lucide-react";

interface Props {
  systemState: "optimal" | "healing" | "critical";
  avgLatency: number;
  healthyCount: number;
  total: number;
  autoMode: boolean;
  onDiagnostic: () => void;
}

const STATE_META = {
  optimal: { label: "SYSTEM OPTIMAL", cls: "text-emerald", bg: "bg-emerald/10", ring: "border-emerald/40" },
  healing: { label: "SELF-HEALING ACTIVE", cls: "text-violet", bg: "bg-violet/10", ring: "border-violet/40" },
  critical: { label: "ANOMALY DETECTED", cls: "text-crimson", bg: "bg-crimson/10", ring: "border-crimson/40" },
} as const;

export function TopBar({ systemState, avgLatency, healthyCount, total, autoMode, onDiagnostic }: Props) {
  const meta = STATE_META[systemState];

  return (
    <header className="glass-panel relative z-30 flex flex-wrap items-center gap-4 rounded-lg px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="relative grid size-9 place-items-center rounded-md border border-cyan/40 bg-cyan/10">
          <ShieldCheck className="size-5 text-cyan" />
          <span className="absolute inset-0 rounded-md ring-glow" />
        </div>
        <div>
          <h1 className="text-glow-cyan text-base font-bold tracking-[0.22em] text-cyan">AEGISMIND</h1>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Autonomous Infrastructure Guard
          </p>
        </div>
        <div className={`ml-1 flex items-center gap-2 rounded-full border px-3 py-1 ${meta.bg} ${meta.ring}`}>
          <span className={`status-dot size-1.5 rounded-full ${meta.cls}`} style={{ background: "currentColor" }} />
          <span className={`font-mono text-[10px] font-semibold tracking-[0.16em] ${meta.cls}`}>{meta.label}</span>
        </div>
      </div>

      <div className="mx-auto flex flex-wrap items-center gap-2">
        <Stat icon={<Zap className="size-3.5" />} label="Global Latency" value={`${avgLatency}ms`} />
        <Stat icon={<Radar className="size-3.5" />} label="Active Nodes" value={`${healthyCount}/${total}`} />
        <Stat
          icon={<Activity className="size-3.5" />}
          label="Agent Status"
          value={autoMode ? "Autonomous" : "Supervised"}
        />
      </div>

      <div className="flex items-center gap-2">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onDiagnostic}
          className="relative overflow-hidden rounded-md border border-cyan/50 bg-cyan/12 px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-cyan uppercase transition-colors hover:bg-cyan/20"
        >
          <span className="relative z-10">Run Diagnostic</span>
          <span className="sweep-line absolute inset-y-0 -left-8 w-8 bg-cyan/25 blur-md" />
        </motion.button>
        <IconBtn label="Settings">
          <Settings className="size-4" />
        </IconBtn>
        <IconBtn label="GitHub" href="https://github.com">
          <Github className="size-4" />
        </IconBtn>
      </div>
    </header>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-md border border-panel-border bg-secondary/40 px-3 py-1.5">
      <span className="text-cyan/80">{icon}</span>
      <div className="leading-tight">
        <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">{label}</div>
        <div className="font-mono text-xs font-semibold text-foreground">{value}</div>
      </div>
    </div>
  );
}

function IconBtn({ children, label, href }: { children: React.ReactNode; label: string; href?: string }) {
  const cls =
    "grid size-9 place-items-center rounded-md border border-panel-border bg-secondary/40 text-muted-foreground transition-colors hover:border-cyan/40 hover:text-cyan";
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} className={cls}>
      {children}
    </a>
  ) : (
    <button aria-label={label} className={cls}>
      {children}
    </button>
  );
}
