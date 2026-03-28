"use client";

import { motion } from "framer-motion";
import {
  MapPin,
  Compass,
  Layers,
  FlaskConical,
  Download,
  Info,
  ShieldCheck,
} from "lucide-react";
import AnimatedCounter from "../components/AnimatedCounter";

const exports = [
  {
    id: "collar",
    filename: "collar.csv",
    rows: 14,
    icon: MapPin,
    color: "text-accent-blue",
    bgColor: "bg-accent-blue/10 border-accent-blue/20",
    description:
      "Drill hole collar locations with HoleID, Easting, Northing, Elevation, Max_Depth, Azimuth, Dip. All 14 holes from 4 eras. UTM NAD83 Zone 10N coordinates.",
    downloadPath: "/downloads/collar.csv",
  },
  {
    id: "survey",
    filename: "survey.csv",
    rows: 103,
    icon: Compass,
    color: "text-accent-purple",
    bgColor: "bg-accent-purple/10 border-accent-purple/20",
    description:
      "Downhole survey records: HoleID, Depth, Azimuth, Dip. Includes collar-level and downhole gyroscopic measurements. 103 survey stations across all loaded holes.",
    downloadPath: "/downloads/survey.csv",
  },
  {
    id: "lithology",
    filename: "lithology.csv",
    rows: 380,
    icon: Layers,
    color: "text-severity-high",
    bgColor: "bg-severity-high/10 border-severity-high/20",
    description:
      "Lithology intervals: HoleID, From, To, LithCode. 380 intervals with normalized rock type codes. Dual-column pattern preserves original codes alongside standardized values.",
    downloadPath: "/downloads/lithology.csv",
  },
  {
    id: "assays",
    filename: "assays.csv",
    rows: 2264,
    icon: FlaskConical,
    color: "text-accent-green",
    bgColor: "bg-accent-green/10 border-accent-green/20",
    description:
      "Geochemical assay results: HoleID, From, To, SampleID, Au_ppm, Cu_pct, Ag_ppm, plus 30+ elements. 2,264 core samples. QAQC samples (Blanks, Standards, Pulp Duplicates) auto-filtered.",
    downloadPath: "/downloads/assays.csv",
  },
];

export default function ExportsDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-text-bright mb-1">
          LeapFrog Exports
        </h1>
        <p className="text-sm text-text-muted">
          4 CSV files ready for import into LeapFrog Geo (Seequent/Bentley)
        </p>
      </motion.div>

      {/* QAQC note */}
      <motion.div
        className="rounded-xl border border-accent-green/20 bg-accent-green/5 p-4 flex items-start gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <ShieldCheck className="w-5 h-5 text-accent-green flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-accent-green mb-1">
            QAQC Auto-Filtering Applied
          </p>
          <p className="text-xs text-text-muted leading-relaxed">
            403 QAQC samples (136 Blanks, 135 Standards, 132 Pulp Duplicates)
            have been automatically excluded from the assay export. Blanks and
            Standards lack depth intervals and would corrupt LeapFrog's interval
            validation. QAQC data is preserved in the database for separate
            analysis.
          </p>
        </div>
      </motion.div>

      {/* Export cards grid */}
      <div className="grid grid-cols-2 gap-4">
        {exports.map((exp, i) => {
          const Icon = exp.icon;
          return (
            <motion.div
              key={exp.id}
              className={`rounded-xl border bg-surface p-6 hover:bg-surface-hover transition-colors ${exp.bgColor}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.4 }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${exp.bgColor}`}
                  >
                    <Icon className={`w-5 h-5 ${exp.color}`} />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-bold text-text-bright">
                      {exp.filename}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">
                      <AnimatedCounter target={exp.rows} /> rows
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-text-muted leading-relaxed mb-4">
                {exp.description}
              </p>

              <a
                href={exp.downloadPath}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors border ${exp.bgColor} ${exp.color} hover:opacity-80`}
              >
                <Download className="w-3.5 h-3.5" />
                Download CSV
              </a>
            </motion.div>
          );
        })}
      </div>

      {/* Import instructions */}
      <motion.div
        className="rounded-xl border border-border bg-surface p-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-accent-blue" />
          <h3 className="text-sm font-semibold text-text-bright">
            LeapFrog Import Instructions
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-4 text-xs text-text-muted leading-relaxed">
          <div>
            <p className="font-semibold text-foreground mb-1">
              1. Open LeapFrog Geo
            </p>
            <p>
              Create a new project or open existing. Navigate to Drillhole Data
              in the Project Tree.
            </p>
          </div>
          <div>
            <p className="font-semibold text-foreground mb-1">
              2. Import Collar Table
            </p>
            <p>
              Right-click Drillhole Data &rarr; Import Drillholes &rarr; select
              collar.csv. Map HoleID, East, North, Elev columns.
            </p>
          </div>
          <div>
            <p className="font-semibold text-foreground mb-1">
              3. Add Survey & Interval Tables
            </p>
            <p>
              Import survey.csv as Survey table. Import lithology.csv and
              assays.csv as Interval tables. Verify From/To column mapping.
            </p>
          </div>
          <div>
            <p className="font-semibold text-foreground mb-1">
              4. Validate & Build Model
            </p>
            <p>
              LeapFrog will run its internal validation. With pre-validated data,
              expect zero import errors. Proceed to geological model construction.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Total summary */}
      <motion.div
        className="rounded-xl border border-border bg-surface p-4 flex items-center justify-between"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        <div className="flex items-center gap-6">
          <div className="text-center px-4">
            <div className="text-lg font-bold text-text-bright">
              <AnimatedCounter target={4} />
            </div>
            <p className="text-[10px] text-text-muted">Export Files</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="text-center px-4">
            <div className="text-lg font-bold text-text-bright">
              <AnimatedCounter target={2761} />
            </div>
            <p className="text-[10px] text-text-muted">Total Rows</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="text-center px-4">
            <div className="text-lg font-bold text-text-bright">
              <AnimatedCounter target={14} />
            </div>
            <p className="text-[10px] text-text-muted">Drill Holes</p>
          </div>
          <div className="w-px h-8 bg-border" />
          <div className="text-center px-4">
            <div className="text-lg font-bold text-accent-green">
              <AnimatedCounter target={403} />
            </div>
            <p className="text-[10px] text-text-muted">QAQC Filtered</p>
          </div>
        </div>
        <span className="text-[10px] text-text-muted">
          Pre-validated for LeapFrog Geo &middot; NI 43-101 compliant structure
        </span>
      </motion.div>
    </div>
  );
}
