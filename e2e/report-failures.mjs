import fs from 'node:fs';

const reportPath = 'test-results/e2e-results.json';
if (!fs.existsSync(reportPath)) process.exit(0);

const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const failures = [];
function visit(suite) {
  for (const spec of suite.specs || []) {
    for (const test of spec.tests || []) {
      const result = [...(test.results || [])].reverse().find(item => item.status === 'failed' || item.status === 'timedOut');
      if (test.status !== 'unexpected' && !result) continue;
      const error = result?.errors?.[0] || {};
      const recentSteps = [];
      function collectSteps(steps = []) {
        for (const step of steps) {
          collectSteps(step.steps || []);
          if (step.error || recentSteps.length < 10) recentSteps.push(`${step.title}${step.error?.message ? ` [${step.error.message.split('\n')[0]}]` : ''}`);
        }
      }
      collectSteps(result?.steps || []);
      failures.push({ file: spec.file || suite.file || 'e2e', line: spec.line || 1, title: spec.title, message: [String(error.message || test.status || 'Browser test failed').split('\n').slice(0, 8).join(' | '), recentSteps.slice(-12).join(' > ')].filter(Boolean).join(' | ').slice(0, 2500) });
    }
  }
  for (const child of suite.suites || []) visit(child);
}
for (const suite of report.suites || []) visit(suite);
for (const failure of failures) {
  const file = failure.file.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
  const message = `${failure.title}: ${failure.message}`.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
  console.log(`::error file=${file},line=${failure.line},title=Playwright E2E failure::${message}`);
}
if (!failures.length && report.errors?.length) {
  for (const error of report.errors) console.log(`::error title=Playwright setup failure::${String(error.message || error).split('\n')[0].slice(0, 500)}`);
}
