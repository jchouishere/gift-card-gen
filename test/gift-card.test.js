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

test('rejects bad input', () => {
  assert.ok(!gc.validate(''));
  assert.ok(!gc.validate('11111-11111-11111-11111'));
  assert.ok(!gc.certify(gc.generate(), '0'));
});
