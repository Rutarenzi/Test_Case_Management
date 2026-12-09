The candidate workflows use `scripts/ci-stages.sh` for stage execution and comparable metrics. Workflows keep checkout, Node/npm cache setup, job dependencies, and one short script call. Candidate C runs separate jobs and installs dependencies on each runner; it does not transfer dependency artifacts. Candidate B selection uses `.github/scripts/map-changes-to-tests.js` and `.github/test-selection-map.json`.

mode:job1	Execute installation, linting, type checking and unit tests.
job2	Execute integration tests.
job3	Execute E2E tests and production build.

UNIT_CONCURRENCY	inputs.unit-concurrency	Controls unit-test parallelism.
DIFF_REF	inputs.diff_ref	Git comparison reference.
FORCE_ALL	inputs.force_all	Forces complete test execution.
BENCHMARK_RUN	inputs.benchmark_run	Benchmark iteration identifier.
SUMMARY_TITLE	GITHUB_WORKFLOW + GITHUB_JOB	CI summary heading.


repository read
ci.yml
tests
helper scripts
README
make sure this automated Docker-based integration tests run properly on the cloud build server.