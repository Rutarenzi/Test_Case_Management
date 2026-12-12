#!/usr/bin/env bash
# usage: run-metrics.sh RUN_ID
RUN="$1"
gh run view "$RUN" --json startedAt,updatedAt,conclusion --jq \
 '"run='"$RUN"' total_s=\(((.updatedAt|fromdateiso8601)-(.startedAt|fromdateiso8601))) conclusion=\(.conclusion)"'
gh api "repos/{owner}/{repo}/actions/runs/$RUN/jobs" --jq '
 .jobs[] | .name as $j | .steps[]
 | select(.started_at != null and .completed_at != null)
 | [$j, .name, .conclusion,
 ((.completed_at|fromdateiso8601) - (.started_at|fromdateiso8601))] | @tsv'
# time to first failure (seconds after run start):
gh api "repos/{owner}/{repo}/actions/runs/$RUN/jobs" --jq \
 '[.jobs[].steps[] | select(.conclusion=="failure") | .completed_at] | min'