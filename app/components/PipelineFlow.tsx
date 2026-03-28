"use client";

import { motion } from "framer-motion";
import {
  FolderSearch,
  FileCheck,
  FileSpreadsheet,
  ShieldCheck,
  Database,
  Download,
} from "lucide-react";
import AnimatedCounter from "./AnimatedCounter";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  FolderSearch,
  FileCheck,
  FileSpreadsheet,
  ShieldCheck,
  Database,
  Download,
};

interface PipelineStep {
  id: string;
  label: string;
  description: string;
  status: string;
  count: number;
  detail: string;
  duration_ms: number;
  icon: string;
}

export default function PipelineFlow({ steps }: { steps: PipelineStep[] }) {
  return (
    <div className="relative">
      {/* Pipeline steps */}
      <div className="grid grid-cols-6 gap-3">
        {steps.map((step, i) => {
          const Icon = iconMap[step.icon] ?? FolderSearch;
          const delay = i * 0.4;

          return (
            <div key={step.id} className="relative flex flex-col items-center">
              {/* Connector line */}
              {i > 0 && (
                <motion.div
                  className="absolute -left-3 top-[42px] w-3 h-[2px] bg-accent-blue"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: delay - 0.2, duration: 0.3 }}
                  style={{ transformOrigin: "left" }}
                />
              )}

              {/* Step card */}
              <motion.div
                className="relative flex flex-col items-center w-full rounded-xl border border-border bg-surface p-4 hover:bg-surface-hover transition-colors cursor-default group"
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay,
                  duration: 0.5,
                  ease: "easeOut",
                }}
              >
                {/* Glow effect on load */}
                <motion.div
                  className="absolute inset-0 rounded-xl"
                  initial={{ boxShadow: "0 0 0px rgba(88,166,255,0)" }}
                  animate={{
                    boxShadow: [
                      "0 0 0px rgba(88,166,255,0)",
                      "0 0 20px rgba(88,166,255,0.3)",
                      "0 0 0px rgba(88,166,255,0)",
                    ],
                  }}
                  transition={{
                    delay: delay + 0.3,
                    duration: 0.8,
                    ease: "easeInOut",
                  }}
                />

                {/* Icon circle */}
                <motion.div
                  className="w-12 h-12 rounded-full bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center mb-3"
                  initial={{ backgroundColor: "rgba(88,166,255,0.05)" }}
                  animate={{
                    backgroundColor: [
                      "rgba(88,166,255,0.05)",
                      "rgba(88,166,255,0.2)",
                      "rgba(88,166,255,0.1)",
                    ],
                  }}
                  transition={{ delay: delay + 0.2, duration: 0.6 }}
                >
                  <Icon className="w-5 h-5 text-accent-blue" />
                </motion.div>

                {/* Count */}
                <div className="text-2xl font-bold text-text-bright mb-1">
                  <AnimatedCounter target={step.count} duration={0.8} />
                </div>

                {/* Label */}
                <p className="text-xs font-semibold text-foreground mb-1 text-center">
                  {step.label}
                </p>

                {/* Duration */}
                <p className="text-[10px] text-text-muted">
                  {step.duration_ms}ms
                </p>

                {/* Tooltip on hover */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-56 p-3 rounded-lg bg-[#1c2128] border border-border text-xs text-foreground opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
                  <p className="font-semibold text-text-bright mb-1">
                    {step.label}
                  </p>
                  <p className="text-text-muted leading-relaxed mb-2">
                    {step.description}
                  </p>
                  <p className="text-accent-blue">{step.detail}</p>
                </div>
              </motion.div>

              {/* Step number */}
              <motion.div
                className="mt-2 w-6 h-6 rounded-full bg-accent-blue/20 border border-accent-blue/30 flex items-center justify-center text-[10px] font-bold text-accent-blue"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: delay + 0.3, duration: 0.3 }}
              >
                {i + 1}
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Connecting line behind cards */}
      <motion.div
        className="absolute top-[42px] left-[8.33%] right-[8.33%] h-[2px] bg-border -z-10"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        style={{ transformOrigin: "left" }}
      />
    </div>
  );
}
