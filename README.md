# The Odds of You

Fourteen small questions about your body and mind (eye colour, blood group, whether bright sun makes you
sneeze) and one number: how many people you would have to meet to find another you.

![A blue iris with an orange rim; the result says one in 1,840,000,000](docs/result.webp)

Every answer changes an iris drawn by a shader. At the end there is a picture for a story and a link for a
friend: they answer the same questions, then see who is the rarer one and what the two of you share.

TypeScript and WebGL, no framework. There is no server: answers stay in the browser, and a link to a friend
carries them after `#`, the part of an address that browsers do not send anywhere. Works on phones, with a
keyboard and with reduced motion.

English, Spanish, Portuguese, French, German, Italian, Russian, Turkish, Chinese, Japanese, Korean, Hindi,
Indonesian and Arabic.

## Where the number comes from

`src/data.ts` holds the share of people behind every answer, its source and a grade (solid or rough). Shares
are multiplied. Hair is counted given the eye colour, the rest is treated as independent.

Any long list of facts makes everybody look rare, so the rank ("rarer than 45% of people") does not come from
the big number. The same questions are asked of 60,000 simulated people and your answers are placed among
theirs. Numbers are rounded to three figures because the sources cannot carry more.

It is a game, not a medical test.

## Files

| File           | Contents                                          |
| -------------- | ------------------------------------------------- |
| `src/iris.ts`  | the shader and how answers turn into its settings |
| `src/odds.ts`  | odds, rank, link code                             |
| `src/data.ts`  | questions, shares, sources                        |
| `src/plate.ts` | the hidden-number plate, drawn anew each time     |
| `src/card.ts`  | the 1080 × 1920 picture                           |
| `src/texts/`   | one file per language                             |

## Commands

```
npm install
npm run dev
npm test         # the odds, the link code, all languages
npm run build    # static files in dist/
```

All rights reserved. See [LICENSE](LICENSE).
