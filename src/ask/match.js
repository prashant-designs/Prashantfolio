import { PROOF } from './knowledge.js';

/* Which proof does a question point at, without asking the AI? The home tile
   uses it to lift a card while you type; the ask page uses it to answer when
   the AI is off. A phrase (words joined by +) counts for more than a word. */

const words = (s) => s.toLowerCase().replace(/[’']s\b/g, '').match(/[a-z0-9é]+(?:-[a-z0-9]+)*/g) || [];
const KEYS = PROOF.map((p) => p.keys.split(' ').map((k) => k.split('+')));
const hit = (key, asked) => (key.endsWith('*') ? asked.some((w) => w.startsWith(key.slice(0, -1))) : asked.includes(key));

export function match(question) {
  const asked = words(question);
  return PROOF
    .map((p, i) => ({ p, n: KEYS[i].reduce((n, k) => n + (k.every((w) => hit(w, asked)) ? k.length * 2 - 1 : 0), 0) }))
    .filter((r) => r.n > 0)
    .sort((a, b) => b.n - a.n)
    .map((r) => r.p);
}

export const NOT_HERE = 'That isn’t something this portfolio covers, so I won’t guess. Prashant can answer it directly. [[contact]]';

/* the site's own questions name their answer, so they never miss */
const KNOWN = {
  'How was the ordering flow designed?': 'ordering',
  'What changed after launch?': 'impact',
  'How did research shape the docs?': 'docs',
  'Is there a design system behind it?': 'system',
  'Is there a design system?': 'system',
  'How do customers read their bill?': 'invoice',
  'Does Prashant write code?': 'frontend',
  'Who built the frontend?': 'frontend',
  'Which project shows product thinking?': 'api',
  'Which project was the most complex?': 'portal',
  'Has Prashant shipped an API product?': 'api',
  'How was it priced?': 'market',
  'Who else worked on it?': 'release',
  'How does Prashant use AI?': 'ai-docs',
  'What is Polarin AI Assistance?': 'ai-assist',
  'How can I contact Prashant?': 'contact',
  'What’s the career path so far?': 'path',
  'What are Prashant’s strongest skills?': 'skills',
};

export function prepared(question) {
  const known = KNOWN[question];
  const p = known ? PROOF.find((x) => x.id === known) : match(question)[0];
  return p ? p.say : NOT_HERE;
}

/* "text [[id]] more" to parts. A marker still arriving is held back. */
export function parts(text) {
  return text.replace(/\s*\[(?:\[[a-z-]*\]?)?$/, '').split(/\s*\[\[([a-z-]+)\]\]/).map((s, i) => (i % 2 ? { id: s } : { s })).filter((x) => x.id || x.s);
}
