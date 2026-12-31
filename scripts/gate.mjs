// The gate on main. Runs after every push to main, and before a release is tagged.
// A commit on main has to have come from a merged pull request that closes an issue. If it did not,
// this fails loudly, no release is tagged, and an issue is opened so the push cannot pass unseen.
import { execSync } from 'node:child_process';

const { GITHUB_REPOSITORY, GITHUB_SHA, GATE_DRY } = process.env;
const api = (path) => JSON.parse(execSync(`gh api ${path}`, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }));
export const CLOSES = /\b(closes|fixes|resolves)\s+#(\d+)/i;

// Why this commit may not be on main, or an empty string when it came in properly.
export function verdict(pulls, author = '') {
  if (/\[bot\]$/.test(author)) return '';
  const merged = pulls.filter((p) => p.merged_at && p.base && p.base.ref === 'main');
  if (!merged.length) return 'It did not come from a merged pull request.';
  if (!merged.some((p) => CLOSES.test(p.body || '') || /\[bot\]$/.test((p.user || {}).login || ''))) return 'Its pull request (#' + merged[0].number + ') closes no issue.';
  return '';
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const commit = api(`repos/${GITHUB_REPOSITORY}/commits/${GITHUB_SHA}`);
  const why = verdict(api(`repos/${GITHUB_REPOSITORY}/commits/${GITHUB_SHA}/pulls`), (commit.author || {}).login || '');
  if (!why) { console.log('This commit came through a pull request that closes an issue.'); process.exit(0); }
  const short = GITHUB_SHA.slice(0, 7);
  const title = 'A change reached main outside the rules: ' + short;
  const body = ['Commit ' + GITHUB_SHA + ' is on `main`. ' + why, '',
    'The rule in `CLAUDE.md`: no issue, no pull request; no pull request, no change.', '',
    '## Done when', '- [ ] The change is either reverted, or written up here with why it had to go in this way.', '- [ ] Whoever pushed it has read the Shipping section of `CLAUDE.md`.', '',
    '## Tests', '- The next push to `main` passes "Came through a pull request".'].join('\n');
  console.error(title + '\n' + why);
  if (!GATE_DRY) {
    const open = api(`repos/${GITHUB_REPOSITORY}/issues?state=open&per_page=100`).some((i) => i.title === title);
    if (!open) execSync(`gh api -X POST repos/${GITHUB_REPOSITORY}/issues --input -`, { input: JSON.stringify({ title, body, labels: ['needs-maki'] }) });
  }
  process.exit(1);
}
