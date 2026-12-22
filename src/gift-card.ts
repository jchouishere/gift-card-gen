import defaults from './ruleset.json';

export interface Segment { length: number; pool: string }
export interface Ruleset { segments: Segment[] }

export const defaultRuleset: Ruleset = defaults;

export function parseRuleset(json: string): Ruleset {
  const data = JSON.parse(json) as Partial<Ruleset> | null;
  const ok = Array.isArray(data?.segments) && data.segments.length > 0 && data.segments.length <= 10 &&
    data.segments.every((s) => Number.isInteger(s?.length) && s.length > 0 && s.length <= 20 &&
      typeof s.pool === 'string' && /^[A-Z0-9]+$/.test(s.pool));
  if (!ok) throw new Error('Use 1–10 segments, each with a length of 1–20 and a pool of A–Z or 0–9.');
  return data as Ruleset;
}

/** Uniform integer in [0, max), using rejection sampling. */
function randomIndex(max: number): number {
  const limit = 2 ** 32 - (2 ** 32 % max);
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0]! >= limit);
  return buf[0]! % max;
}

export function generate({ segments }: Ruleset = defaultRuleset): string {
  return segments
    .map(({ length, pool }) => Array.from({ length }, () => pool[randomIndex(pool.length)]).join(''))
    .join('-');
}

export function validate(code: string, { segments }: Ruleset = defaultRuleset): boolean {
  const chars = code.trim().replaceAll('-', '');
  const pools = segments.flatMap(({ length, pool }) => Array<string>(length).fill(pool));
  return chars.length === pools.length && pools.every((pool, i) => pool.includes(chars[i]!));
}

export function verificationCode(code: string): string {
  const count = (re: RegExp, fallback: number) => code.match(re)?.length ?? fallback;
  const a = count(/[0-9]/g, 5);
  const b = count(/[13579]/g, 2);
  const c = count(/[ABCDXYZ]/g, 7);
  const seed = Math.abs(Math.ceil(a * c * (b - c) * (b + c) * Math.PI));
  return String(seed).padStart(4, '5').slice(0, 4);
}

export const certify = (code: string, verif: string, ruleset = defaultRuleset): boolean =>
  validate(code, ruleset) && verificationCode(code) === verif.trim();
