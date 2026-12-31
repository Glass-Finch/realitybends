---
name: issue-sweep
description: Go through every open issue and pull request in this repository, close what is finished, fold what repeats, build what can be built, and tell Kairo in plain words what is left and what he has to do. Use at the start of every session, on the six-hourly schedule, and whenever anyone asks what is open, what is left or what is waiting on them.
---

# Sweep the issues

Kairo's order, Thursday, December 31st, 2026: he will not always remember to look at the issues, so Claude looks. The list gets shorter, every change rides a pull request, and he always knows what is waiting on him.

## 1. Read

1. Fetch `main`. Read the merged pull requests since the last sweep, because other sessions work here too.
2. Read every open issue and open pull request, oldest first, body and comments. `health` issues come first.
3. Check each claim against the code and the live site. An issue is evidence of what was true when it was written.

## 2. Tidy

- **Finished:** close it with one line that says what proves it: the pull request, the file or the page.
- **Mostly finished:** move the unfinished lines into the open issue they belong to, then close it and name that issue.
- **Repeats another:** keep the one with the clearer "Done when", move anything missing into it, close the other as a duplicate.
- **Overtaken by a later ruling:** close it as not planned and name the ruling.
- **Still real:** its title says the work, it has "Done when" and "Tests", and its label says who has the next move. No label means Claude does.
- **Pull requests:** merge the green ones, fix the red ones, close the dead ones. None is left sitting.

Do not close an issue to make the list shorter. If it cannot be proven done, it is open.

## 3. Build

Take the unlabelled ones, oldest first, and work each to the end by the "Shipping" section of `CLAUDE.md`. One pull request can close several issues that are one job. Look for the issue that exists before opening a new one; a request in chat usually has one.

Before starting, check for a branch, a pull request or a fresh comment that says another session has it. Do not build it twice.

## 4. Tell Kairo

Plain words, no issue without a sentence saying what it is:

1. **Done:** what was built or closed.
2. **Needs you:** each question or errand, ready to answer, smallest first. If he already has the question and nothing changed, say how many are waiting instead of asking it again.
3. **Needs Maki:** one line each, saying exactly what she has to do.
4. **Not done yet, and why:** the real reason. "Ran out of time" is a reason. Silence is not.

On the schedule, if nothing moved and nothing new is needed, one sentence is the whole report. Write each answer he gives into its issue the same day.
