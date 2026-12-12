https://chatgpt.com/s/t_6b1d80428dc08191afc316e4b5880d42

RUN_ID=$(gh run list --workflow ci-candidate-a.yml --status completed --limit 1 --json databaseId --jq '.[0].databaseId') &&
bash scripts/run-metrics.sh "$RUN_ID"

