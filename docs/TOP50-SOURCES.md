# M-B / M-C tournament benchmark sources

Collected November 24, 2026 for **Doubles/VGC**. The user clarified that the two periods mean **Regulation M-B and Regulation M-C**, rather than the last two Ranked ladder seasons or Championship years. Championship season/year remains metadata; it does not decide the regulation group.

The artifact is `public/data/tournament-benchmark.json`. It contains **628 actual published six-Pokémon rosters from 15 completed official Champions events**. It records numbered placements **1–50 per event**, rather than inventing a worldwide Top 50 across unrelated tournaments. Every included event's game and regulation were checked against its own result-page metadata.

## Exact coverage

| Regulation | Group | Included events | Actual rosters | Per-event target | Status |
| --- | --- | ---: | ---: | ---: | --- |
| M-B | Domestic event tiers | 1 | 32 | 50 | 18 unpublished places remain missing; combined-age event |
| M-B | International / Worlds | 1 | 50 | 50 | Complete for the included event |
| M-C | Domestic event tiers | 12 | 496 | 600 | Four pages publish fewer than 50 rosters |
| M-C | International / Worlds | 1 | 50 | 50 | Complete for the included event |

“Domestic” is a comparison category for **Regional, Special and Premier Ball League event tiers across countries**. It does not mean the user's home country, the player's nationality, or that these events are all National Championships. The exact kind and host country are retained. “International” contains International Championships and explicitly labeled World Championships.

The usual division is **Masters**. The Indonesia Premier Ball League explicitly combined all age divisions after an event-week announcement. Its 32 rows have `division: "Combined ages"`; they are not misrepresented as Masters-only. Excluding combined-age results would leave the M-B domestic comparison with **zero verified Masters-only rows** in this cohort.

