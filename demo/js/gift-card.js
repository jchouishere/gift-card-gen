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

  // Uniform integer in [0, max) from a cryptographic source (rejection sampling).
  function randomIndex(max) {
    const limit = 2 ** 32 - (2 ** 32 % max);
    const buf = new Uint32Array(1);
    do { root.crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % max;
  }

  function generate(ruleset = RULESET) {
    return ruleset.segments
      .map(({ length, pool }) =>
        Array.from({ length }, () => pool[randomIndex(pool.length)]).join(''))
      .join('-');
  }

  function validate(code, ruleset = RULESET) {
    const chars = String(code).trim().replace(/-/g, '');
    const pools = ruleset.segments.flatMap(({ length, pool }) => Array(length).fill(pool));
    return chars.length === pools.length && pools.every((pool, i) => pool.includes(chars[i]));
  }

  function verificationCode(code) {
    const count = (re, fallback) => (code.match(re) || []).length || fallback;
    const a = count(/[0-9]/g, 5);
    const b = count(/[13579]/g, 2);
    const c = count(/[ABCDXYZ]/g, 7);
    const seed = Math.abs(Math.ceil(a * c * (b - c) * (b + c) * Math.PI));
    return String(seed).padStart(4, '5').slice(0, 4);
  }

  function certify(code, verif, ruleset = RULESET) {
    return validate(code, ruleset) && verificationCode(code) === String(verif).trim();
  }

  const api = { RULESET, generate, validate, verificationCode, certify };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GiftCard = api;
})(globalThis);
