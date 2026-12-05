# The World in One Day — Friday 4 December 2026

An entry for make.fun's bounty **Sum up 4 December's world news in one image** (`news-image-20261204`).

[![make.fun entry](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204)
[![make.fun rank](https://make.fun/badge/news-image-20261204/idzaer1234-crypto/makefun-news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204)
[![make.fun reward](https://make.fun/badge/news-image-20261204/idzaer1234-crypto/makefun-news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204)

## What it is

`main.ts` draws one 1024×1024 front page of the world's news of **Friday 4 December 2026** and writes
it to `/output/entry.png`. Node 22, standard library only, no network, no randomness: two runs write
the same bytes.

The page carries eight reported stories across five regions, each with the figure that defined it:

| Region | Story |
| --- | --- |
| Middle East | Iran's Revolutionary Guard says mines hit three tankers in the Strait of Hormuz |
| North America | US payrolls fell 6,000 in November; unemployment 4.0% (BLS, 4 Dec) |
| Europe | Italy's 24-hour general strike halts rail, air and local transport |
| Russia–Ukraine | Moscow summons the UK and French ambassadors over a fabricated call transcript |
| Gaza | 500 international troops could deploy within 60 days, the force's commander says |
| Asia (Papua) | 62 killed in Papua riots; more than 11,000 evacuated |
| Asia (Myanmar) | Thousands rally in Yangon and Bago against the ICJ's Rohingya genocide ruling |
| South America | Venezuela puts its earthquake recovery bill at $22bn |

Plus a footer line for the rest of the day: Nepal declares 5,366 flood dead, India's 50bp rate hike, the
record-strength El Niño.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Outside the grader, `MAKEFUN_OUTPUT_DIR` stands in for `/output`.

## Licence

MIT — see [LICENSE](./LICENSE).
