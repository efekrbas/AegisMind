import { motion } from "motion/react";
import { Boxes, Gauge, Repeat } from "lucide-react";
import { SKILLS } from "@/lib/aegis";
import { PanelHeader } from "./IncidentFeed";

export function SkillsExplorer() {
  return (
    <section className="glass-panel flex flex-col rounded-lg">
      <PanelHeader icon={<Boxes className="size-3.5" />} title="Agentic Skills Explorer">
        <span className="font-mono text-[10px] text-muted-foreground">{SKILLS.length} skills registered</span>
      </PanelHeader>
      <div className="grid grid-cols-2 gap-2.5 p-3 md:grid-cols-4 xl:grid-cols-8">
        {SKILLS.map((s, i) => (
          <motion.article
            key={s.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            whileHover={{ y: -3 }}
            className="group relative overflow-hidden rounded-md border border-panel-border bg-secondary/25 p-3 transition-colors hover:border-cyan/50"
          >
            <div className="flex items-center justify-between">
              <span className="status-dot size-1.5 rounded-full bg-emerald" />
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                {s.category}
              </span>
            </div>
            <h3 className="mt-2 text-[12px] font-semibold leading-tight text-foreground group-hover:text-cyan">
              {s.name}
            </h3>
            <p className="mt-1.5 line-clamp-3 font-mono text-[10px] leading-relaxed text-muted-foreground">
              {s.description}
            </p>
            <div className="mt-2.5 flex items-center gap-3 border-t border-panel-border pt-2 font-mono text-[9px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Gauge className="size-3 text-cyan/70" />
                {s.latencyMs}ms
              </span>
              <span className="inline-flex items-center gap-1">
                <Repeat className="size-3 text-violet/70" />
                {s.runs.toLocaleString()}
              </span>
            </div>
            <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-cyan/60 opacity-0 transition-opacity group-hover:opacity-100" />
          </motion.article>
        ))}
      </div>
    </section>
  );
}
