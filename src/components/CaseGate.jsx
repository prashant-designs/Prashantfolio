import { useState } from 'react';
import { requestAccess } from '../cases';
import { checkPassword, rememberUnlock } from '../caseLock';

/* What a locked case study shows until the password is right. */
export default function CaseGate({ name, onOpen }) {
  const [value, setValue] = useState('');
  const [state, setState] = useState('idle'); // idle, checking, wrong, failed

  const submit = async (e) => {
    e.preventDefault();
    if (!value.trim() || state === 'checking') return;
    setState('checking');
    try {
      if (await checkPassword(value)) { rememberUnlock(); onOpen(); } else setState('wrong');
    } catch { setState('failed'); }
  };

  const error = { wrong: 'That password isn\u2019t right. Try again.', failed: 'This browser couldn\u2019t check the password. Try another one.' }[state];

  return (
    <section className="cs-locked">
      <svg width="40" height="44" viewBox="0 0 12 13" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><rect x="1" y="6" width="10" height="6.5" rx="1.5" /><path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" /></svg>
      <h1>{name}</h1>
      <p>This case study has a password. Enter it to read on.</p>
      <form className="cs-gate" onSubmit={submit}>
        <label htmlFor="case-password">Password</label>
        <div className="row">
          <input id="case-password" type="password" autoComplete="off" value={value} aria-invalid={Boolean(error)} aria-describedby="case-password-error"
            onChange={(e) => { setValue(e.target.value); if (error) setState('idle'); }} />
          <button type="submit" className="cs-back">{state === 'checking' ? 'Checking' : 'Open'}</button>
        </div>
        <span id="case-password-error" className="err" role="alert">{error}</span>
      </form>
      <p className="ask">Don&apos;t have it? <a href={requestAccess(name)}>Ask me for it</a></p>
    </section>
  );
}
