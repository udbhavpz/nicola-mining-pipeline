"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, Clock, Layers } from "lucide-react";
import PipelineFlow from "./PipelineFlow";
import AnimatedCounter from "./AnimatedCounter";
import SeverityBadge from "./SeverityBadge";

interface PipelineRun {
  timestamp: string;
  project: string;
  stats: {
    files_scanned: number;
    files_ingested: number;
    files_rejected: number;
    files_flagged: number;
    holes_loaded: number;
    total_issues: number;
    eras_detected: string[];
  };
  pipeline_steps: Array<{
    id: string;
    label: string;
    description: string;
    status: string;
    count: number;
    detail: string;
    duration_ms: number;
    icon: string;
  }>;
}

interface Issue {
  rule_id: string;
  severity: string;
  source_file: string;
  sheet: string;
  row: number;
  field_name: string;
  value: string;
  expected: string;
  message: string;
  auto_fixed: boolean;
  fixed_value: string;
}

const severityOrder = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"];

const severityColors: Record<string, string> = {
  CRITICAL: "border-severity-critical/30 bg-severity-critical/10",
  HIGH: "border-severity-high/30 bg-severity-high/10",
  MEDIUM: "border-severity-medium/30 bg-severity-medium/10",
  LOW: "border-severity-low/30 bg-severity-low/10",
  INFO: "border-severity-info/30 bg-severity-info/10",
};

const severityTextColors: Record<string, string> = {
  CRITICAL: "text-severity-critical",
  HIGH: "text-severity-high",
  MEDIUM: "text-severity-medium",
  LOW: "text-severity-low",
  INFO: "text-severity-info",
};

export default function PipelineOverview() {
  const [pipelineRun, setPipelineRun] = useState<PipelineRun | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/data/pipeline-run.json").then((r) => r.json()),
      fetch("/data/issues.json").then((r) => r.json()),
    ]).then(([run, iss]) => {
      setPipelineRun(run);
      setIssues(iss);
    });
  }, []);

  if (!pipelineRun) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-accent-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const severityCounts = severityOrder.map((sev) => ({
    severity: sev,
    count: issues.filter((i) => i.severity === sev).length,
  }));

  const criticalIssues = issues
    .filter((i) => i.severity === "CRITICAL")
    .slice(0, 5);

  const totalDuration = pipelineRun.pipeline_steps.reduce(
    (sum, s) => sum + s.duration_ms,
    0
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-text-bright mb-1">
          Pipeline Overview
        </h1>
        <p className="text-sm text-text-muted">
          {pipelineRun.project} &middot; Run completed{" "}
          {new Date(pipelineRun.timestamp).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </motion.div>

      {/* Quick stats row */}
      <motion.div
        className="grid grid-cols-4 gap-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 mb-2">
            <Layers className="w-4 h-4 text-accent-blue" />
            <span className="text-xs text-text-muted">Files Scanned</span>
          </div>
          <div className="text-2xl font-bold text-text-bright">
            <AnimatedCounter target={pipelineRun.stats.files_scanned} />
          </div>
          <p className="text-xs text-text-muted mt-1">
            {pipelineRun.stats.eras_detected.length} eras detected
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-accent-green" />
            <span className="text-xs text-text-muted">Holes Loaded</span>
          </div>
          <div className="text-2xl font-bold text-text-bright">
            <AnimatedCounter target={pipelineRun.stats.holes_loaded} />
          </div>
          <p className="text-xs text-text-muted mt-1">
            {pipelineRun.stats.files_ingested} files ingested
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-severity-high" />
            <span className="text-xs text-text-muted">Issues Found</span>
          </div>
          <div className="text-2xl font-bold text-text-bright">
            <AnimatedCounter target={pipelineRun.stats.total_issues} />
          </div>
          <p className="text-xs text-text-muted mt-1">
            {pipelineRun.stats.files_rejected} files rejected
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-accent-purple" />
            <span className="text-xs text-text-muted">Total Duration</span>
          </div>
          <div className="text-2xl font-bold text-text-bright">
            <AnimatedCounter
              target={totalDuration}
              suffix="ms"
            />
          </div>
          <p className="text-xs text-text-muted mt-1">
            {(totalDuration / 1000).toFixed(1)}s end-to-end
          </p>
        </div>
      </motion.div>

      {/* Pipeline flow */}
      <motion.div
        className="rounded-xl border border-border bg-surface p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <h2 className="text-sm font-semibold text-text-bright mb-6">
          Pipeline Execution
        </h2>
        <PipelineFlow steps={pipelineRun.pipeline_steps} />
      </motion.div>

      {/* Severity summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
      >
        <h2 className="text-sm font-semibold text-text-bright mb-4">
          Issues by Severity
        </h2>
        <div className="grid grid-cols-5 gap-3">
          {severityCounts.map(({ severity, count }) => (
            <div
              key={severity}
              className={`rounded-xl border p-4 text-center ${severityColors[severity]}`}
            >
              <div className={`text-3xl font-bold mb-1 ${severityTextColors[severity]}`}>
                <AnimatedCounter target={count} />
              </div>
              <p className={`text-xs font-medium ${severityTextColors[severity]}`}>
                {severity}
              </p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Critical findings */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
      >
        <h2 className="text-sm font-semibold text-text-bright mb-4">
          Key Findings — Critical Issues
        </h2>
        <div className="space-y-3">
          {criticalIssues.map((issue, i) => (
            <motion.div
              key={issue.rule_id}
              className="rounded-xl border border-severity-critical/20 bg-severity-critical/5 p-5"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + i * 0.1, duration: 0.3 }}
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <SeverityBadge severity={issue.severity} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-text-muted">
                      {issue.rule_id}
                    </span>
                    <span className="text-xs text-text-muted">&middot;</span>
                    <span className="text-xs text-text-muted truncate">
                      {issue.source_file}
                    </span>
                    {issue.field_name && (
                      <>
                        <span className="text-xs text-text-muted">&middot;</span>
                        <span className="text-xs font-mono text-accent-blue">
                          {issue.field_name}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">
                    {issue.message}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
