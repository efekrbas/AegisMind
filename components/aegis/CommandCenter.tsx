"use client";

import { lazy, Suspense } from "react";
import { motion } from "motion/react";
import { Globe2 } from "lucide-react";
import { useAegis } from "@/hooks/use-aegis";
import { TopBar } from "@/components/aegis/TopBar";
import { IncidentFeed, PanelHeader } from "@/components/aegis/IncidentFeed";
import { AgentConsole } from "@/components/aegis/AgentConsole";
import { SkillsExplorer } from "@/components/aegis/SkillsExplorer";

const InfrastructureGlobe = lazy(() => import("@/components/aegis/InfrastructureGlobe"));

export function CommandCenter() {
  const a = useAegis();

  return (
    <main className="grid-backdrop min-h-screen bg-background p-3">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_35%,color-mix(in_oklab,var(--cyan)_10%,transparent),transparent_62%)]" />
      <div className="relative mx-auto flex min-h-[calc(100vh-1.5rem)] max-w-[1800px] flex-col gap-3">
        <TopBar
          systemState={a.systemState}
          avgLatency={a.avgLatency}
          healthyCount={a.healthyCount}
          total={a.nodes.length}
          autoMode={a.autoMode}
          onDiagnostic={a.runDiagnostic}
        />

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 xl:grid-cols-[340px_minmax(0,1fr)_360px]">
          <div className="min-h-0 xl:max-h-[calc(100vh-19rem)]">
            <IncidentFeed
              incidents={a.incidents}
              nodes={a.nodes}
              selected={a.selected}
              onSelect={a.selectIncident}
            />
          </div>

          <section className="glass-panel relative flex min-h-[420px] flex-col overflow-hidden rounded-lg xl:max-h-[calc(100vh-19rem)]">
            <PanelHeader icon={<Globe2 className="size-3.5" />} title="Global Node Mesh">
              <span className="font-mono text-[10px] text-muted-foreground">drag to orbit · hover a node</span>
            </PanelHeader>
            <div className="relative min-h-0 flex-1">
              <Suspense fallback={<GlobeFallback />}>
                <InfrastructureGlobe nodes={a.nodes} />
              </Suspense>
              <Legend />
            </div>
          </section>

          <div className="min-h-0 xl:max-h-[calc(100vh-19rem)]">
            <AgentConsole
              lines={a.lines}
              autoMode={a.autoMode}
              setAutoMode={a.setAutoMode}
              pending={a.pending}
              approve={a.approve}
              dismiss={a.dismiss}
            />
          </div>
        </div>

        <SkillsExplorer />
      </div>
    </main>
  );
}

function GlobeFallback() {
  return (
    <div className="grid h-full place-items-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        className="size-24 rounded-full border border-dashed border-cyan/40"
      />
    </div>
  );
}

function Legend() {
  const items = [
    ["Healthy", "bg-emerald"],
    ["Critical anomaly", "bg-crimson"],
    ["Healing", "bg-violet"],
  ] as const;
  return (
    <div className="pointer-events-none absolute bottom-3 left-3 flex flex-col gap-1.5 rounded-md border border-panel-border bg-background/55 p-2.5 backdrop-blur">
      {items.map(([label, dot]) => (
        <div key={label} className="flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
          <span className={`status-dot size-1.5 rounded-full ${dot}`} />
          {label}
        </div>
      ))}
    </div>
  );
}
