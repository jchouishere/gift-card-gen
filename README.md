# gift-card-gen

Generates gift-card-style random strings from a ruleset (a character pool per segment), with validation and a 4-digit verification code. Written in TypeScript with no runtime dependencies.

## Quick start

Needs Node 22.12+.

```bash
npm install
npm run dev     # local demo
npm test
npm run build   # static site in dist/
```

```ts
import { generate, verificationCode, certify } from './src/gift-card';

const code = generate();
certify(code, verificationCode(code)); // true
```

## Default ruleset

Format: `XXXXX-XXXXX-XXXXX-XXXXX`. Repeated characters in a pool are more likely to be picked.

| Characters | Pool |
|---|---|
| 1–5 | `ABBCDEFGGG` |
| 6–10 | `ABCDEFGXXYYZZZ13579` |
| 11–15 | `ABDFHJLNPRTVXZ2468` |
| 16–20 | `BDFHJLMOPRSUVXY2222244444666668888899999` |

The default lives in `src/ruleset.json`. You can also edit it in the demo, or pass your own to `generate`, `validate` or `certify`.

## Verification code

- A = count of digits (5 if none)
- B = count of odd digits (2 if none)
- C = count of `A B C D X Y Z` (7 if none)
- Take `|ceil(A × C × (B − C) × (B + C) × π)|`, left-pad with `5` to 4 digits, keep the first 4.

## Security

This is a demo, not a payment system. The rules and verification formula are public, so anyone can make codes that pass. A real system needs random codes issued and checked by a server, stored in a database, with single-use redemption and rate limiting.

## Roadmap

- Performance optimization

## Reflection: what use is this in 2026?

As a gift card system, none: the rules are public, so anyone can make codes that pass. As a library, very little.

It still works as a small teaching example of why client-side validation isn't security, and as a source of mock data for checkout screens. Mostly it's a time capsule and practice ground: it went from jQuery 1.2.6 to TypeScript and CI, with a long-standing `validate()` bug found along the way.

Making it useful would take a redemption service with server-issued codes, single use and rate limiting.

## Disclaimer

Do not use this project to generate or guess codes for any real gift card (Amazon, iTunes, etc.). The author assumes no liability for illegal use.
