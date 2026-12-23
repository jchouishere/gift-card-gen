const test = require('node:test');
const assert = require('node:assert');
const gc = require('../demo/js/gift-card.js');

test('generated codes certify', () => {
  for (let i = 0; i < 1000; i++) {
    const code = gc.generate();
    assert.match(code, /^\w{5}(-\w{5}){3}$/);
    assert.ok(gc.certify(code, gc.verificationCode(code)));
  }
});

test('every mode follows the ruleset', () => {
  for (const mode of ['batched', 'single', 'guid']) {
    for (let i = 0; i < 200; i++) assert.ok(gc.validate(gc.generate(gc.RULESET, mode)), mode);
  }
  assert.throws(() => gc.generate(gc.RULESET, 'nope'));
});

test('rejects bad input', () => {
  assert.ok(!gc.validate(''));
  assert.ok(!gc.validate('11111-11111-11111-11111'));
  const code = gc.generate();
  assert.ok(!gc.certify(code, ''));
});

test('check character catches any single wrong character', () => {
  const code = gc.generate();
  const check = gc.verificationCode(code);
  for (let i = 0; i < code.length; i++) {
    if (code[i] === '-') continue;
    for (const ch of '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      if (ch === code[i]) continue;
      assert.notStrictEqual(gc.verificationCode(code.slice(0, i) + ch + code.slice(i + 1)), check);
    }
  }
});
