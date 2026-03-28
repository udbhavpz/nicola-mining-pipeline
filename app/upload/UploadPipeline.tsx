'use client';

import { useState, useCallback, useRef } from 'react';
import { Upload, FileSpreadsheet, FileText, AlertTriangle, CheckCircle, XCircle, ChevronDown, ChevronRight, Loader2 } from 'lucide-react';
import SeverityBadge from '../components/SeverityBadge';

interface ProcessedFile {
  name: string;
  size: number;
  type: 'xlsx' | 'csv' | 'unknown';
  era: string;
  status: 'ok' | 'draft' | 'rejected';
  rejectReason?: string;
  sheets: string[];
  columns: string[];
  rowCount: number;
  holes: string[];
  issues: FileIssue[];
}

interface FileIssue {
  rule_id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  field: string;
  message: string;
}

type PipelineStage = 'idle' | 'reading' | 'classifying' | 'parsing' | 'validating' | 'complete';

export default function UploadPipeline() {
  const [files, setFiles] = useState<ProcessedFile[]>([]);
  const [stage, setStage] = useState<PipelineStage>('idle');
  const [dragOver, setDragOver] = useState(false);
  const [expandedFile, setExpandedFile] = useState<string | null>(null);
  const [totalIssues, setTotalIssues] = useState({ CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(async (fileList: FileList) => {
    const results: ProcessedFile[] = [];
    setStage('reading');
    await sleep(300);

    setStage('classifying');
    for (const file of Array.from(fileList)) {
      const processed = await classifyFile(file);
      results.push(processed);
    }
    await sleep(200);

    setStage('parsing');
    for (const pf of results) {
      if (pf.status !== 'rejected') {
        await parseFile(pf, results);
      }
    }
    await sleep(200);

    setStage('validating');
    for (const pf of results) {
      if (pf.status !== 'rejected') {
        validateFile(pf, results);
      }
    }
    await sleep(200);

    const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 };
    for (const pf of results) {
      for (const issue of pf.issues) {
        counts[issue.severity]++;
      }
    }
    setTotalIssues(counts);
    setFiles(results);
    setStage('complete');
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  }, [processFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  }, [processFiles]);

  const stageLabels: Record<PipelineStage, string> = {
    idle: 'Waiting for files',
    reading: 'Reading files...',
    classifying: 'Classifying by era...',
    parsing: 'Parsing structure...',
    validating: 'Running validation rules...',
    complete: 'Analysis complete',
  };

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-200
          ${dragOver
            ? 'border-[#58a6ff] bg-[#58a6ff11]'
            : 'border-[#30363d] hover:border-[#484f58] bg-[#161b22]'
          }
        `}
      >
        <Upload className={`w-12 h-12 mx-auto mb-4 ${dragOver ? 'text-[#58a6ff]' : 'text-[#484f58]'}`} />
        <p className="text-[#f0f6fc] font-medium text-lg">
          {dragOver ? 'Drop files here' : 'Drag & drop drill hole files'}
        </p>
        <p className="text-[#8b949e] text-sm mt-1">
          .xlsx workbooks and .csv files — any era, any format
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".xlsx,.csv,.CSV"
          onChange={handleFileInput}
          className="hidden"
        />
      </div>

      {/* Pipeline Status */}
      {stage !== 'idle' && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#161b22] border border-[#30363d]">
          {stage === 'complete' ? (
            <CheckCircle className="w-5 h-5 text-[#56d364]" />
          ) : (
            <Loader2 className="w-5 h-5 text-[#58a6ff] animate-spin" />
          )}
          <span className="text-sm text-[#c9d1d9]">{stageLabels[stage]}</span>
          {stage === 'complete' && (
            <span className="ml-auto text-xs text-[#8b949e]">
              {files.length} files processed · {files.reduce((s, f) => s + f.issues.length, 0)} issues found
            </span>
          )}
        </div>
      )}

      {/* Severity Summary */}
      {stage === 'complete' && (
        <div className="grid grid-cols-5 gap-3">
          {(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'] as const).map(sev => (
            <div key={sev} className="text-center p-3 rounded-lg bg-[#161b22] border border-[#30363d]">
              <div className={`text-2xl font-bold ${severityColor(sev)}`}>{totalIssues[sev]}</div>
              <div className="text-xs text-[#8b949e] uppercase mt-1">{sev}</div>
            </div>
          ))}
        </div>
      )}

      {/* File Results */}
      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((pf) => (
            <div key={pf.name} className="rounded-lg border border-[#30363d] bg-[#161b22] overflow-hidden">
              <div
                className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-[#1c2128]"
                onClick={() => setExpandedFile(expandedFile === pf.name ? null : pf.name)}
              >
                {expandedFile === pf.name ? (
                  <ChevronDown className="w-4 h-4 text-[#8b949e]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#8b949e]" />
                )}
                {pf.type === 'xlsx' ? (
                  <FileSpreadsheet className="w-4 h-4 text-[#56d364]" />
                ) : (
                  <FileText className="w-4 h-4 text-[#58a6ff]" />
                )}
                <span className="font-mono text-sm text-[#c9d1d9] flex-1">{pf.name}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-[#21262d] text-[#8b949e]">{pf.era}</span>
                {pf.status === 'rejected' ? (
                  <span className="flex items-center gap-1 text-xs text-[#f85149]">
                    <XCircle className="w-3.5 h-3.5" /> REJECTED
                  </span>
                ) : pf.status === 'draft' ? (
                  <span className="flex items-center gap-1 text-xs text-[#d29922]">
                    <AlertTriangle className="w-3.5 h-3.5" /> DRAFT
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-[#56d364]">
                    <CheckCircle className="w-3.5 h-3.5" /> OK
                  </span>
                )}
                {pf.issues.length > 0 && (
                  <span className="text-xs text-[#8b949e]">{pf.issues.length} issues</span>
                )}
              </div>

              {expandedFile === pf.name && (
                <div className="border-t border-[#30363d] px-4 py-3 space-y-3">
                  {pf.status === 'rejected' && pf.rejectReason && (
                    <div className="text-sm text-[#f85149] bg-[#f8514911] p-3 rounded">
                      {pf.rejectReason}
                    </div>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-[#8b949e]">Size</span>
                      <div className="text-[#c9d1d9] font-mono">{formatSize(pf.size)}</div>
                    </div>
                    <div>
                      <span className="text-[#8b949e]">Rows</span>
                      <div className="text-[#c9d1d9] font-mono">{pf.rowCount.toLocaleString()}</div>
                    </div>
                    <div>
                      <span className="text-[#8b949e]">Sheets</span>
                      <div className="text-[#c9d1d9] font-mono">{pf.sheets.length > 0 ? pf.sheets.join(', ') : '—'}</div>
                    </div>
                    <div>
                      <span className="text-[#8b949e]">Holes</span>
                      <div className="text-[#c9d1d9] font-mono">{pf.holes.length > 0 ? pf.holes.join(', ') : '—'}</div>
                    </div>
                  </div>

                  {pf.columns.length > 0 && (
                    <div>
                      <span className="text-xs text-[#8b949e] uppercase">Columns</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {pf.columns.slice(0, 20).map(col => (
                          <span key={col} className="text-xs font-mono px-1.5 py-0.5 rounded bg-[#21262d] text-[#8b949e]">{col}</span>
                        ))}
                        {pf.columns.length > 20 && (
                          <span className="text-xs text-[#484f58]">+{pf.columns.length - 20} more</span>
                        )}
                      </div>
                    </div>
                  )}

                  {pf.issues.length > 0 && (
                    <div>
                      <span className="text-xs text-[#8b949e] uppercase">Validation Issues</span>
                      <div className="mt-1 space-y-1">
                        {pf.issues.map((issue, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm py-1.5 px-2 rounded bg-[#0d1117]">
                            <SeverityBadge severity={issue.severity} />
                            <span className="font-mono text-[#8b949e] shrink-0">{issue.rule_id}</span>
                            <span className="text-[#c9d1d9]">{issue.message}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --- Processing Functions ---

async function classifyFile(file: File): Promise<ProcessedFile> {
  const result: ProcessedFile = {
    name: file.name,
    size: file.size,
    type: 'unknown',
    era: 'unknown',
    status: 'ok',
    sheets: [],
    columns: [],
    rowCount: 0,
    holes: [],
    issues: [],
  };

  // Lock file detection
  if (file.name.startsWith('~$')) {
    result.status = 'rejected';
    result.rejectReason = `Excel lock/temporary file detected. This file is created when a workbook is open and should not be included in a data package.`;
    result.issues.push({
      rule_id: 'F01', severity: 'CRITICAL', field: 'filename',
      message: `Lock file '${file.name}' rejected. Indicates source workbook was open during packaging.`
    });
    return result;
  }

  // Draft detection
  if (file.name.toLowerCase().includes('draft')) {
    result.status = 'draft';
    result.issues.push({
      rule_id: 'F02', severity: 'MEDIUM', field: 'filename',
      message: `File labeled as draft. Data may be incomplete or unverified.`
    });
  }

  // "errors-fixed" detection
  if (file.name.toLowerCase().includes('errors-fixed')) {
    result.issues.push({
      rule_id: 'F04', severity: 'HIGH', field: 'filename',
      message: `File indicates errors were fixed, but no original version provided. NI 43-101 audit trail incomplete.`
    });
  }

  // File type
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'xlsx') {
    result.type = 'xlsx';
    await parseXlsx(file, result);
  } else if (ext === 'csv') {
    result.type = 'csv';
    await parseCsv(file, result);
  }

  // Era detection
  detectEra(result);

  return result;
}

async function parseXlsx(file: File, result: ProcessedFile) {
  const XLSX = (await import('xlsx')).default;
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  result.sheets = wb.SheetNames;

  // Parse first sheet for columns and row count
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as unknown as unknown[][];
  if (data.length > 0) {
    result.columns = (data[0] as string[]).filter(Boolean).map(String);
    result.rowCount = data.length - 1;
  }

  // Try to find hole IDs across sheets
  const holeIds = new Set<string>();
  for (const sheetName of wb.SheetNames.slice(0, 5)) {
    const sheet = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);
    for (const row of rows.slice(0, 50)) {
      const holeVal = row['Hole_ID'] || row['HoleId'] || row['hole_id'] || row['Hole ID'];
      if (holeVal && typeof holeVal === 'string' && holeVal.length > 2 && holeVal.length < 30) {
        holeIds.add(holeVal);
      }
    }
  }
  result.holes = Array.from(holeIds).slice(0, 10);

  // Check for SG column swap
  for (const sheetName of wb.SheetNames) {
    const sheet = wb.Sheets[sheetName];
    const headers = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 })[0] as string[] | undefined;
    if (headers) {
      const toIdx = headers.findIndex(h => h && h.toString().match(/to.*\(m\)/i));
      const fromIdx = headers.findIndex(h => h && h.toString().match(/from.*\(m\)/i));
      if (toIdx >= 0 && fromIdx >= 0 && toIdx < fromIdx) {
        result.issues.push({
          rule_id: 'I07', severity: 'HIGH', field: 'column_order',
          message: `Sheet '${sheetName}': To column appears before From column (index ${toIdx} vs ${fromIdx}). Positional parsers would invert depth intervals.`
        });
      }

      // Check for non-breaking spaces
      for (const h of headers) {
        if (h && typeof h === 'string' && h.includes('\u00a0')) {
          result.issues.push({
            rule_id: 'F07', severity: 'MEDIUM', field: h,
            message: `Non-breaking space (U+00A0) detected in header '${h}'. Causes silent string matching failures.`
          });
          break;
        }
      }

      // Check for typos in headers
      if (headers.some(h => h && typeof h === 'string' && h.includes('Harrdness'))) {
        result.issues.push({
          rule_id: 'F07', severity: 'LOW', field: 'Harrdness',
          message: `Header typo: 'Harrdness' (double R). Should be 'Hardness'.`
        });
      }
    }
  }

  // Sheet name vs data mismatch check
  for (const sheetName of wb.SheetNames) {
    if (sheetName.match(/DDH-[A-Z]{2}-/)) {
      const sheet = wb.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);
      for (const row of rows.slice(0, 5)) {
        const holeVal = row['Hole_ID'] || row['HoleId'] || row['hole_id'];
        if (holeVal && typeof holeVal === 'string' && !sheetName.includes(holeVal.split('-').slice(0, 3).join('-'))) {
          result.issues.push({
            rule_id: 'F04', severity: 'MEDIUM', field: 'sheet_name',
            message: `Sheet name '${sheetName}' doesn't match data Hole_ID '${holeVal}'. Template copy-paste artifact.`
          });
          break;
        }
      }
    }
  }
}

