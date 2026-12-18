# AI agent workforce architecture

> Status: draft 1, 18 December 2026. Nothing here is approved until it is marked **Accepted** in [TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md).

**This document owns:** agent roles, file ownership, the task queue, and how local models and Claude share the work.

It is built around the owner's existing Python agent app, which stays. **Its code has not been inspected**, so its abilities here are as the owner described them.

## Agents are not the same as generations

An agent is a role with a memory and a job. A generation is the model writing text. One graphics card runs one copy of the model, and that copy can write one or two replies at a time. Twenty agents can exist, but eighteen will be waiting.

## Core roles

| Role | May edit | May not edit |
|---|---|---|
| Project Director | Task queue, roadmap | Code |
| Simulation Lead | Model part of `plant.js`, model specifications | Golden numbers |
| Research and QA Lead | `tests/`, validation plan, sources | Model code |
| C++ Lead | Unreal C++ (from M3) | JavaScript model |
| Unreal Engine Lead | Unreal project (from M3) | Model code |
| 3D and Blender Lead | Asset files and asset log (from M3) | Code |

Until M3 the last three have no work, so don't run them. Two temporary specialists are more useful now: a **web engineer** (`src/app`, separate pages) and a **curriculum writer** (`src/content`).

**The agent that writes something never approves it.** The agent that changes the model never changes its expected answers.

## Task queue

Each task is one small file:

```yaml
id: T-014
title: Find a source for the boron worth
owner: research-qa
files: [docs/SCIENTIFIC_MODEL_SPECIFICATIONS.md]   # only these
needs: []
engine: local            # local or claude
done_when: "A value and its source are in section M2"
state: ready             # ready, working, review, done, blocked
tries: 0
```

- One task, one branch, one working copy (`git worktree`).
- Two live tasks may never list the same file.
- After 2 failed tries a task stops and asks for help. It doesn't keep guessing.
- Save progress after every step, so a crash loses minutes at most.

## Order of work

1. Anything the owner is waiting for.
2. Reviews, because they unblock other work.
3. Ready tasks for the current milestone.
4. Background jobs, such as finding sources.

## What needs the owner

Merging to `main`, changing golden numbers, deleting a feature, adding a dependency, publishing, spending money and accepting a decision.

## Local model

Starting settings for GLM-4.7-Flash in llama.cpp on the P40. **These are estimates to be measured.** Don't run any of this until the power check in M0 is done.

| Setting | Start with | Why |
|---|---|---|
| Copies of the model | 1 | 24 GB fits one |
| Size | Q4 (about 17 to 18.5 GB) | Leaves room for working memory |
| Replies at once | 2 | Try 1 if it is slow |
| Context | 32K in total, about 16K each | Check the start-up log for the real split |
| Flash attention | Test on and off | One P40 owner reports it slows this model's reading |

One P40 owner measured [about 44 tokens a second](https://github.com/ggml-org/llama.cpp/issues/19020). The server should log speed, memory and temperature, and pause the queue if the card gets too hot.

**First test:** give it 10 small real tasks from this project and count how many pass review first time. That matters more than speed.

## Sharing work with Claude

| Local model | Claude |
|---|---|
| Finding files, summaries, first drafts | Reviewing physics and important code |
| Simple tests and formatting | Hard design choices |
| Collecting possible sources | Finding contradictions |

About 80% of tasks local and 20% Claude is a starting guess. Move a type of task to Claude if the local model keeps failing it.

When Claude's limit is reached, its tasks wait with `engine: claude` and local work carries on. No usage credits, no API account.

## Evidence package for Claude (two pages at most)

1. The question, in one sentence
2. What you want back: yes or no, a choice, or a fix
3. The relevant lines, with file names
4. The failing test output, cut to what matters
5. What has been tried
6. The rule it must meet

## Rust Token Killer

It shortens the output of commands such as `git` and test runs before an AI reads it. It isn't a model or a memory. The 60 to 90% saving is its makers' claim. **Windows support was not confirmed.** Test it on one failing test first. If it hides the line that explains the failure, don't use it.

## Obsidian

Use it for the owner's own notes, explanations and questions. Facts about the project live in `docs/`. Link to them, don't copy them.
