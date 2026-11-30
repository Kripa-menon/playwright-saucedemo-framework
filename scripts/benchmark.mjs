/**
 * Measures how long the Chromium suite takes in three set-ups:
 *   1. serial (1 worker), UI login in every test
 *   2. parallel (default workers), UI login in every test
 *   3. parallel + storage state (log in once, reuse the session)
 *
 * Each scenario runs several times and the median is reported, because a single
 * run against a live website varies by several seconds.
 *
 * Usage:  npm run benchmark            (3 runs per scenario)
 *         BENCHMARK_RUNS=5 npm run benchmark
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const RUNS = Number(process.env.BENCHMARK_RUNS ?? 3);
const PLAYWRIGHT_CLI = path.join("node_modules", "playwright", "cli.js");
const RESULTS_FILE = path.join("docs", "benchmark-results.md");

const scenarios = [
  {
    name: "Serial (1 worker), UI login in every test",
    args: ["--workers=1"],
    env: { AUTH_MODE: "ui" },
  },
  {
    name: "Parallel (default workers), UI login in every test",
    args: [],
    env: { AUTH_MODE: "ui" },
  },
  {
    name: "Parallel + storage state (log in once)",
    args: [],
    env: { AUTH_MODE: "storage" },
  },
];

function runOnce(scenario) {
  const start = performance.now();
  const result = spawnSync(
    process.execPath,
    [
      PLAYWRIGHT_CLI,
      "test",
      "--project=chromium",
      "--reporter=dot",
      ...scenario.args,
    ],
    {
      stdio: "inherit",
      env: { ...process.env, BENCHMARK: "1", ...scenario.env },
    },
  );
  const seconds = (performance.now() - start) / 1000;

  if (result.status !== 0) {
    throw new Error(
      `"${scenario.name}" failed (exit code ${result.status}). Fix failing tests before benchmarking.`,
    );
  }
  return seconds;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

const results = [];
for (const scenario of scenarios) {
  const times = [];
  for (let run = 1; run <= RUNS; run++) {
    console.log(`\n=== ${scenario.name}: run ${run} of ${RUNS} ===`);
    times.push(runOnce(scenario));
  }
  results.push({ scenario: scenario.name, times, median: median(times) });
}

const baseline = results[0].median;
const rows = results.map((r) => ({
  Scenario: r.scenario,
  "Median (s)": r.median.toFixed(1),
  "Fastest (s)": Math.min(...r.times).toFixed(1),
  "Slowest (s)": Math.max(...r.times).toFixed(1),
  "vs serial": `${((1 - r.median / baseline) * 100).toFixed(0)}% faster`,
}));

console.log("\nResults (Chromium only, artifacts off):");
console.table(rows);

const header = Object.keys(rows[0]);
const markdown = [
  "# Benchmark results",
  "",
  `- Date: ${new Date().toISOString().slice(0, 10)}`,
  `- Machine: ${os.cpus()[0]?.model.trim() ?? "unknown CPU"}, ${os.availableParallelism()} logical cores, ${os.platform()}`,
  `- Runs per scenario: ${RUNS} (median reported)`,
  "- Browser: Chromium only; screenshots, video and traces off",
  "",
  `| ${header.join(" | ")} |`,
  `| ${header.map(() => "---").join(" | ")} |`,
  ...rows.map((row) => `| ${header.map((h) => row[h]).join(" | ")} |`),
  "",
].join("\n");

fs.mkdirSync(path.dirname(RESULTS_FILE), { recursive: true });
fs.writeFileSync(RESULTS_FILE, markdown);
console.log(`Saved to ${RESULTS_FILE}`);