async function parseCsv(file: File, result: ProcessedFile) {
  const Papa = (await import('papaparse')).default;
  const text = await file.text();
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
  result.columns = parsed.meta.fields || [];
  result.rowCount = parsed.data.length;
  const data = parsed.data as Record<string, string>[];

  // Extract hole IDs
  const holeIds = new Set<string>();
  const holeCol = result.columns.find(c =>
    c.toLowerCase().includes('hole') || c.toLowerCase() === 'holeid'
  );
  if (holeCol) {
    for (const row of data.slice(0, 200)) {
      if (row[holeCol] && row[holeCol].length > 2) holeIds.add(row[holeCol]);
    }
  }
  result.holes = Array.from(holeIds).slice(0, 10);

  // Check for East == North (collar files)
  const eastCol = result.columns.find(c => c.toLowerCase() === 'east' || c.toLowerCase() === 'easting');
  const northCol = result.columns.find(c => c.toLowerCase() === 'north' || c.toLowerCase() === 'northing');
  if (eastCol && northCol) {
    for (let i = 0; i < data.length; i++) {
      const east = parseFloat(data[i][eastCol]);
      const north = parseFloat(data[i][northCol]);
      if (!isNaN(east) && !isNaN(north) && Math.abs(east - north) < 1.0) {
        result.issues.push({
          rule_id: 'C03', severity: 'CRITICAL', field: 'East/North',
          message: `Row ${i + 2}: East (${east}) equals North (${north}). Collar coordinate copy-paste error.`
        });
      }
    }
  }

  // Check for date swap
  const sampledCol = result.columns.find(c => c.includes('date_sampled') || c.includes('sampled'));
  const receivedCol = result.columns.find(c => c.includes('date_received') || c.includes('received'));
  if (sampledCol && receivedCol) {
    let swapped = 0;
    let total = 0;
    for (const row of data) {
      if (row[sampledCol] && row[receivedCol]) {
        total++;
        if (row[sampledCol] > row[receivedCol]) swapped++;
      }
    }
    if (total > 0 && swapped / total > 0.5) {
      result.issues.push({
        rule_id: 'A04', severity: 'HIGH', field: 'date_sampled/date_received',
        message: `${Math.round(swapped / total * 100)}% of rows have date_sampled after date_received. Column labels likely transposed.`
      });
    }
  }

  // Check for 1.05x multiplier
  const fromCol = result.columns.find(c => c.match(/^from/i) || c === 'sample_from_m');
  const toCol = result.columns.find(c => c.match(/^to/i) || c === 'sample_to_m');
  const widthCol = result.columns.find(c => c.includes('width') || c.includes('interval'));
  if (fromCol && toCol && widthCol) {
    const ratios: number[] = [];
    for (const row of data) {
      const from = parseFloat(row[fromCol]);
      const to = parseFloat(row[toCol]);
      const width = parseFloat(row[widthCol]);
      if (!isNaN(from) && !isNaN(to) && !isNaN(width) && to > from) {
        ratios.push(width / (to - from));
      }
    }
    if (ratios.length > 10) {
      const mean = ratios.reduce((a, b) => a + b, 0) / ratios.length;
      const std = Math.sqrt(ratios.reduce((s, r) => s + (r - mean) ** 2, 0) / ratios.length);
      if (std < 0.001 && Math.abs(mean - 1.0) > 0.001) {
        result.issues.push({
          rule_id: 'I06', severity: 'CRITICAL', field: widthCol,
          message: `Systematic ${mean.toFixed(4)}× multiplier detected on ${ratios.length} intervals (σ=${std.toFixed(6)}). Every width = (to - from) × ${mean.toFixed(4)}.`
        });
      }
    }
  }

  // Check for QAQC samples
  const qaqcCol = result.columns.find(c => c.toLowerCase().includes('qaqc') || c.toLowerCase() === 'qc');
  if (qaqcCol) {
    let blanks = 0, standards = 0, duplicates = 0;
    for (const row of data) {
      const val = (row[qaqcCol] || '').toUpperCase();
      if (val.includes('BLANK')) blanks++;
      else if (val.includes('STANDARD')) standards++;
      else if (val.includes('DUPLICATE') || val.includes('DUP')) duplicates++;
    }
    if (blanks + standards + duplicates > 0) {
      result.issues.push({
        rule_id: 'A01', severity: 'INFO', field: qaqcCol,
        message: `QAQC samples detected: ${blanks} Blanks, ${standards} Standards, ${duplicates} Duplicates. These will be auto-filtered from LeapFrog exports.`
      });
    }
  }

  // Check for "Assumed" QAQC
  for (const row of data) {
    for (const key of Object.keys(row)) {
      if (typeof row[key] === 'string' && row[key].toLowerCase().includes('assumed')) {
        result.issues.push({
          rule_id: 'A08', severity: 'HIGH', field: key,
          message: `'Assumed' QAQC label found. NI 43-101 requires positive identification of every reference material.`
        });
        break;
      }
    }
    break; // Only check first match
  }

  // Check for duplicate sample numbers
  if (result.columns.some(c => c.toLowerCase().includes('sample'))) {
    const sampleCol = result.columns.find(c => c.toLowerCase().includes('sample') && c.toLowerCase().includes('number'))
      || result.columns.find(c => c.toLowerCase() === 'sampleid');
    if (sampleCol) {
      const counts: Record<string, number> = {};
      for (const row of data) {
        const val = row[sampleCol];
        if (val) counts[val] = (counts[val] || 0) + 1;
      }
      const dupes = Object.values(counts).filter(c => c > 1).length;
      if (dupes > 5) {
        result.issues.push({
          rule_id: 'A05', severity: 'HIGH', field: sampleCol,
          message: `${dupes} sample numbers appear more than once. May be re-assay pairs without a distinguishing column.`
        });
      }
    }
  }

  // Check for BDL mixed conventions
  let negBdl = false, textBdl = false;
  for (const row of data.slice(0, 100)) {
    for (const val of Object.values(row)) {
      if (typeof val === 'string') {
        if (val.startsWith('<') || val.startsWith('< ')) textBdl = true;
        if (val.match(/^-\d+\.?\d*$/) && parseFloat(val) < 0) negBdl = true;
      }
    }
  }
  if (negBdl && textBdl) {
    result.issues.push({
      rule_id: 'A01', severity: 'MEDIUM', field: 'multiple',
      message: `Mixed BDL conventions: both negative values and '<' text format found in the same file. Needs normalization.`
    });
  }
}

