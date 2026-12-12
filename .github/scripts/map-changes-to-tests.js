const fs = require('node:fs');
const changedFiles = fs
  .readFileSync(process.argv[2], 'utf8')
  .split('\n')
  .map((file) => file.replace(/\r$/, ''))
  .filter(Boolean);
const map = JSON.parse(fs.readFileSync('.github/test-selection-map.json', 'utf8'));
const hit = (patterns) =>
  changedFiles.some((file) => patterns.some((pattern) => new RegExp(pattern).test(file)));
const all = changedFiles.some((file) =>
  /(^|\/)(package\.json|package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|tsconfig(?:\.[^/]+)?\.json|jest\.config(?:\.[^/]+)?|playwright\.config(?:\.[^/]+)?)$|^\.github(?:\/|$)/.test(file),
);

const selected = {
  unit: all || hit(map.unitPatterns),
  integration: all || hit(map.integrationPatterns),
  e2e: all || hit(map.e2ePatterns),
};
if (!Object.values(selected).some(Boolean)) {
  for (const suite of Object.keys(selected)) selected[suite] = true;
}

const outputs = {
  ...selected,
  suites: JSON.stringify(Object.keys(selected).filter((suite) => selected[suite])),
};
for (const [key, value] of Object.entries(outputs)) {
  const line = `${key}=${value}`;
  console.log(line);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${line}\n`);
}
