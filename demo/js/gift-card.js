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
