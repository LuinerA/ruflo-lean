---
name: swarm
description: Run a piece of work as a small coordinated team (researcher, coder, reviewer) with shared memory and a task board. Use when a task splits into independent parts, or when the user asks for a swarm or a team of agents.
---
# Swarm

Use this for work that splits into parts. For a single small change, work directly.

## Steps

1. **Recall.** `memory_search` for the task's area. Use what is stored.
2. **Plan.** Split the work into at most five tasks that do not edit the same files. Create each with `task_create`.
3. **Register.** `swarm_init` once, then `agent_spawn` one record per worker and `task_assign` its task. These calls only record who is doing what, so a dashboard can show it. They do not start any work.
4. **Run.** Start the real workers with the native Agent tool, in one message so they run in parallel. Use the `researcher`, `coder` and `reviewer` agents from this plugin. Put the task id and the full brief in each prompt.
5. **Review.** Every code change gets a `reviewer` pass before it counts as done.
6. **Close.** `task_complete` each task, save what was learned with `memory_store`, then `swarm_shutdown`.

## Rules

- One writer per file. Two agents never edit the same file.
- A worker reports its test command and the real result. No result, not done.
- Memory entries hold one durable fact each: a decision, a convention, a trap. Never secrets or status updates.
