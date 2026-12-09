# CI Architecture

## 1. Baseline (`.github/workflows/ci.yml`)
`ubuntu-latest` (`7 GB` RAM / `14 GB` disk, Node `22`): `Lint -> Type Check -> Unit (~2m) -> Integration (~4m) -> E2E (~6m) -> Build`.
- **5-run baseline mean:** _TBD_ (time, peak RSS, disk, 0% flakes target).

## 2. Candidates
- **Candidate A (`ci-candidate-a.yml`):** Single runner, shared `npm ci` + lockfile cache, 4-worker unit (`--test-concurrency=4`), sequential Integration + E2E.
- **Candidate B (`ci-candidate-b.yml`):** Path-based selective execution via `.github/scripts/map-changes-to-tests.js` and `.github/test-selection-map.json`; skips unaffected installs and layers (full run on lockfile/workflow changes).
- **Candidate C (`ci-candidate-c.yml`):** 3 split jobs (`Install+Unit` -> `Integration` -> `E2E+Build`); each runner installs dependencies independently and reports per-job metrics.
- All three candidates call `scripts/ci-stages.sh` directly. Workflow files retain checkout, Node/cache setup, job dependencies, and a short script invocation.
- **Cache priming (`prime-cache.yml`):** Manual npm cache warm-up, excluded from candidate measurements.
- Tests are organized at the repository root: `tests/unit/`, `tests/integration/`, and `tests/e2e/`. Root npm scripts delegate to the backend and frontend package runners.

## 3. Metrics
`sample-resources.sh` collects runner memory/disk samples, and `report-peaks.sh` reports their peaks. `run-metrics.sh <run-id>` prints GitHub Actions run and step timings. The workflow invokes these scripts directly; raw observations belong in `docs/ci-measurements.md`.
- **Baseline:** `.github/workflows/ci.yml` publishes resource peaks and run timings.
- **Run-level step timings:** `bash .github/scripts/run-metrics.sh <run-id>`.

## 4. Selection Criteria (5 Runs Each on GitHub UI)
Compare against baseline on:
1. **>= 20% faster** total runtime
2. **< 3 min** feedback latency
3. **0% flakes** across 5 runs
4. **Within limits** (`< 7 GB` RAM, `< 14 GB` disk)

**Promotion:** Update `.github/workflows/ci.yml` to the winning architecture, retaining its `push`/`pull_request` triggers on `main`/`master`. Candidate workflows remain `workflow_dispatch` only.

## 5. Local Dev (No MongoDB Required)
- **Fast check:** `npm run lint:ci && npm run test:unit` from the repository root.
- **Full suite:** `npm run test:unit && npm run test:integration && npm run test:e2e` from the repository root, followed by `npm run build`.
