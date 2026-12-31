// The filth rule. Maki's order, Thursday, December 31st, 2026: a boring commit message fails.
// A title or commit subject has to say what changed in a full sentence and curse like it means it.
// "damn", "hell" and "crap" alone are church words here and do not count.
export const STRONG = /fuck|shit|goddamn|\bass(hole|hat|es)?\b|bitch|bastard|piss|\bdick|\bcock|bollocks|bugger|twat|wank|prick|jackass|dipshit/i;
// What counts as entertaining without a curse word: an emoji, or slang loud enough to hear from the parking lot.
export const SILLY = /\p{Extended_Pictographic}|\b(skibidi|rizz|gyatt|sigma|no cap|bussin|yeet|sus|delulu|bruh|ohio|goblin|gremlin|walnut|clown|raccoon|wizard|yoink|bonk|feral|unhinged|cursed)\b/iu;
const MIN_WORDS = 12;

// Why a message is too boring to ship, or an empty string when it is filthy enough.
export function boring(message) {
  const line = String(message || '').split('\n')[0].replace(/\s*\(#\d+\)\s*$/, '').trim();
  const words = line.split(/\s+/).filter(Boolean).length;
  // Loosened by Maki, Thursday, December 31st, 2026, 4:10 AM Pacific: free association, slang, emoji and nonsense all count, as long as it entertains and says what happened.
  if (!STRONG.test(line) && !SILLY.test(line)) return '"' + line + '" has no curse word, no emoji and no nonsense in it. Say what changed, then make it weird.';
  if (words < MIN_WORDS) return '"' + line + '" is ' + words + ' words. That is a label, not a message. Say what changed in a whole sentence of at least ' + MIN_WORDS + ' words, then insult something.';
  if (/^(fix|fixes|fixed|update|updates|updated|add|adds|added|change|changes|changed|remove|removes|removed|refactor|chore|docs|feat|wip|merge)\b[:\s]/i.test(line) && !/,|:|;| and | because | so | you /i.test(line)) return '"' + line + '" reads like a changelog. Give it a second clause: a joke, an insult, an Easter egg.';
  return '';
}

// The same joke twice is a boring joke. Maki, Thursday, December 31st, 2026: clever, funny and genuine beats a random curse word, and no leaning on the same ones.
// recent: the subjects of the last commits on main, newest first. Returns why the message is stale, or an empty string.
const curses = (line) => [...new Set((String(line).toLowerCase().match(new RegExp(STRONG.source, 'gi')) || []).map((w) => w.replace(/(ing|er|ers|ed|s)$/, '')))];
const opening = (line) => String(line).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim().split(/\s+/).slice(0, 4).join(' ');
export function stale(message, recent = []) {
  const line = String(message || '').split('\n')[0].replace(/\s*\(#\d+\)\s*$/, '').trim();
  const mine = curses(line), lately = new Set(recent.slice(0, 5).flatMap(curses));
  if (mine.length && mine.every((w) => lately.has(w))) return '"' + line + '" swears with ' + mine.join(' and ') + ', and the last five commits already did. Find a new way to be rude, and be clever about it.';
  if (recent.slice(0, 30).some((r) => r !== line && opening(r) === opening(line))) return '"' + line + '" starts the same way as a recent commit. No formulas.';
  return '';
}
