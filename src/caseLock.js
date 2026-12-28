/* The password on a locked case study.

   Only a salted hash is kept here, never the password. It is still a light
   lock: the check runs in the browser and this repository is public, so it
   keeps casual visitors out, not someone determined to get in. Don't put
   anything truly confidential behind it. */
const SALT = '7b5bda0f6dbe624f55d829267339c57e';
const HASH = '8fece8b9bc48695794c3cb3dbf94b2335ef9f23222464d61927aaa5897b2a728';
const ROUNDS = 600000;
const KEY = 'case-unlocked';

const bytes = (hex) => new Uint8Array(hex.match(/../g).map((b) => parseInt(b, 16)));

export async function checkPassword(text) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(text.trim()), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(SALT), iterations: ROUNDS }, key, 256);
  const hex = Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, '0')).join('');
  return hex === HASH;
}

// remembered until the tab closes; storage can be blocked, so never rely on it
export function isUnlocked() {
  try { return sessionStorage.getItem(KEY) === HASH; } catch { return false; }
}
export function rememberUnlock() {
  try { sessionStorage.setItem(KEY, HASH); } catch { /* asked again next time */ }
}