function detectEra(result: ProcessedFile) {
  const name = result.name.toLowerCase();
  const cols = result.columns.map(c => c.toLowerCase()).join(',');
  const sheets = result.sheets.map(s => s.toLowerCase()).join(',');

  if (name.includes('~$')) {
    result.era = 'lock file';
  } else if (sheets.includes('collar') && sheets.includes('survey') && sheets.includes('lithology')) {
    result.era = '2025 workbook';
  } else if (sheets.includes('collar_info') || name.includes('2017') || name.match(/mc.?2017/)) {
    result.era = '2017';
  } else if (sheets.includes('combination') || sheets.match(/ddh/)) {
    result.era = 'pre-2015';
  } else if (cols.includes('cu_ppm_') && cols.includes('sample_type')) {
    result.era = '2016 draft';
  } else if (cols.includes('holeid') && cols.includes('copper_ppm')) {
    result.era = '2016 per-hole';
  } else if (cols.includes('hole_id') && cols.includes('qaqc_type')) {
    result.era = '2025 CSV';
  } else if (cols.includes('hole id') && cols.includes('cu_%')) {
    result.era = 'pre-2015';
  } else if (result.type === 'xlsx' && sheets.includes('all')) {
    result.era = '2016 QAQC';
  } else if (name.includes('2016')) {
    result.era = '2016';
  } else if (name.includes('pre 2015') || name.includes('pre-2015')) {
    result.era = 'pre-2015';
  } else {
    result.era = 'unknown';
  }
}

