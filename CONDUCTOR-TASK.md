# Task #13: Add a short guide for adding a new tip to the list

You are working on fahedh/daily-tip-page, task #13: Add a short guide for adding a new tip to the list
This session started on the branch task/13-add-a-short-guide-for-adding-a-new-tip-t. All your work goes on that branch.

The task:
Merge: yes

Kind: documents

Goal: add CONTRIBUTING.md at the project root with exactly three short lines explaining how to add a new coding tip.

What to change: create CONTRIBUTING.md only. Read tips.js first (tips are quoted strings in the window.TIPS array) and make the three lines match it: (1) open tips.js and add your tip as a new quoted string in the window.TIPS list, ending with a comma like the others; (2) keep it to one or two short sentences, plain words, no outside links; (3) run npm test, then check the page to see your tip can appear. Do not change any other file.

How to check: run npm test.

Done when CONTRIBUTING.md exists with those three lines and npm test passes.

_Drafted in the dashboard chat._
<!-- conductor proposal 14 -->

<project-brief>
The project's brief (read it before acting):
Read `docs/ai-brief.md` in your copy for the complete brief, including its JSON comment.
Goal: A small, readable page that gives developers one random coding tip each time they open it.
Brief excerpt:
# Project brief

## The goal

A small, readable page that gives developers one random coding tip each time they open it.

## Milestones, in order

### 1. Build the single coding-tip page — not done

**Id:** coding-tip-page

**Done when:** Opening or reloading the page displays one randomly selected tip from a collection of at least three coding tips; the same tip may appear again. The page works from plain static files, with its tips included and without accounts, personal-data collection or outside service calls. The tip remains visible without horizontal scrolling on narrow phone screens and desktop screens. The page is available at its GitHub Pages address. The page feels clear and easy to read to you.

**Checks:**
- random-tip: Opening or reloading the page displays one randomly selected tip from a collection of at least three coding tips; the same tip may appear again.
- static-page: The page works from plain static files, with its tips included and without accounts, personal-data collection or outside service calls.
- screen-fit: The tip remains visible without horizontal scrolling on narrow phone screens and desktop screens.
- page-online: The page is available at its GitHub Pages address. [When it publishes]
- coding-tip-page-try-it: The page feels clear and easy to read to you. [You check it]

**Size:** S

**Estimates:** plan as of 2026-12-05; days unknown; Claude unknown; Codex unknown

### 2. Show "Daily coding tip" as a heading on the page — not done

**Id:** page-heading

**Done when:** The page shows "Daily coding tip" as a visible heading above the random tip. The random tip and the year footer still work as before. The heading, tip and footer stay visible without horizontal scrolling on narrow phone screens and desktop screens. The new heading looks clear and easy to read to you.

**Checks:**
- page-heading-shown: The page shows "Daily coding tip" as a visible heading above the random tip.
- page-heading-tip-footer: The random tip and the year footer still work as before.
- page-heading-fit: The heading, tip and footer stay visible without horizontal scrolling on narrow phone screens and desktop screens.
- page-heading-try-it: The new heading looks clear and easy to read to you. [You check it]

**Size:** S

**Estimates:** plan as of 2026-12-06; days unknown; Claude unknown; Codex unknown

## Not now

- Extra pages, tip search, saved favourites or editing tools.
- Accounts, personal-data collection, payments, databases, email services or AI services.
- A custom domain or additional paid services.
- Automatic pictures before and after changes, following your No pictures answer.

## Costs

One small static coding-tip page, using a provided address, with no planned accounts, database, payments, email service or AI service.

- Where people open the page: GitHub Pages, subject to its paid-plan requirement. An online page at a GitHub Pages address, published through this PC's Publish card after your release go-ahead. Any new paid plan remains your decision. No purchase or change to repository visibility is assumed. GitHub Pages needs a public repository or a paid plan. This repository is private, so a suitable paid GitHub plan is required. Its availability is not yet confirmed.
  - month: unknown; 2026-12-05; sources none. The required GitHub plan's current price and whether you already have a suitable paid plan have not been verified.

- month: unknown; known subtotal $0.00 to $0.00 USD; unknown: hosting
- year: $0.00 to $0.00 USD
- once: $0.00 to $0.00 USD
- variable: $0.00 to $0.00 USD



## Owner answers incorporated

### your answer in the planning meeting

> No pictures
> Keep review simpler without page pictures; you can judge the page by opening it yourself.

### your answer in the planning meeting

> GitHub Pages

### your answer in the planning meeting

> Where people open the page: GitHub Pages, subject to its paid-plan requirement

