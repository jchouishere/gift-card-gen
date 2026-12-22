import { expect, test } from 'vitest';
import { certify, generate, parseRuleset, validate, verificationCode } from '../src/gift-card';

test('generated codes certify', () => {
  for (let i = 0; i < 1000; i++) {
    const code = generate();
    expect(code).toMatch(/^\w{5}(-\w{5}){3}$/);
    expect(certify(code, verificationCode(code))).toBe(true);
  }
});

test('matches a known verification code', () => {
  expect(verificationCode('DBBGD-G31F3-JVVFD-UD8HB')).toBe('3518');
});

test('rejects bad input', () => {
  expect(validate('')).toBe(false);
  expect(validate('11111-11111-11111-11111')).toBe(false);
  expect(() => parseRuleset('{"segments":[]}')).toThrow();
});

test('supports custom rulesets', () => {
  const rules = parseRuleset('{"segments":[{"length":3,"pool":"A"}]}');
  expect(generate(rules)).toBe('AAA');
});
