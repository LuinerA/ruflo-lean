# ruflo-lean

A trimmed build of [Ruflo](https://github.com/ruvnet/ruflo) (MIT, by ruvnet) for Claude Code.

| | Ruflo full install | ruflo-lean |
|---|---|---|
| MCP tools loaded into every session | 400 (about 316 KB of schemas) | 19 (about 19 KB) |
| Files added to your project | 350+ agents, commands, skills, helpers | none |
| Hooks on every prompt and edit | 9 | none |
| Pre-approved shell commands | `npx:*`, `node:*`, `git push` | none |
| Version | `@latest` (changes under you) | pinned `3.88.0` |

What it keeps: shared memory across sessions, a task board, swarm tracking, three agents (`coder`, `reviewer`, `researcher`) and one `swarm` skill.

## Install

```text
/plugin marketplace add LuinerA/ruflo-lean
/plugin install ruflo-lean@ruflo-lean
```

## Notes

- Memory lives in `.swarm/` and `.claude-flow/` inside each project. Add both to `.gitignore`.
- Meaning-based memory search downloads a 23 MB model from `huggingface.co` on first use. If that host is blocked, search silently falls back to keyword matching.
- To move to a newer Ruflo, change the version in `plugins/ruflo-lean/.mcp.json`.

## Notes reader

`tools/vault-sync.mjs` reads a Markdown notes folder (a `_pipeline.md` file plus the notes it links to) and prints the ideas, dated tasks and open decisions it finds, as JSON. It only extracts what the notes say.

```bash
node tools/vault-sync.mjs /path/to/notes-folder
```
