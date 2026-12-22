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

## Security

This is a demo, not a payment system. The rules and verification formula are public, so anyone can make codes that pass. A real system needs random codes issued and checked by a server, stored in a database, with single-use redemption and rate limiting.

## Roadmap

- Load rulesets from a config file
- Choose a ruleset in the demo page
- Performance optimization

## Disclaimer

Do not use this project to generate or guess codes for any real gift card (Amazon, iTunes, etc.). The author assumes no liability for illegal use.
