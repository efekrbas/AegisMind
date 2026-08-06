import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Brain, ChevronRight, Info, ScanLine, ShieldAlert, X } from "lucide-react";
import type { Incident, RegionNode, Severity } from "@/lib/aegis";

const SEV: Record<Severity, { text: string; border: string; bg: string; icon: React.ReactNode }> = {
  CRITICAL: {
    text: "text-crimson",
    border: "border-crimson/45",
    bg: "bg-crimson/10",
    icon: <ShieldAlert className="size-3.5" />,
  },
  WARNING: {
    text: "text-amber",
    border: "border-amber/45",
    bg: "bg-amber/10",
    icon: <AlertTriangle className="size-3.5" />,
  },
  INFO: { text: "text-cyan", border: "border-cyan/35", bg: "bg-cyan/8", icon: <Info className="size-3.5" /> },
};

interface Props {
  incidents: Incident[];
  nodes: RegionNode[];
  selected: Incident | null;
  onSelect: (id: string | null) => void;
}

export function IncidentFeed({ incidents, nodes, selected, onSelect }: Props) {
  const nodeLabel = (id: string) => nodes.find((n) => n.id === id)?.label ?? id;

  return (
    <section className="glass-panel flex h-full min-h-0 flex-col rounded-lg">
      <PanelHeader icon={<ScanLine className="size-3.5" />} title="Live Incident Feed">
        <span className="font-mono text-[10px] text-muted-foreground">{incidents.length} events</span>
      </PanelHeader>

      <AnimatePresence initial={false}>
        {selected && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-panel-border"
          >
            <div className="relative m-3 rounded-md border border-violet/35 bg-violet/8 p-3">
              <button
                onClick={() => onSelect(null)}
                aria-label="Close analysis"
                className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
              <div className="flex items-center gap-2">
                <Brain className="size-4 text-violet" />
                <span className="text-glow-violet font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-violet">
                  Root Cause Analysis
                </span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-foreground">{selected.rca.summary}</p>
              <dl className="mt-3 space-y-1.5 font-mono text-[10px]">
                <Row k="SIGNAL" v={selected.rca.signal} />
                <Row k="BLAST RADIUS" v={selected.rca.blastRadius} />
                <Row k="PLAN" v={selected.rca.remediation} />
              </dl>
              <div className="mt-3">
                <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                  <span>AGENT CONFIDENCE</span>
                  <span className="text-violet">{(selected.rca.confidence * 100).toFixed(0)}%</span>
                </div>
                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-secondary">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${selected.rca.confidence * 100}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full rounded-full bg-violet"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        <AnimatePresence initial={false}>
          {incidents.map((inc) => {
            const s = SEV[inc.severity];
            const active = selected?.id === inc.id;
            return (
              <motion.button
                key={inc.id}
                layout
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
                onClick={() => onSelect(active ? null : inc.id)}
                className={`group w-full rounded-md border ${
                  active ? "border-cyan/60 bg-cyan/8" : "border-panel-border bg-secondary/25"
                } p-2.5 text-left transition-colors hover:border-cyan/40`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.12em] ${s.text} ${s.border} ${s.bg}`}
                  >
                    {s.icon}
                    {inc.severity}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">{inc.ts}</span>
                  <span className="ml-auto font-mono text-[9px] uppercase tracking-widest text-cyan/70">
                    {nodeLabel(inc.nodeId)}
                  </span>
                </div>
                <div className="mt-1.5 text-[12px] font-medium text-foreground">{inc.title}</div>
                <div className="mt-0.5 line-clamp-2 font-mono text-[10px] leading-relaxed text-muted-foreground">
                  {inc.message}
                </div>
                <div className="mt-1.5 flex items-center gap-1 font-mono text-[9px] uppercase tracking-widest text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                  View analysis <ChevronRight className="size-3" />
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>
        {incidents.length === 0 && (
          <p className="px-1 py-6 text-center font-mono text-[11px] text-muted-foreground">
            No events yet — telemetry stream is quiet.
          </p>
        )}
      </div>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-24 shrink-0 uppercase tracking-[0.12em] text-muted-foreground">{k}</dt>
      <dd className="flex-1 text-foreground/90">{v}</dd>
    </div>
  );
}

export function PanelHeader({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 border-b border-panel-border px-3 py-2.5">
      <span className="text-cyan">{icon}</span>
      <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground">{title}</h2>
      <div className="ml-auto">{children}</div>
    </div>
  );
}
