import { useCallback, useRef, useState } from 'react';
import { prepared } from './match';

/* The conversation. It lives in sessionStorage, so opening a case study from
   an answer and coming back finds it where it was. */

const STORE = 'ask';
const load = () => { try { return JSON.parse(sessionStorage.getItem(STORE)) || []; } catch { return []; } };
const save = (turns) => { try { sessionStorage.setItem(STORE, JSON.stringify(turns)); } catch { /* private mode: it just won't persist */ } };
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

/* reads the answer as it's written; throws if there isn't one */
async function askAI(question, history, onText) {
  const res = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history }),
  });
  if (res.headers.get('X-Answer') !== 'ai') throw new Error('no AI answer');
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text;
    text += value;
    onText(text);
  }
}

export default function useAsk() {
  const [turns, setTurns] = useState(load);
  const [busy, setBusy] = useState(false);
  const live = useRef({ turns, busy: false, run: 0 });

  const put = (next) => { live.current.turns = next; setTurns(next); };

  const ask = useCallback(async (raw) => {
    const q = raw.trim().slice(0, 300);
    const l = live.current;
    if (!q || l.busy) return;
    l.busy = true; setBusy(true);
    l.run += 1;
    const run = l.run;
    const before = l.turns;
    const show = (a, by) => { if (l.run === run) put([...before, { q, a, by }]); };
    show('', null);
    let a; let by = 'ai';
    try {
      a = await askAI(q, before.filter((t) => t.a).slice(-4).map((t) => ({ q: t.q, a: t.a })), (t) => show(t, 'ai'));
    } catch {
      // the AI is off, over its limit or broke off: use the prepared answer
      a = prepared(q); by = 'prepared';
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const words = a.split(' ');
        for (let i = 1; i < words.length && l.run === run; i += 1) { show(words.slice(0, i).join(' '), by); await wait(24); }
      }
    }
    if (l.run !== run) return;
    show(a, by);
    save(l.turns);
    l.busy = false; setBusy(false);
  }, []);

  const clear = useCallback(() => {
    live.current.run += 1; live.current.busy = false;
    setBusy(false); put([]); save([]);
  }, []);

  return { turns, busy, ask, clear };
}
