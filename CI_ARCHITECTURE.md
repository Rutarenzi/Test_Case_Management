# CI Architecture

## 1. Baseline (`.github/workflows/ci.yml`)
`ubuntu-latest` (Node `22`): `Lint -> Type Check -> Unit -> Integration -> E2E -> Build`.
- **Available historical observations:** 2 successful runs (357s, 183s; median 270s), plus 3 cancelled runs. This is not a five-run baseline; resource measurements are unavailable.

## 2. Candidates
- **Candidate A (`ci-candidate-a.yml`):** Single runner, shared `npm ci` + lockfile cache, 4-worker unit (`--test-concurrency=4`), sequential Integration + E2E.
- **Candidate B (`ci-candidate-b.yml`):** Analyzes changed paths with `.github/scripts/map-changes-to-tests.js` and `.github/test-selection-map.json`, installs dependencies once, and conditionally runs unit, integration, and E2E tests. Package/config/workflow changes and unmapped paths run every suite; lint/type-check/build run only when no test job failed.
- **Candidate C (`ci-candidate-c.yml`):** Runs lint/type-check/unit first, then integration and E2E in parallel using a shared tar archive of dependencies; verifies executable `.bin` links before testing and builds only if tests pass.
- Candidate B uses separate analyze, shared-install, conditional test, and gated build jobs. It supports manual dispatch, push, and pull-request events so change selection can use the push-before commit or PR merge base. Candidate A and C are manual-dispatch candidates.
- **Cache priming (`prime-cache.yml`):** Manual npm cache warm-up, excluded from candidate measurements.
- Tests are organized at the repository root: `tests/unit/`, `tests/integration/`, and `tests/e2e/`. Root npm scripts delegate to the backend and frontend package runners.

## 3. Metrics
`sample-resources.sh` collects runner memory and disk-use samples, and `report-peaks.sh` reports peak memory and disk growth. `run-metrics.sh <run-id>` prints GitHub Actions run and step timings plus elapsed time to first failed step. The workflow invokes these scripts directly; raw observations belong in `docs/ci-measurements.md`.
- **Baseline:** `.github/workflows/ci.yml` publishes resource peaks and run timings.
- **Run-level step timings:** `bash .github/scripts/run-metrics.sh <run-id>`.

## 4. Selection Criteria (at least 5 successful runs per workflow)
Compare against baseline on:
1. **>= 20% faster** total runtime
2. **< 3 min** feedback latency
3. **0% flakes** across 5 runs
4. **Within limits** (`< 7 GB` RAM, `< 14 GB` disk)

The 270-second figure is only a provisional reference; a 20% reduction would mean 216 seconds or less. Candidate and resource runs have not been collected, so no winner or improvement is claimed.

**Promotion:** Only after comparable runs meet the criteria, update `.github/workflows/ci.yml` to the winning architecture, retaining its `push`/`pull_request` triggers on `main`/`master`.

## 5. Local Dev (No MongoDB Required)
- **Fast check:** `npm run lint:ci && npm run test:unit` from the repository root.
- **Full suite:** `npm run test:unit && npm run test:integration && npm run test:e2e` from the repository root, followed by `npm run build`.
