# gift-card-gen

Generates gift-card-style random strings from a ruleset (a character pool per segment), with validation and a check character. Plain JavaScript, no dependencies.

## Quick start

Open `demo/index.html` in a browser. Run tests with `npm test` (Node 20+).

```js
const gc = require('./demo/js/gift-card.js');
const code = gc.generate();
const verif = gc.verificationCode(code);
gc.certify(code, verif); // true
```

## Default ruleset

Format: `XXXXX-XXXXX-XXXXX-XXXXX`. Repeated characters in a pool are more likely to be picked.

| Characters | Pool |
|---|---|
| 1–5 | `ABBCDEFGGG` |
| 6–10 | `ABCDEFGXXYYZZZ13579` |
| 11–15 | `ABDFHJLNPRTVXZ2468` |
| 16–20 | `BDFHJLMOPRSUVXY2222244444666668888899999` |

To use your own, pass `{ segments: [{ length, pool }, ...] }` to `generate`, `validate` or `certify`.

## Check character

Each code has one check character, calculated with Luhn mod 36 over `0-9A-Z`. It catches every single wrong character and most swaps of neighboring characters. It is for typos only and provides no security.

## Random modes

`generate(ruleset, mode)` accepts:

- `batched` (default): `getRandomValues()` in blocks of 1,024. Fastest.
- `single`: one `getRandomValues()` call per character.
- `guid`: digits drawn from `crypto.randomUUID()`.

## Speed race

The demo’s **Million-code race** generates 1,000,000 codes per random mode in your browser. Modes take turns in equal time slices, and only generation time is counted.

## Security

This is a demo, not a payment system. The rules and verification formula are public, so anyone can make codes that pass. A real system needs random codes issued and checked by a server, stored in a database, with single-use redemption and rate limiting.

## Roadmap

- Load rulesets from a config file
- Choose a ruleset in the demo page
- Performance optimization

## Using GUIDs for randomness

A v4 GUID from `crypto.randomUUID()` is a legitimate random source, with 122 random bits. It is no more random than `crypto.getRandomValues()`, which this project uses by default.

- Don't use v1 or v7 GUIDs (they contain timestamps), sequential database GUIDs, or GUIDs supplied by a user.
- How guessable a finished code is depends on the pools and code length (about 76 bits for the original ruleset), not on the GUID.

## Reflection: what use is this in 2026?

As a gift card system, none: the rules are public, so anyone can make codes that pass. As a library, very little.

It still works as a small teaching example of why client-side validation isn't security, and as a source of mock data for checkout screens. Mostly it's a time capsule and practice ground: it started with jQuery 1.2.6, had a long-standing `validate()` bug found along the way, and has tried TypeScript, CI and back again.

Making it useful would take a redemption service with server-issued codes, single use and rate limiting.

## Disclaimer

Do not use this project to generate or guess codes for any real gift card (Amazon, iTunes, etc.). The author assumes no liability for illegal use.
