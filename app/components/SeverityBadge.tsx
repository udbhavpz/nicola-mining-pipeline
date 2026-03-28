"use client";

const severityConfig: Record<string, { bg: string; text: string; border: string }> = {
  CRITICAL: { bg: "bg-severity-critical/15", text: "text-severity-critical", border: "border-severity-critical/30" },
  HIGH: { bg: "bg-severity-high/15", text: "text-severity-high", border: "border-severity-high/30" },
  MEDIUM: { bg: "bg-severity-medium/15", text: "text-severity-medium", border: "border-severity-medium/30" },
  LOW: { bg: "bg-severity-low/15", text: "text-severity-low", border: "border-severity-low/30" },
  INFO: { bg: "bg-severity-info/15", text: "text-severity-info", border: "border-severity-info/30" },
};

export default function SeverityBadge({ severity }: { severity: string }) {
  const config = severityConfig[severity] ?? severityConfig.INFO;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border}`}
    >
      {severity}
    </span>
  );
}
