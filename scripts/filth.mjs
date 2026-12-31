// The filth rule. Maki's order, Thursday, December 31st, 2026: a boring commit message fails.
// A title or commit subject has to say what changed in a full sentence and curse like it means it.
// "damn", "hell" and "crap" alone are church words here and do not count.
export const STRONG = /fuck|shit|goddamn|\bass(hole|hat|es)?\b|bitch|bastard|piss|\bdick|\bcock|bollocks|bugger|twat|wank|prick|jackass|dipshit/i;
const MIN_WORDS = 12;

// Why a message is too boring to ship, or an empty string when it is filthy enough.
export function boring(message) {
  const line = String(message || '').split('\n')[0].replace(/\s*\(#\d+\)\s*$/, '').trim();
  const words = line.split(/\s+/).filter(Boolean).length;
  if (!STRONG.test(line)) return '"' + line + '" has no real curse word in it. Damn, hell and crap do not count. Say what changed, then swear at it.';
  if (words < MIN_WORDS) return '"' + line + '" is ' + words + ' words. That is a label, not a message. Say what changed in a whole sentence of at least ' + MIN_WORDS + ' words, then insult something.';
  if (/^(fix|fixes|fixed|update|updates|updated|add|adds|added|change|changes|changed|remove|removes|removed|refactor|chore|docs|feat|wip|merge)\b[:\s]/i.test(line) && !/,|:|;| and | because | so | you /i.test(line)) return '"' + line + '" reads like a changelog. Give it a second clause: a joke, an insult, an Easter egg.';
  return '';
}
