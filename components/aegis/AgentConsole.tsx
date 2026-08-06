import { AnimatePresence, motion } from "motion/react";
import { Check, TerminalSquare, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ConsoleLine } from "@/hooks/use-aegis";
import type { Incident } from "@/lib/aegis";
import { PanelHeader } from "./IncidentFeed";

const KIND: Record<ConsoleLine["kind"], string> = {
  cmd: "text-violet",
  ok: "text-emerald",
  warn: "text-amber",
  sys: "text-cyan/70",
};

interface Props {
  lines: ConsoleLine[];
  autoMode: boolean;
  setAutoMode: (v: boolean) => void;
  pending: Incident | null;
  approve: () => void;
  dismiss: () => void;
}

export function AgentConsole({ lines, autoMode, setAutoMode, pending, approve, dismiss }: Props) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [lines]);

  return (
    <section className="glass-panel flex h-full min-h-0 flex-col rounded-lg">
      <PanelHeader icon={<TerminalSquare className="size-3.5" />} title="Autonomous Remediation">
        <span className="status-dot inline-block size-1.5 rounded-full bg-emerald" />
      </PanelHeader>

      <div className="border-b border-panel-border p-3">
        <div className="flex items-center gap-1 rounded-md border border-panel-border bg-secondary/30 p-1">
          <ModeBtn active={autoMode} onClick={() => setAutoMode(true)} tone="cyan">
            Full-Auto
          </ModeBtn>
          <ModeBtn active={!autoMode} onClick={() => setAutoMode(false)} tone="amber">
            Manual Approval
          </ModeBtn>
        </div>
        <p className="mt-2 font-mono text-[10px] leading-relaxed text-muted-foreground">
          {autoMode
            ? "Agent executes remediation playbooks without operator sign-off."
            : "Agent halts before execution and waits for operator approval."}
        </p>
      </div>

      <AnimatePresence>
        {pending && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-panel-border"
          >
            <div className="m-3 rounded-md border border-amber/45 bg-amber/10 p-3">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-amber">
                Approval required
              </div>
              <p className="mt-1.5 text-[12px] text-foreground">{pending.rca.remediation}</p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={approve}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-emerald/50 bg-emerald/12 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald hover:bg-emerald/20"
                >
                  <Check className="size-3.5" /> Approve
                </button>
                <button
                  onClick={dismiss}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-panel-border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" /> Reject
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="scanlines relative min-h-0 flex-1 overflow-y-auto bg-background/45 p-3 font-mono text-[11px] leading-relaxed">
        {lines.map((l) => (
          <motion.div
            key={l.id}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2 py-[1px]"
          >
            <span className="shrink-0 text-muted-foreground/60">{l.ts}</span>
            <span className="shrink-0 text-cyan/50">›</span>
            <span className={KIND[l.kind]}>{l.text}</span>
          </motion.div>
        ))}
        <div className="flex gap-2 pt-1">
          <span className="text-cyan/50">›</span>
          <motion.span
            animate={{ opacity: [1, 0.1, 1] }}
            transition={{ duration: 1.1, repeat: Infinity }}
            className="inline-block h-3.5 w-2 bg-emerald"
          />
        </div>
        <div ref={endRef} />
      </div>
    </section>
  );
}

function ModeBtn({
  active,
  onClick,
  children,
  tone,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  tone: "cyan" | "amber";
}) {
  const on = tone === "cyan" ? "border-cyan/50 bg-cyan/15 text-cyan" : "border-amber/50 bg-amber/15 text-amber";
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-sm border px-2 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors ${
        active ? on : "border-transparent text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
