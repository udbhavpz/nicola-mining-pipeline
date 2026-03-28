"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Search,
  Wrench,
  ChevronRight,
} from "lucide-react";
import SeverityBadge from "../components/SeverityBadge";
import AnimatedCounter from "../components/AnimatedCounter";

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

const severityCardColors: Record<string, string> = {
  CRITICAL: "border-severity-critical/30 bg-severity-critical/10",
  HIGH: "border-severity-high/30 bg-severity-high/10",
  MEDIUM: "border-severity-medium/30 bg-severity-medium/10",
  LOW: "border-severity-low/30 bg-severity-low/10",
  INFO: "border-severity-info/30 bg-severity-info/10",
};

const severityTextColor: Record<string, string> = {
  CRITICAL: "text-severity-critical",
  HIGH: "text-severity-high",
  MEDIUM: "text-severity-medium",
  LOW: "text-severity-low",
  INFO: "text-severity-info",
};

type SortKey =
  | "severity"
  | "rule_id"
  | "source_file"
  | "sheet"
  | "row"
  | "field_name"
  | "message";
type SortDir = "asc" | "desc";

export default function IssuesDashboard() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSeverities, setActiveSeverities] = useState<Set<string>>(
    new Set(severityOrder)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("severity");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  useEffect(() => {
    fetch("/data/issues.json")
      .then((r) => r.json())
      .then((data: Issue[]) => {
        setIssues(data);
        setLoading(false);
      });
  }, []);

  const toggleSeverity = (sev: string) => {
    setActiveSeverities((prev) => {
      const next = new Set(prev);
      if (next.has(sev)) {
        next.delete(sev);
      } else {
        next.add(sev);
      }
      return next;
    });
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const filteredIssues = useMemo(() => {
    let result = issues.filter((i) => activeSeverities.has(i.severity));
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (i) =>
          i.rule_id.toLowerCase().includes(q) ||
          i.source_file.toLowerCase().includes(q) ||
          i.field_name.toLowerCase().includes(q) ||
          i.message.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "severity") {
        cmp = severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity);
      } else if (sortKey === "row") {
        cmp = a.row - b.row;
      } else {
        cmp = (a[sortKey] ?? "").localeCompare(b[sortKey] ?? "");
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return result;
  }, [issues, activeSeverities, searchQuery, sortKey, sortDir]);

  const severityCounts = useMemo(
    () =>
      severityOrder.map((sev) => ({
        severity: sev,
        count: issues.filter((i) => i.severity === sev).length,
      })),
    [issues]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-accent-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return null;
    return sortDir === "asc" ? (
      <ChevronUp className="w-3 h-3 inline ml-1" />
    ) : (
      <ChevronDown className="w-3 h-3 inline ml-1" />
    );
  };

  const columns: { key: SortKey; label: string; className?: string }[] = [
    { key: "severity", label: "Severity", className: "w-[100px]" },
    { key: "rule_id", label: "Rule", className: "w-[80px]" },
    { key: "source_file", label: "File" },
    { key: "sheet", label: "Sheet", className: "w-[100px]" },
    { key: "row", label: "Row", className: "w-[60px]" },
    { key: "field_name", label: "Field", className: "w-[140px]" },
    { key: "message", label: "Message" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-text-bright mb-1">
          Issues Dashboard
        </h1>
        <p className="text-sm text-text-muted">
          {issues.length} validation issues across 58 rules
        </p>
      </motion.div>

      {/* Severity summary cards */}
      <div className="grid grid-cols-5 gap-3">
        {severityCounts.map(({ severity, count }) => (
          <button
            key={severity}
            onClick={() => toggleSeverity(severity)}
            className={`rounded-xl border p-3 text-center transition-all ${
              severityCardColors[severity]
            } ${
              activeSeverities.has(severity)
                ? "opacity-100"
                : "opacity-30"
            }`}
          >
            <div
              className={`text-2xl font-bold mb-0.5 ${severityTextColor[severity]}`}
            >
              <AnimatedCounter target={count} />
            </div>
            <p className={`text-xs font-medium ${severityTextColor[severity]}`}>
              {severity}
            </p>
          </button>
        ))}
      </div>

      {/* Search / filter bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search rule, file, field, message..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-surface border border-border text-sm text-foreground placeholder:text-text-muted focus:outline-none focus:border-accent-blue/50 focus:ring-1 focus:ring-accent-blue/20 transition-colors"
          />
        </div>
        <span className="text-xs text-text-muted">
          Showing {filteredIssues.length} of {issues.length} issues
        </span>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-[#1c2128]">
                {/* Expand column */}
                <th className="w-8 px-2 py-3" />
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-3 py-3 text-left text-xs font-semibold text-text-muted cursor-pointer hover:text-foreground transition-colors select-none ${col.className ?? ""}`}
                    onClick={() => handleSort(col.key)}
                  >
                    {col.label}
                    <SortIcon col={col.key} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredIssues.map((issue, i) => (
                <IssueRow
                  key={`${issue.rule_id}-${i}`}
                  issue={issue}
                  index={i}
                  isExpanded={expandedRow === i}
                  onToggle={() =>
                    setExpandedRow(expandedRow === i ? null : i)
                  }
                />
              ))}
              {filteredIssues.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-text-muted text-sm"
                  >
                    No issues match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function IssueRow({
  issue,
  index,
  isExpanded,
  onToggle,
}: {
  issue: Issue;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        className={`border-b border-border/50 cursor-pointer hover:bg-surface-hover transition-colors ${
          isExpanded ? "bg-surface-hover" : ""
        }`}
        onClick={onToggle}
      >
        <td className="px-2 py-3">
          <ChevronRight
            className={`w-3.5 h-3.5 text-text-muted transition-transform ${
              isExpanded ? "rotate-90" : ""
            }`}
          />
        </td>
        <td className="px-3 py-3">
          <SeverityBadge severity={issue.severity} />
        </td>
        <td className="px-3 py-3 font-mono text-xs text-accent-blue">
          {issue.rule_id}
        </td>
        <td className="px-3 py-3 text-xs text-foreground truncate max-w-[200px]">
          {issue.source_file}
        </td>
        <td className="px-3 py-3 text-xs text-text-muted">
          {issue.sheet || "—"}
        </td>
        <td className="px-3 py-3 text-xs text-text-muted">
          {issue.row || "—"}
        </td>
        <td className="px-3 py-3 text-xs font-mono text-foreground">
          {issue.field_name}
        </td>
        <td className="px-3 py-3 text-xs text-text-muted truncate max-w-[300px]">
          {issue.message.slice(0, 80)}
          {issue.message.length > 80 ? "..." : ""}
        </td>
      </tr>
      <AnimatePresence>
        {isExpanded && (
          <tr>
            <td colSpan={8} className="p-0">
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-6 py-4 bg-[#1c2128] border-b border-border space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-text-muted mb-1">
                      Full Message
                    </p>
                    <p className="text-sm text-foreground leading-relaxed">
                      {issue.message}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-text-muted mb-1">
                        Value Found
                      </p>
                      <p className="text-xs font-mono text-severity-critical bg-severity-critical/5 px-2 py-1.5 rounded border border-severity-critical/10">
                        {issue.value}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-muted mb-1">
                        Expected
                      </p>
                      <p className="text-xs font-mono text-severity-info bg-severity-info/5 px-2 py-1.5 rounded border border-severity-info/10">
                        {issue.expected}
                      </p>
                    </div>
                  </div>
                  {issue.auto_fixed && (
                    <div className="flex items-center gap-2 text-xs text-accent-green">
                      <Wrench className="w-3.5 h-3.5" />
                      <span>
                        Auto-fixed: {issue.fixed_value}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  );
}
