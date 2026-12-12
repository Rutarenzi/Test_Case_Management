import fs from 'node:fs';
import path from 'node:path';

const inputFile = process.argv[2] || 'docs/baseline-raw.tsv';
const outputFile = process.argv[3] || 'docs/ci-measurements.md';

function median(values) {
  const nums = values
    .filter((v) => typeof v === 'number' && Number.isFinite(v))
    .sort((a, b) => a - b);
  if (nums.length === 0) return null;
  const mid = Math.floor(nums.length / 2);
  const rawMed =
    nums.length % 2 !== 0 ? nums[mid] : (nums[mid - 1] + nums[mid]) / 2;
  return Math.round(rawMed * 10) / 10;
}

function parseTsv(raw) {
  const blocks = raw
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n(?=run=)/)
    .filter(Boolean);

  return blocks.map((block, index) => {
    const lines = block.trim().split('\n');
    const header = lines[0];

    const totalMatch = header.match(/\btotal_s=(\d+)/);
    const conclusionMatch = header.match(/\bconclusion=([^\s]*)/);

    const steps = {};
    for (const line of lines.slice(1)) {
      const parts = line.split('\t');
      if (parts.length < 4) continue;
      const [, stepName, , durRaw] = parts;
      const dur = Number(durRaw.trim());
      if (!Number.isNaN(dur)) {
        steps[stepName.trim()] = dur;
      }
    }

    const e2eSummary = block.match(/\be2e_s=(\d+)/);
    const buildSummary = block.match(/\bbuild_s=(\d+)/);
    const ramMatch = block.match(/\bpeak_ram_mb=([\d.]+)/);
    const diskMatch = block.match(/\bpeak_disk_delta_mb=([\d.]+)/);

    const install = steps['Install dependencies'] ?? null;
    const lint = steps['Lint'] ?? null;
    const typecheck = steps['Type check'] ?? null;
    const lintType =
      lint !== null || typecheck !== null
        ? (lint ?? 0) + (typecheck ?? 0)
        : null;
    const unit = steps['Unit tests'] ?? null;
    const integr = steps['Integration tests'] ?? null;
    const e2e =
      steps['E2E tests'] ?? (e2eSummary ? Number(e2eSummary[1]) : null);
    const build =
      steps['Production build'] ??
      (buildSummary ? Number(buildSummary[1]) : null);

    const peakRam = ramMatch ? Number(ramMatch[1]) : null;
    const peakDisk = diskMatch ? Number(diskMatch[1]) : null;
    const total = totalMatch ? Number(totalMatch[1]) : null;
    const result = conclusionMatch && conclusionMatch[1] ? conclusionMatch[1] : 'unknown';

    return {
      runNum: index + 1,
      total,
      install,
      lintType,
      unit,
      integr,
      e2e,
      build,
      peakRam,
      peakDisk,
      result,
    };
  });
}

function fmtSec(val) {
  return val === null || val === undefined ? ' ' : `${val}s`;
}

function fmtMb(val) {
  return val === null || val === undefined ? ' ' : `${val} MB`;
}

function buildMarkdownTable(rows) {
  const header =
    '| Run        | Total     | Install | Lint/Type | Unit | Integr. | E2E    | Build | Peak RAM | Peak disk | Result |';
  const separator =
    '| :--------- | :---:     | :-----: | :-------: | :--: | :-----: | :-:    | :---: | :------: | :-------: | :----: |';

  const body = rows.map(
    (r) =>
      `| ${String(r.runNum).padEnd(10)} | ${fmtSec(r.total).padEnd(9)} | ${fmtSec(r.install).padEnd(7)} | ${fmtSec(r.lintType).padEnd(9)} | ${fmtSec(r.unit).padEnd(4)} | ${fmtSec(r.integr).padEnd(7)} | ${fmtSec(r.e2e).padEnd(6)} | ${fmtSec(r.build).padEnd(5)} | ${fmtMb(r.peakRam).padEnd(8)} | ${fmtMb(r.peakDisk).padEnd(9)} | ${r.result.padEnd(6)} |`
  );

  const passCount = rows.filter((r) => r.result === 'success').length;
  const summaryResult = `${passCount}/${rows.length} pass`;

  const medRow = `| **Median** | ${fmtSec(median(rows.map((r) => r.total))).padEnd(9)} | ${fmtSec(median(rows.map((r) => r.install))).padEnd(7)} | ${fmtSec(median(rows.map((r) => r.lintType))).padEnd(9)} | ${fmtSec(median(rows.map((r) => r.unit))).padEnd(4)} | ${fmtSec(median(rows.map((r) => r.integr))).padEnd(7)} | ${fmtSec(median(rows.map((r) => r.e2e))).padEnd(6)} | ${fmtSec(median(rows.map((r) => r.build))).padEnd(5)} | ${fmtMb(median(rows.map((r) => r.peakRam))).padEnd(8)} | ${fmtMb(median(rows.map((r) => r.peakDisk))).padEnd(9)} | ${summaryResult.padEnd(6)} |`;

  return [header, separator, ...body, medRow].join('\n');
}

function writeTableToMarkdown(tsvPath, mdPath) {
  const rawTsv = fs.readFileSync(tsvPath, 'utf8');
  const rows = parseTsv(rawTsv);
  const newTable = buildMarkdownTable(rows);

  fs.mkdirSync(path.dirname(mdPath), { recursive: true });

  if (fs.existsSync(mdPath)) {
    const existingMd = fs.readFileSync(mdPath, 'utf8');
    const tableRegex = /\| Run\s*\| Total[\s\S]*?\| \*\*Median\*\*[^\n]*/;
    if (tableRegex.test(existingMd)) {
      fs.writeFileSync(mdPath, existingMd.replace(tableRegex, newTable), 'utf8');
      return;
    }
  }

  fs.writeFileSync(mdPath, `${newTable}\n`, 'utf8');
}

writeTableToMarkdown(inputFile, outputFile);
console.log(`Updated table in ${outputFile}`);
