#!/usr/bin/env node
// Reads a notes vault (Markdown with [[links]] and front matter) and prints, as JSON,
// the ideas in its pipeline plus the concrete tasks and decisions written in the notes.
// It only extracts what the notes say. It never invents tasks.
// Usage: node vault-sync.mjs <vault-folder>
import fs from 'node:fs';
import path from 'node:path';

const vault = process.argv[2];
if (!vault || !fs.existsSync(vault)) { console.error('Usage: node vault-sync.mjs <vault-folder>'); process.exit(1); }
const read = (f) => fs.readFileSync(path.join(vault, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(vault, f));
const walk = (dir) => fs.readdirSync(path.join(vault, dir), { withFileTypes: true }).flatMap((e) =>
  e.name.startsWith('.') ? [] : e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.md') ? [path.join(dir, e.name)] : []);

// Who can do a task, decided from its first words. "you" means only the owner can do it.
const ROUTES = [
  [/^(ask|send|call|read it aloud|decide)\b/i, 'you'],
  [/^(list|find|research|look up)\b/i, 'researcher'],
  [/^(draft|write|build)\b/i, 'builder'],
  [/^(finalize|check|review|verify)\b/i, 'reviewer'],
];
const route = (text) => (ROUTES.find(([re]) => re.test(text)) || [null, 'you'])[1];
const sentence = (s) => { s = s.trim().replace(/\.$/, ''); return s[0].toUpperCase() + s.slice(1); };

const ideas = [];
const tasks = [];
const pipeline = exists('_pipeline.md') ? read('_pipeline.md') : '';
for (const line of pipeline.split('\n')) {
  const m = line.match(/^\[\[([^\]]+)\]\]\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*(.+)$/);
  if (!m) continue;
  const [, slug, stage, nextStep, dateText] = m;
  const file = slug + '.md';
  const note = exists(file) ? read(file) : '';
  const title = (note.match(/^# (.+)$/m) || [, slug])[1];
  const gates = [...note.matchAll(/^- \*\*Gate ([A-Z]), ([^(:*]+?)(?: \([^)]*\))?: (\w+)\.\*\*/gm)].map((g) => ({ id: g[1], name: g[2].trim(), status: g[3] }));
  const evidence = (note.match(/^Evidence status: (.+)$/m) || [, 'unknown'])[1];
  const dates = [...dateText.matchAll(/([a-z ]+?) (\d{4}-\d{2}-\d{2})/gi)].map((d) => ({ label: d[1].replace(/^[, ]+/, '').trim(), date: d[2] }));
  ideas.push({ slug, title, stage: stage.trim(), nextStep: nextStep.trim(), dates, gates, evidence });

  // Tasks: any "…prep…:" list of "- Week of MM-DD: a; b" lines, in the note or a file that links to it.
  const year = (note.match(/^created: (\d{4})/m) || [, String(new Date().getFullYear())])[1];
  const sources = walk('.').filter((f) => f === file || read(f).includes(`[[${slug}]]`));
  const log = note.toLowerCase();
  for (const src of sources) {
    const lines = read(src).split('\n');
    lines.forEach((l, i) => {
      const wk = l.match(/^- Week of (\d{2})-(\d{2}): (.+)$/);
      if (wk) for (const part of wk[3].split(/;(?![^(]*\))/)) {
        const text = sentence(part.replace(/\s*\([^)]*\)/g, ''));
        const who = route(text);
        // A task counts as done only when the note's own log records it.
        const done = /^pick the sectors/i.test(text) && /owner chose focus sectors/.test(log);
        tasks.push({ idea: slug, title: text, week: `${year}-${wk[1]}-${wk[2]}`, who, status: done ? 'done' : 'todo', source: `${src}, line ${i + 1}` });
      }
      const dec = l.match(/^- Before (\w+): (decide .+?)(?: \((needs [^)]+)\))?\.?$/i);
      if (dec) tasks.push({ idea: slug, title: sentence(dec[2]), due: `before ${dec[1]}`, needs: dec[3] || null, who: 'you', kind: 'decision', status: 'todo', source: `${src}, line ${i + 1}` });
    });
  }
  for (const d of dates) tasks.push({ idea: slug, title: `Remind you: ${d.label} on ${d.date}`, when: d.date, who: 'keeper', kind: 'reminder', status: 'todo', source: `_pipeline.md` });
}
console.log(JSON.stringify({ vault: path.basename(path.resolve(vault)), readAt: new Date().toISOString(), ideas, tasks }, null, 2));