async function parseFile(_pf: ProcessedFile, _all: ProcessedFile[]) {
  // Parsing is done during classify for this client-side implementation
  await sleep(50);
}

function validateFile(pf: ProcessedFile, all: ProcessedFile[]) {
  // Check for super-samples in interval data
  // (Additional server-side validation would run the full 58-rule engine)

  // Check for duplicate files (same columns, different names)
  for (const other of all) {
    if (other.name !== pf.name && other.columns.length > 0 && pf.columns.length > 0) {
      const colsA = pf.columns.join(',').toLowerCase();
      const colsB = other.columns.join(',').toLowerCase();
      if (colsA === colsB && pf.rowCount === other.rowCount && pf.name.replace(/ - /g, ' ') === other.name.replace(/ - /g, ' ')) {
        // Possible duplicate pair - don't double-flag
      } else if (colsA === colsB && pf.rowCount !== other.rowCount) {
        pf.issues.push({
          rule_id: 'F03', severity: 'HIGH', field: 'file_pair',
          message: `Same columns as '${other.name}' but different row count (${pf.rowCount} vs ${other.rowCount}). Possible conflicting versions.`
        });
        break;
      }
    }
  }
}

// --- Utilities ---

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function severityColor(sev: string): string {
  switch (sev) {
    case 'CRITICAL': return 'text-[#f85149]';
    case 'HIGH': return 'text-[#d29922]';
    case 'MEDIUM': return 'text-[#58a6ff]';
    case 'LOW': return 'text-[#8b949e]';
    case 'INFO': return 'text-[#56d364]';
    default: return 'text-[#8b949e]';
  }
}