| Event | Dates in 2026 | Regulation | Host | Exact tier | Division | Complete six-species placements used |
| --- | --- | --- | --- | --- | --- | --- |
| [2026 Worlds](https://victoryroad.pro/2026-worlds/) | Aug 28–30 | M-B | USA | World Championships | Masters | 1–50 |
| [2027 Indonesia PBL](https://victoryroad.pro/2027-indonesia-pbl/) | Sep 19–20 | M-B | Indonesia | Premier Ball League | Combined ages | 1–32; 33–50 unpublished |
| [2027 Baltimore](https://victoryroad.pro/2027-baltimore/) | Sep 19–20 | M-C | USA | Regional Championships | Masters | 1–50 |
| [2027 Frankfurt](https://victoryroad.pro/2027-frankfurt/) | Sep 26–27 | M-C | Germany | Regional Championships | Masters | 1–50 |
| [2027 Brisbane](https://victoryroad.pro/2027-brisbane/) | Sep 26–27 | M-C | Australia | Regional Championships | Masters | 1–50 |
| [2027 Recife](https://victoryroad.pro/2027-recife/) | Oct 3–4 | M-C | Brazil | Regional Championships | Masters | 1–50 |
| [2027 Louisville](https://victoryroad.pro/2027-louisville/) | Oct 10–11 | M-C | USA | Regional Championships | Masters | 1–50 |
| [2027 Nice](https://victoryroad.pro/2027-nice/) | Oct 17–18 | M-C | France | Regional Championships | Masters | 1–50 |
| [2027 Puebla](https://victoryroad.pro/2027-puebla/) | Oct 24–25 | M-C | Mexico | Regional Championships | Masters | 1–50 |
| [2027 Thailand PBL](https://victoryroad.pro/2027-thailand-pbl/) | Oct 24 | M-C | Thailand | Premier Ball League | Masters | 1–16; 17–50 unpublished |
| [2027 Gdańsk](https://victoryroad.pro/2027-gdansk/) | Oct 31–Nov 1 | M-C | Poland | Regional Championships | Masters | 1–50 |
| [2027 Taiwan PBL](https://victoryroad.pro/2027-taiwan-pbl/) | Nov 7–8 | M-C | Taiwan | Premier Ball League | Masters | 1–32; 33–50 unpublished |
| [2027 Buenos Aires](https://victoryroad.pro/2027-buenos-aires/) | Nov 14–15 | M-C | Argentina | Special Championships | Masters | 1–32; 33–50 unpublished |
| [2027 LAIC](https://victoryroad.pro/2027-laic/) | Nov 20–22 | M-C | Brazil | International Championships | Masters | 1–50 |
| [2027 Malaysia PBL](https://victoryroad.pro/2027-malaysia-pbl/) | Nov 21 | M-C | Malaysia | Premier Ball League | Masters | 1–16; 17–50 unpublished |

The [2026 calendar](https://victoryroad.pro/2026-season-calendar/) and [2027 calendar](https://victoryroad.pro/2027-season-calendar/) identify the bounded event cohort. Selection uses their completed in-person official event sections through the snapshot date, then checks each linked event page. Community events, Ranked ladder seasons, Global Challenges and other online competitions are excluded from this tournament cohort. The source collector is Victory Road, an independent VGC coverage site, not TPCi's official worldwide ranking service.

## Periods, exceptions and exclusions

The [Champions regulation reference](https://victoryroad.pro/champions-regulations/) gives M-B's usual ladder period as June 17–September 9 and M-C's as September 9–December 2, 2026. M-C is **ongoing** on the collection date. Indonesia PBL, September 19–20, is an explicit **M-B exception** in both that reference and the event's own metadata. Grouping it by calendar date alone would put it in the wrong regulation.

The 2026 Japan Championships and 2026 NAIC were played under **M-A**, so they do not fill any M-B shortfall. Many earlier 2026-season events used **Scarlet/Violet**, and are excluded. The 2027 National Championship finals were still upcoming when sources were checked. National Championship coverage across two completed Champions Championship seasons therefore does not exist as of this snapshot. The supplied comparison instead follows the user's clarified M-B/M-C periods and discloses the actual event tiers.

## Reproducible source fields

Victory Road publishes ordinary HTML tables. The first table provides event, location, dates, game, Championship season, regulation and format. In the main results section, columns `#`, `Swiss`, `Flag`, `Player` and `Team` provide explicit ordinal placement, Swiss record, player-country flag, player name and six Pokémon. Each Pokémon image has a descriptive `alt` value such as `Charizard Mega Y`. The importer uses these **team rows**, never the site's species usage statistics.

The source pages sometimes have several Masters tables: top cut, Day 2 Swiss and additional Day 1 standings. The importer reads all of them before the separate Seniors/Juniors heading, keeps only integer placements 1–50, requires exactly six species and rejects duplicate placements. Thus Brisbane's places 48–50 and Puebla's 49–50 can be included even though they are outside the site's Day 2 subset. A source row labeled only a tied bracket such as “Top 64” would not receive an invented rank.

Player country is copied from the public event result flag using ISO alpha-3 codes; event country is a separate field. Roster names map to the companion's catalog, while `sourceName` preserves the original label. Source-only cosmetic labels for Maushold's Family of Four and Vivillon Fancy / Poké Ball patterns are preserved in `form` while linking to the base catalog entry.

`record` is the source's **Swiss W-L(-T)**, explicitly marked `recordScope: "Swiss rounds"`. It does not include top-cut matches. For example, Worlds champion Takuma Yamazaki's source Swiss record is 9–2, whereas an aggregator may show an overall event record. These numbers are not interchangeable.

Only six-species compositions are imported. There are no fabricated moves, held items, abilities, Stat Points, replica codes, unpublished teams or per-match bring-four selections. A submitted roster can contain more than one Mega-capable Pokémon; which one Mega Evolved in an individual battle is not known from the six-species roster.

## Other investigated sources

| Source | Verified useful coverage | Reproduction and decision |
| --- | --- | --- |
| [PokeFeed official tournaments](https://pokefeed.app/tournaments) | Public Day 2 standings, complete teams and published OTS sets. Reported Worlds 2026: 57 Day 2 teams; LAIC 2027: 93; Nice: 125; Brisbane: 47; Buenos Aires: 29. | Public HTML at `/tournaments?event=2026-worlds` and individual `/tournaments?team=...` links. This is a useful independent check, but Day 2-only selection can miss actual top-50 finishers at small events. The source states OTS has no Stat Points. Not used to fill unpublished Victory Road rows or synthesize full builds. |
| [Pokémon Zone tournaments](https://www.pokemon-zone.com/champions/tournaments/) | Original aggregation of Limitless online events and real-life VGC data credited to pokedata.ovh; tournament pages expose placements and Build links. | Its [Ranked seasons directory](https://www.pokemon-zone.com/champions/ranked-seasons/) separately exposes M-6/M-7 species usage. Those usage rows are not teams and do not establish a player Top 50 or domestic/international split. No stable public team export API was independently validated during this bounded research. |
| [Limitless API documentation](https://docs.limitlesstcg.com/developer/tournaments) | Documented JSON API for tournament metadata, standings, country, placement, record and submitted teamlist where available. | `https://play.limitlesstcg.com/api/tournaments?game=VGC`, then `/tournaments/{id}/details` and `/tournaments/{id}/standings`. The [authentication guide](https://docs.limitlesstcg.com/developer.html) says these endpoints do not require an API key; rate limits apply. These primarily provide community/online events and must not be silently relabeled official Nationals/Internationals. Not used in this official-event artifact. |
| [LabMaus](https://labmaus.net/) | Known tournament-oriented analysis source, but its current site could not be retrieved successfully in the checks performed. | No direct current API response, geographic-tier coverage or exact six-species Top 50 completeness was validated. It is not used as an unverifiable fallback. No access credentials were copied from third-party code. |
| [RK9](https://rk9.gg/) and organizer links on event pages | Original event registration/result ecosystem; the LAIC page identifies its [RK9 event](https://rk9.gg/tournament/LA002-m593TW3lr3apWb). | No consistently downloadable public roster CSV/API for all 15 selected events was validated. Registration pages or player names without six-species lists would not satisfy team coverage. The reproducible roster input remains the linked public result tables. |

## Confidence and limitations

Confidence is high that the artifact accurately reproduces the **628 published rows** in the cached pages. Exact source tables, canonical name mapping, event metadata and all placement bounds are checked. This is an observational sample of successful teams, not matchup win-rate evidence or proof that a composition causes success. Unequal event counts and partial Top 16/32 coverage must be shown rather than hidden. The snapshot is not a promise that every official event worldwide is represented, and later published teams or future M-C events require a new collection.

The application should describe evidence as “Top 50 per event,” display group/event coverage, keep M-B and M-C filters explicit, identify the combined-age exception and preserve links to the actual event source. A missing source slot must never be replaced with a usage ranking, a player-only standing, a community team, a different regulation or invented Pokémon.

## Rebuild and validation

```sh
node scripts/build-tournament-benchmark.mjs
node --test tests/tournament-data.test.mjs
```

The default build is offline. `artifacts/tournament-source/` caches 15 event HTML pages and both calendars; `manifest.json` records each URL, collection date and SHA-256. `node scripts/build-tournament-benchmark.mjs --refresh` intentionally re-downloads those same bounded event pages and calendars with three concurrent requests. Refreshing sources can change coverage; inspect the resulting differences.

Tests check all team/event links, regulation and division labels, real placement bounds, exactly six known species, missing-slot disclosures, the late M-B exception, exclusion of M-A and Scarlet/Violet, all source hashes, source-to-output reproduction and deterministic offline rebuilding. Source webpages remain the property of their respective authors; the app contains factual roster/result data with attribution rather than republishing the articles.
