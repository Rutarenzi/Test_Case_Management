const fs = require('node:fs');

const changedFilesPath = process.argv[2];
const rawList =
  changedFilesPath && fs.existsSync(changedFilesPath)
    ? fs.readFileSync(changedFilesPath, 'utf8')
    : '';

const changedFiles = rawList
  .split('\n')
  .map((file) => file.replace(/\r$/, '').trim())
  .filter(Boolean);

const map = JSON.parse(fs.readFileSync('.github/test-selection-map.json', 'utf8'));

const hit = (patterns = []) =>
  changedFiles.some((file) => patterns.some((pattern) => new RegExp(pattern).test(file)));

// Treat package.json, lockfiles, tsconfig, jest/playwright configs (root or nested), and .github/ as "run everything"
const all =
  changedFiles.length === 0 ||
  changedFiles.some((file) =>
    /(^|\/)(package\.json|package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|tsconfig(?:\.[^/]+)?\.json|jest\.config(?:\.[^/]+)?|playwright\.config(?:\.[^/]+)?)$|^\.github(?:\/|$)/.test(
      file,
    ),
  );

const selected = {
  unit: all || hit(map.unitPatterns),
  integration: all || hit(map.integrationPatterns),
  e2e: all || hit(map.e2ePatterns),
};

// Fail-safe: if changed files didn't match any pattern, run all suites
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
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `${line}\n`);
  }
}
