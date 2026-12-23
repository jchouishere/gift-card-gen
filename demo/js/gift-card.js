(function (root) {
  'use strict';

  const RULESET = {
    segments: [
      { length: 5, pool: 'ABBCDEFGGG' },
      { length: 5, pool: 'ABCDEFGXXYYZZZ13579' },
      { length: 5, pool: 'ABDFHJLNPRTVXZ2468' },
      { length: 5, pool: 'BDFHJLMOPRSUVXY2222244444666668888899999' },
    ],
  };

  // Uniform integer in [0, max) from 32-bit random values (rejection sampling).
  function uniform(next, max) {
    const limit = 2 ** 32 - (2 ** 32 % max);
    let n;
    do { n = next(); } while (n >= limit);
    return n % max;
  }

  const one = new Uint32Array(1);
  const single = () => root.crypto.getRandomValues(one)[0];

  const buf = new Uint32Array(1024);
  let at = buf.length;
  function batched() {
    if (at === buf.length) { root.crypto.getRandomValues(buf); at = 0; }
    return buf[at++];
  }

  const picker = (next) => (pool, length) =>
    Array.from({ length }, () => pool[uniform(next, pool.length)]).join('');

  // One v4 GUID per 12 characters, skipping the version and variant digits.
  function fromGuid(pool, length) {
    const size = BigInt(pool.length);
    let out = '';
    let n;
    for (let i = 0; i < length; i++, n /= size) {
      if (i % 12 === 0) {
        const hex = root.crypto.randomUUID().replace(/-/g, '');
        n = BigInt('0x' + hex.slice(0, 12) + hex.slice(13, 16) + hex.slice(17));
      }
      out += pool[Number(n % size)];
    }
    return out;
  }

  const MODES = { batched: picker(batched), single: picker(single), guid: fromGuid };

  function generate(ruleset = RULESET, mode = 'batched') {
    const pick = MODES[mode];
    if (!pick) throw new Error('Unknown mode: ' + mode);
    return ruleset.segments.map(({ length, pool }) => pick(pool, length)).join('-');
  }

  function validate(code, ruleset = RULESET) {
    const chars = String(code).trim().replace(/-/g, '');
    const pools = ruleset.segments.flatMap(({ length, pool }) => Array(length).fill(pool));
    return chars.length === pools.length && pools.every((pool, i) => pool.includes(chars[i]));
  }

  // Luhn mod 36 check character over the code without dashes.
  const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function verificationCode(code) {
    const chars = String(code).replace(/-/g, '').trim();
    let factor = 2;
    let sum = 0;
    for (let i = chars.length - 1; i >= 0; i--) {
      const n = factor * ALPHABET.indexOf(chars[i]);
      sum += Math.floor(n / 36) + (n % 36);
      factor = 3 - factor;
    }
    return ALPHABET[(36 - (sum % 36)) % 36];
  }

  function certify(code, verif, ruleset = RULESET) {
    return validate(code, ruleset) && verificationCode(code) === String(verif).trim();
  }

  const api = { RULESET, generate, validate, verificationCode, certify };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GiftCard = api;
})(globalThis);