### release-go-ahead

> Keep the saved project choices: no separate go-ahead for releases or visible look and words.

### github-pages-availability

> I'll make the repository public on GitHub myself before publishing, so GitHub Pages is free.

### your answer in the planning meeting

> Also show "Daily coding tip" as a heading on the page

### your answer in the planning meeting

> This change adds no planned service cost.

## What needs the owner's go-ahead first

- Paid services, and anything that could cost money
- Deleting data or files that cannot be restored
- New secrets or keys, and who can sign in

## Open decisions




<!-- ai-brief-json
{"answers":[{"assumed":false,"id":"answer-card-1","text":"No pictures\nKeep review simpler without page pictures; you can judge the page by opening it yourself."},{"assumed":false,"id":"answer-card-2","text":"GitHub Pages"},{"assumed":false,"id":"answer-card-3","text":"Where people open the page: GitHub Pages, subject to its paid-plan requirement"},{"assumed":false,"id":"release-go-ahead","text":"Keep the saved project choices: no separate go-ahead for releases or visible look and words."},{"assumed":false,"id":"github-pages-availability","text":"I'll make the repository public on GitHub myself before publishing, so GitHub Pages is free."},{"assumed":false,"id":"answer-e2fb1bc9-card-1","text":"Also show \"Daily coding tip\" as a heading on the page"},{"assumed":false,"id":"answer-e2fb1bc9-card-2","text":"This change adds no planned service cost."}],"answersWritten":["answer-card-1","answer-card-2","answer-card-3","release-go-ahead","github-pages-availability","answer-e2fb1bc9-card-1","answer-e2fb1bc9-card-2"],"costs":{"area":"costs","currency":"USD","date":"2026-12-05","items":[{"id":"hosting","options":[{"catch":"Any new paid plan remains your decision. No purchase or change to repository visibility is assumed.","compatibility":"GitHub Pages needs a public repository or a paid plan. This repository is private, so a suitable paid GitHub plan is required. Its availability is not yet confirmed.","
(The rest is in the document.)
A meeting-written plan must read exactly as this PC writes its ai-brief-json; nothing on this PC rewrites a task's copy. Keep evidence in .ai-dev-assistant/milestones/<id>.json and CONDUCTOR-REPORT.md, never in it.
The owner's decisions and answers below take precedence over the committed brief until the next brief task writes them.
How the work flows, the owner's latest choice for this project, taking precedence over the brief and any earlier answer: Current milestone first. Its tasks go first; free places take the next milestones' independent tasks.

Milestone completion on this PC (takes precedence over every plan document's done flags and prose):
- coding-tip-page: accepted by this PC; not marked done in the brief (1. Build the single coding-tip page)
- page-heading: accepted by this PC; not marked done in the brief (2. Show "Daily coding tip" as a heading on the page)
Only scope accepted by this PC is complete. A done mark in the brief is not acceptance. Do not redo accepted scope. Changed or reopened scope still needs acceptance. This reading does not edit the owner's plan file.
For the milestones this PC proves (Build the single coding-tip page; Show "Daily coding tip" as a heading on the page), keep unaccepted scope done: false in readable text and JSON, even if older instructions say to mark done. Write proof ready and evidence only in .ai-dev-assistant/milestones/<id>.json and CONDUCTOR-REPORT.md. Only the PC completion event accepts their scope. Later ordinary consolidation may mirror accepted done with its saved event id; never create a mandatory mirror task.
Owner decisions not written into it yet: (none)
The owner's answers to tasks' questions, not written into it yet (each whole; they bind as the owner wrote them): (none)
What needs the owner's go-ahead first is the list below: the owner's own, kept in the Plan view, which holds over the
brief's list (the brief's until the owner sets one) and changes only when the owner changes it there.
The owner's current go-ahead list: Paid services, and anything that could cost money (means: new paid accounts, plans, usage-billed services) | Deleting data or files that cannot be restored (means: removing saved data, records or files for good) | New secrets or keys, and who can sign in (means: keys, passwords, accounts, access rights)
Judge a kind followed by "(means: …)" by that meaning, and any other kind by its own words.
</project-brief>

How this job works:
- First delete this file (CONDUCTOR-TASK.md) in your first commit: it only carries the task, it is not part of the project.
- Read and follow README.md before you start; it binds you.
- Before you change anything, check that the task still applies (read main and the files it touches):
  - already done on main, or no longer needed: change nothing, put the exact line "Outcome: complete, nothing to change"
    in your report, and explain why below it
    (push only your last commit, marked as below);
  - against the project's plan, its rules or its brief, or a breaking change to a founding decision covered by the current go-ahead list:
    push your last commit marked "[conductor: question]" with the question (the options and your recommendation) and stop;
  - unclear technically (two ways to build it, a "Done when" to make precise): decide, take the option you
    recommend, and write the choice and why in your report. Never stop for a technical question.
- Only that exact Outcome line says the work is complete with nothing to change. An incomplete, blocked or failed
  report must say that plainly and must not use that line.
- Write first in your report how you will do it (a few lines: the approach, the files, how you will check
  it), then what you did. The report goes on the task's issue.
- Commit your work as you go and push it to task/13-add-a-short-guide-for-adding-a-new-tip-t only: `git push origin HEAD:task/13-add-a-short-guide-for-adding-a-new-tip-t`. Never push to
  main or to any other branch, never create another branch, never open a pull request.
- Push your work at least every 15 minutes, even unfinished: each push is how the assistant sees that you work.
- Never use the browser, Playwright or any tool that asks for an approval: nobody is there to give it, and the session
  would wait forever. The browser checks are left to the lead: list them in your report.
- Never use the project's own MCP servers (from .mcp.json or another tool file): the owner approved them only for
  their PC, and this session has none of their keys.
- Check your work as README.md says (typecheck and the tests your change touches).
- Only checks/install/local start in .ai-dev-assistant.json (or "aiDevAssistant" in package.json) run on this PC, e.g.
{"checks": [["npm", "run", "check"]], "install": ["npm", "ci"], "startCommand": ["node", "scripts/serve.mjs"], "devServerUrl": "http://localhost:8000/"}:
Commands: [program, ...arguments]; at most 4 checks. check.notStartedExitCodes reserves "did not start" check/install exits, e.g. {"check":{"notStartedExitCodes":[3]}}.
Declare added/changed checks/install/local start there or they never run; include first packages' install.
App creation or start/port changes: write actual devServer: { command, url } (start command, local address) in .ai-dev-assistant.json in the reviewed change.
Never guess the address: read the project's server settings. devServerUrl: http(s) loopback (localhost, 127.0.0.1 or [::1], any port and path).
Owner approval before newly merged commands run; new start command and address approved together. PC asks, not you.
- Record evidence against each milestone's Done when. Unaccepted milestones with Done when checks stay false
  in readable text and ai-brief-json. Without checks, only its own "Mark the milestone done" task may mark it done.
  Write proof ready and exact citations in .ai-dev-assistant/milestones/<id>.json and CONDUCTOR-REPORT.md,
  never in the plan's readable text. A meeting-written plan must read exactly as this PC writes its ai-brief-json: write exactly the readable lines a failed plan check names.
  Never write an owner's acceptance or invented command, demo or picture result.
  Only the PC completion event releases completion. Ordinary consolidation may mirror an accepted event with its saved id; never request a separate mirror task.
  Map each automated check to a named test that the project's own check runs. Add a new test to that check (for example npm test) so the PC runs it after the session; a standalone browser script is not enough. Never record run results by hand: no status passed, PASS lines or tested commit in the evidence file. That file maps check ids to test names and files, not run results. The PC reads named tests from its own check output and records their outcomes. 

- When you finish, push one last commit (it may be empty: `git commit --allow-empty`) whose message starts with
  "[conductor: done]" followed by your report: what you changed, how you checked it (commands and results), what is
  left. That commit tells the assistant the work is finished; nothing else does.
- When you are unsure how to do something, take the option you recommend and write the choice and why in your
  report. Push that last commit with "[conductor: question]" followed by the question (the options and your
  recommendation) instead of "[conductor: done]", and stop, only for an owner decision:
  Only the owner's current go-ahead list sets permissions: listed kinds wait for the owner even on Autopilot; removed kinds never ask; add none.
  Topics wait only if listed: money, access, security/secrets, deleting data, direction, founding decisions.
  Keys, commands, checks, open decisions and Publish retain their wait rules.
  Everything else (build/test/name/organise code, interpret a task technically): decide, take your recommended option, write the choice and why; never ask.
  Direction: what the product is, who it is for, what it includes; never one task's details.
  First question line: "Topic: <topic>". Topics: money, access, security, deleting data, direction, founding decision, your go-ahead list.
  2 to 4 option lines: A) ..., B) ...; mark one (recommended). Each: a complete answer to press as is.
  For the owner's own words (address, name or value), ask without options.

Cloud launch marker: ada-launch-a2786956-37af-4d7f-b6bd-443d34b40470
Put this line, exactly as written, in the message of your first commit on this branch: it tells the PC that sent you that this session is this task's.

