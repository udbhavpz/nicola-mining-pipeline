"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  FileSpreadsheet,
  FileText,
  AlertOctagon,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import AnimatedCounter from "../components/AnimatedCounter";

interface FileEntry {
  path: string;
  filename: string;
  era: string;
  file_type: string;
  md5_hash: string;
  is_draft: boolean;
  is_lockfile: boolean;
  reject: boolean;
  reject_reason: string | null;
  sheets: number;
  holes: string[];
}

const eraOrder = ["2025", "2016", "2017", "pre-2015", "unknown"];

const eraLabels: Record<string, string> = {
  "2025": "2025 Campaign",
  "2016": "2016 Campaign",
  "2017": "2017 Campaign",
  "pre-2015": "Pre-2015 Legacy",
  unknown: "Unknown / Rejected",
};

const eraBadgeColors: Record<string, string> = {
  "2025": "bg-accent-blue/15 text-accent-blue border-accent-blue/30",
  "2016": "bg-accent-purple/15 text-accent-purple border-accent-purple/30",
  "2017": "bg-severity-high/15 text-severity-high border-severity-high/30",
  "pre-2015": "bg-text-muted/15 text-text-muted border-text-muted/30",
  unknown: "bg-severity-critical/15 text-severity-critical border-severity-critical/30",
};

export default function FileInventory() {
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [openEras, setOpenEras] = useState<Set<string>>(new Set(eraOrder));

  useEffect(() => {
    fetch("/data/classifications.json")
      .then((r) => r.json())
      .then((data: FileEntry[]) => {
        setFiles(data);
        setLoading(false);
      });
  }, []);

  const toggleEra = (era: string) => {
    setOpenEras((prev) => {
      const next = new Set(prev);
      if (next.has(era)) {
        next.delete(era);
      } else {
        next.add(era);
      }
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-accent-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const rejectedFiles = files.filter((f) => f.reject);
  const groupedFiles = eraOrder
    .map((era) => ({
      era,
      label: eraLabels[era],
      files: files.filter((f) => f.era === era),
    }))
    .filter((g) => g.files.length > 0);

  const fileTypeIcon = (ft: string) =>
    ft === "xlsx" ? (
      <FileSpreadsheet className="w-4 h-4 text-accent-green" />
    ) : (
      <FileText className="w-4 h-4 text-accent-blue" />
    );

  const statusBadge = (file: FileEntry) => {
    if (file.reject) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-severity-critical/15 text-severity-critical border border-severity-critical/30">
          <XCircle className="w-3 h-3" />
          REJECTED
        </span>
      );
    }
    if (file.is_draft) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-severity-high/15 text-severity-high border border-severity-high/30">
          <Clock className="w-3 h-3" />
          DRAFT
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-severity-info/15 text-severity-info border border-severity-info/30">
        <CheckCircle2 className="w-3 h-3" />
        OK
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-text-bright mb-1">
          File Inventory
        </h1>
        <p className="text-sm text-text-muted">
          {files.length} files classified across {groupedFiles.length} eras
        </p>
      </motion.div>

      {/* Quick stats */}
      <motion.div
        className="grid grid-cols-4 gap-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="rounded-xl border border-border bg-surface p-4 text-center">
          <div className="text-2xl font-bold text-text-bright">
            <AnimatedCounter target={files.length} />
          </div>
          <p className="text-xs text-text-muted mt-1">Total Files</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 text-center">
          <div className="text-2xl font-bold text-accent-green">
            <AnimatedCounter target={files.filter((f) => !f.reject && !f.is_draft).length} />
          </div>
          <p className="text-xs text-text-muted mt-1">Ingested</p>
        </div>
        <div className="rounded-xl border border-severity-high/20 bg-severity-high/5 p-4 text-center">
          <div className="text-2xl font-bold text-severity-high">
            <AnimatedCounter target={files.filter((f) => f.is_draft).length} />
          </div>
          <p className="text-xs text-text-muted mt-1">Drafts</p>
        </div>
        <div className="rounded-xl border border-severity-critical/20 bg-severity-critical/5 p-4 text-center">
          <div className="text-2xl font-bold text-severity-critical">
            <AnimatedCounter target={rejectedFiles.length} />
          </div>
          <p className="text-xs text-text-muted mt-1">Rejected</p>
        </div>
      </motion.div>

      {/* Rejected files alert */}
      {rejectedFiles.length > 0 && (
        <motion.div
          className="rounded-xl border border-severity-critical/30 bg-severity-critical/5 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertOctagon className="w-4 h-4 text-severity-critical" />
            <h3 className="text-sm font-semibold text-severity-critical">
              Rejected Files
            </h3>
          </div>
          {rejectedFiles.map((f) => (
            <div
              key={f.path}
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-severity-critical/5 mb-1 last:mb-0"
            >
              {fileTypeIcon(f.file_type)}
              <span className="font-mono text-xs text-severity-critical">
                {f.filename}
              </span>
              <span className="text-xs text-text-muted">
                {f.reject_reason}
              </span>
            </div>
          ))}
        </motion.div>
      )}

      {/* Era groups */}
      <div className="space-y-3">
        {groupedFiles.map((group, gi) => (
          <motion.div
            key={group.era}
            className="rounded-xl border border-border bg-surface overflow-hidden"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + gi * 0.08 }}
          >
            {/* Era header */}
            <button
              onClick={() => toggleEra(group.era)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-surface-hover transition-colors"
            >
              <div className="flex items-center gap-3">
                <ChevronDown
                  className={`w-4 h-4 text-text-muted transition-transform ${
                    openEras.has(group.era) ? "" : "-rotate-90"
                  }`}
                />
                <span className="text-sm font-semibold text-text-bright">
                  {group.label}
                </span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${eraBadgeColors[group.era]}`}
                >
                  {group.era}
                </span>
              </div>
              <span className="text-xs text-text-muted">
                {group.files.length} file{group.files.length !== 1 ? "s" : ""}
              </span>
            </button>

            {/* File list */}
            <AnimatePresence>
              {openEras.has(group.era) && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-border divide-y divide-border/50">
                    {group.files.map((file) => (
                      <div
                        key={file.path}
                        className="flex items-center gap-4 px-5 py-3 hover:bg-surface-hover transition-colors"
                      >
                        {fileTypeIcon(file.file_type)}
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-xs text-foreground truncate">
                            {file.filename}
                          </p>
                          <p className="text-[10px] text-text-muted mt-0.5">
                            {file.sheets} sheet{file.sheets !== 1 ? "s" : ""}
                            {file.holes.length > 0 && (
                              <>
                                {" "}&middot;{" "}
                                {file.holes.length > 3
                                  ? `${file.holes.slice(0, 3).join(", ")} +${file.holes.length - 3} more`
                                  : file.holes.join(", ")}
                              </>
                            )}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono text-text-muted">
                          {file.md5_hash}
                        </span>
                        {statusBadge(file)}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
