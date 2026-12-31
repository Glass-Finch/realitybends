// The automatic reviewer. Runs on every pull request, reads the diff, and leaves one comment
// that says what it looked at and what a person still has to look at. It fails the pull request
// only for the house rules that are never negotiable.
import { execSync } from 'node:child_process';
import { boring, stale, STRONG, SILLY } from './filth.mjs';

const sh = (cmd) => execSync(cmd, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const { PR_NUMBER, PR_BODY = '', PR_TITLE = '', PR_AUTHOR = '', BASE_SHA, HEAD_SHA, GITHUB_REPOSITORY } = process.env;
// Maki's rule for this repository: a title with no curse word in it is a failed title.
// One list of curse words, kept in scripts/filth.mjs, so the two rules can never disagree about what counts.
export const FILTHY = STRONG;
const isBot = /\[bot\]$/.test(PR_AUTHOR);

const files = sh(`git diff --name-only ${BASE_SHA}...${HEAD_SHA}`).split('\n').filter(Boolean);
// Content rules apply to the files a visitor's browser receives, not to scripts and docs that describe the rules.
const SITE = "-- '*.html' s css js data vercel.json";
const added = sh(`git diff --unified=0 ${BASE_SHA}...${HEAD_SHA} ${SITE}`).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).map((l) => l.slice(1));
const stat = sh(`git diff --shortstat ${BASE_SHA}...${HEAD_SHA}`).trim();
const touched = (re) => files.some((f) => re.test(f));
const addedHas = (re) => added.some((l) => re.test(l));

const blockers = [];
const notes = [];

