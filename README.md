# The Odds of You

Fourteen small questions about your body and mind (eye colour, blood group, whether bright sun makes you sneeze) and one number: how many people you would have to meet to find another you.

Every answer changes a living iris drawn by a shader. The result is a card for a story and a link that challenges a friend: they take the test, then see who is the rarer one and what the two of you share.

- **TypeScript + WebGL**, no framework, no runtime dependencies. About 25 kB of script after compression.
- **No server, no tracking, no accounts.** Answers stay in the browser; a challenge link carries them in the part after `#`, which browsers do not send to any server.
- English, Russian, German, Spanish. Works on phones, with a keyboard and with reduced motion.

## Honest arithmetic

`src/data.ts` holds the share of people behind every answer together with its source and a grade (solid or rough). Shares are multiplied; hair is conditional on eye colour, the rest is treated as independent.

Any long list of facts makes everybody look rare, so the rank ("rarer than 45% of people") does not come from the big number. The same questions are asked of 60,000 simulated people and your answers are placed among theirs. Numbers are rounded to three figures because the sources cannot carry more.

It is a game, not a medical test.

## Commands

```
npm install
npm run dev      # local server
npm test         # the odds, the link code, the four languages
npm run build    # static files in dist/, host them anywhere
```

| file | what is in it |
| --- | --- |
| `src/iris.ts` | the shader and how answers turn into its settings |
| `src/odds.ts` | odds, rank, link code |
| `src/data.ts` | questions, shares, sources |
| `src/plate.ts` | the hidden-number plate, drawn anew each time |
| `src/card.ts` | the 1080 × 1920 picture |
| `src/i18n.ts` | all texts |

© All rights reserved.