if (!isBot && !/\b(closes|fixes|resolves)\s+#\d+/i.test(PR_BODY)) blockers.push('The description has no "Closes #N" line. Every change is tied to an issue.');
if (!isBot && !FILTHY.test(PR_TITLE) && !SILLY.test(PR_TITLE)) blockers.push('The title is clean. Titles and commit messages here are filthy, funny and true: say what changed, then curse about it. See Shipping in `CLAUDE.md`.');
// A boring title fails, and so does a boring commit on the branch. Merge commits are let through.
if (!isBot && boring(PR_TITLE)) blockers.push('The title is boring. ' + boring(PR_TITLE));
for (const subject of isBot ? [] : sh(`git log --no-merges --format=%s ${BASE_SHA}..${HEAD_SHA}`).split('\n').filter(Boolean)) {
  if (boring(subject)) blockers.push('A commit on this branch is boring. ' + boring(subject) + ' Reword it (`git commit --amend` or a rebase) before this merges.');
}
// A title that swears the way the last five did, or opens like a recent one, is a rerun.
const lately = isBot ? [] : sh(`git log --no-merges --format=%s -n 30 ${BASE_SHA}`).split('\n').filter(Boolean);
if (!isBot && stale(PR_TITLE, lately)) blockers.push('The title is a rerun. ' + stale(PR_TITLE, lately));
// The issue a pull request closes has to be a real one, and not another pull request.
const closes = [...PR_BODY.matchAll(/\b(?:closes|fixes|resolves)\s+#(\d+)/gi)].map((m) => m[1]);
for (const n of isBot ? [] : closes) {
  let issue = null;
  try { issue = JSON.parse(sh(`gh api repos/${GITHUB_REPOSITORY}/issues/${n}`)); } catch { /* no such issue */ }
  if (!issue) blockers.push('The description closes #' + n + ', and there is no such issue.');
  else if (issue.pull_request) blockers.push('The description closes #' + n + ', which is a pull request. Name the issue.');
  else if (!/##\s*Tests/i.test(issue.body || '')) blockers.push('Issue #' + n + ' has no "Tests" list. Every issue names its tests before the work starts.');
}
// A new page, script or workflow is written into the README, and a new page into the user stories, in the same pull request.
const born = sh(`git diff --name-only --diff-filter=A ${BASE_SHA}...${HEAD_SHA}`).split('\n').filter(Boolean);
const newParts = born.filter((f) => /^[^/]+\.html$|^js\/[^/]+\.js$|^scripts\/[^/]+\.mjs$|^\.github\/workflows\//.test(f));
if (!isBot && newParts.length && !touched(/^README\.md$/) && !touched(/^docs\/QA\.md$/)) blockers.push('New: ' + newParts.join(', ') + '. The README (or `docs/QA.md` for a workflow) has to say what it is, in this pull request.');
if (!isBot && born.some((f) => /^[^/]+\.html$/.test(f)) && !touched(/^docs\/USER-STORIES\.md$/)) blockers.push('A new page was added with no story in `docs/USER-STORIES.md`.');
if (touched(/^vercel\.json$/)) notes.push('**Security header changed.** `vercel.json` controls what the page is allowed to load. Check that the security header itself is still strict; a new rewrite or redirect is fine.');
if (addedHas(/unsafe-inline|unsafe-eval/)) blockers.push('Something adds `unsafe-inline` or `unsafe-eval`. The security header stays strict.');
if (addedHas(/service_role|sb_secret_|-----BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}/)) blockers.push('Something that looks like a secret key was added. Remove it and tell Maki, because a key that reached GitHub has to be replaced.');
if (addedHas(/<script(?![^>]*(src=|application\/ld\+json))/i)) blockers.push('An inline `<script>` was added. Scripts live in `js/site.js`.');
if (addedHas(/google-analytics|googletagmanager|gtag\(|fbq\(|hotjar|segment\.com|plausible\.io|fonts\.googleapis/i)) blockers.push('A tracker or a remote font was added. The page loads nothing from another host except Spotify covers.');
const anyAdded = sh(`git diff --unified=0 ${BASE_SHA}...${HEAD_SHA}`).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++'));
if (anyAdded.some((l) => /eyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]*c2VydmljZV9yb2xl|-----BEGIN [A-Z ]*PRIVATE KEY-----\s*$/.test(l))) blockers.push('A service-role key or a private key was added somewhere in the repository. Remove it and tell Maki.');
if (touched(/^supabase\//)) notes.push('**The database schema file changed.** Changing this file does not change the live database. Put what needs to be run in an issue labeled needs-maki, since the database is on her account.');
if (touched(/^scripts\/check\.mjs$/)) notes.push('**The checks themselves changed.** Make sure no check was loosened to get a pass.');
if (touched(/^\.github\//)) notes.push('**Automation changed.** Workflows run with write access to this repository; read the diff.');
if (touched(/^index\.html$/) && !touched(/^docs\/COPY\.md$/)) notes.push('`index.html` changed and `docs/COPY.md` did not. If any words changed, the copy deck needs the same change.');
if (touched(/^data\/catalog\.json$/) && !touched(/^docs\/CATALOG\.md$/)) notes.push('The catalog changed and `docs/CATALOG.md` did not. Add the release there too.');
if (touched(/^(css|js)\//) || touched(/^index\.html$/)) notes.push('The page, the look or the player changed. Open the preview link on a phone and run the matching part of `docs/QA.md`. No script can hear the player.');
if (touched(/^img\//)) notes.push('Photos changed. Check that each one is his own photo, has real alt text and had its location data stripped.');
const big = Number((stat.match(/(\d+) insertion/) || [0, 0])[1]) + Number((stat.match(/(\d+) deletion/) || [0, 0])[1]);
if (big > 600 && !touched(/^docs\//)) notes.push('This is a large change (' + big + ' lines). Smaller pull requests are easier to undo.');

const body = [
  '<!-- realitybends-auto-review -->',
  '### Automatic review',
  '',
  blockers.length ? '**Has to be fixed before merging:**\n\n' + blockers.map((b) => '- ' + b).join('\n') : 'No house rule is broken by this change.',
  '',
  notes.length ? '**For a person to look at:**\n\n' + notes.map((n) => '- ' + n).join('\n') : 'Nothing here needs a second pair of eyes beyond the checks.',
  '',
  '<sub>' + files.length + ' files, ' + (stat || 'no line changes') + '. The page checks run separately as "Page checks". This review reads the diff; it does not open the page.</sub>'
].join('\n');

// --slurp wraps every page in one array. Without it a long thread comes back as two arrays glued together, which is not JSON.
const existing = JSON.parse(sh(`gh api repos/${GITHUB_REPOSITORY}/issues/${PR_NUMBER}/comments --paginate --slurp`)).flat().find((c) => c.body.includes('realitybends-auto-review'));
const payload = JSON.stringify({ body });
if (existing) execSync(`gh api -X PATCH repos/${GITHUB_REPOSITORY}/issues/comments/${existing.id} --input -`, { input: payload });
else execSync(`gh api -X POST repos/${GITHUB_REPOSITORY}/issues/${PR_NUMBER}/comments --input -`, { input: payload });

console.log(body);
if (blockers.length) process.exit(1);
