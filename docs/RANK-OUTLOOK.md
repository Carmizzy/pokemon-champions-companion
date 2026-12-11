# Rank outlook: evidence and assumptions

This module summarizes the user's own recorded ladder games. It does not assign a rank ceiling from a Pokémon species, team composition, or tournament placement.

## Official evidence

The official [Season M-4 announcement](https://news.pokemon-home.com/en/page/795.html) says accumulated wins and losses move players through ranks, and Master Ball final placement depends on rating. The official [Season M-8 announcement](https://www.pokemon.com/us/news/check-out-the-pokemon-champions-battle-pass-season-m-8) says Champion and Master Ball ranks 1–3 open one week after that season starts. These notices provide no exact promotion formula and no conversion from tournament placement to ladder rank. Season timing can constrain progression independently of team performance.

The statistical range is a two-sided 95% Wilson score interval with z = 1.96, following the method described in [NIST Technical Note 2119](https://nvlpubs.nist.gov/nistpubs/TechnicalNotes/NIST.TN.2119.pdf). It describes binomial sampling uncertainty under the model. Ladder games can have changing opponents, selection effects and dependence; this range does not account for those effects.

## API

- `RANK_TIERS`: frozen ascending list `Poké Ball`, `Great Ball`, `Ultra Ball`, `Master Ball`, `Champion`.
- `normalizeRank(value)`: returns one canonical tier or an empty string. Accepts accents, case differences, explicit tier names, PB/GB/UB/MB aliases, and numbered suffixes 1–4 such as `Ultra Ball Rank 4`, `UB4`, or `Poké Ball Tier · Rank 3`. Does not infer a tier from `Rank 4`, fuzzy typos, or unrecognized text. A tier records the user's own tier at match time.
- `wilsonInterval(wins, total)`: returns `{low, high}` as proportions in `[0,1]`; no games gives `{low:0, high:1}`. Rejects invalid counts, including more wins than games.
- `rankOutlook(state, teamId, {versionId, format, regulation, season, tierPenalty=5}={})`: returns `{rows, total, excluded, highestObserved, baseline, confidence, potentialTarget, targets, explanation}`. Does not mutate input. Unknown team/version identifiers throw.
- `rankScenario({sourceTier, winRate, tierPenalty=5})`: returns `{tier, rate, status:'Assumption'}` rows from the source tier through Master Ball. These are user-supplied hypothetical rates, with no empirical confidence interval. Champion as a source returns an empty list. Invalid source tiers, rates outside 0–100, penalties outside 0–30 percentage points, non-numbers and non-finite values throw.

## Record eligibility and filters

Only a match with exact `queue === 'Ranked'`, a recognized `rank`, and a `win` or `loss` outcome counts. Casual, private and old unlabeled games are excluded. Legacy summaries never enter the sample. `excluded` counts this team's individual matches omitted because of context, queue, tier, or outcome; it does not count other teams or legacy summaries.

Omitting `versionId` selects the team's current version. Explicit `versionId: ''`, `null`, or `'all'` pools its versions. Other filters select exact stored values; omitting them, or passing `''`, `null`, or `'all'`, pools those contexts. Thus a concrete `season:'M-8'` excludes old matches without a season label. The explanation warns when the resulting sample actually mixes versions, formats, regulations or seasons. The UI should make pooled selections explicit.

`rows` contains observed tiers only, in ascending order. Each row is `{tier, wins, losses, total, rate, interval:{low,high}}`: rates are unrounded percentages and interval endpoints are proportions. `highestObserved` is the highest eligible recorded tier, or `''` if none.

## Baseline and what-if targets

The baseline is the highest observed tier with at least ten eligible individual games. A handful of higher-tier games can appear in observed history without replacing the baseline. No sufficiently sampled tier gives `baseline:null`, `potentialTarget:null` and no target rows.

Confidence describes the baseline sample size only: fewer than ten games is `Insufficient`, 10–29 `Low`, 30–99 `Moderate`, and 100 or more `Higher`. A perfect ten-game record remains `Low`; the raw 100% rate still has a Wilson lower bound of approximately 72.25%. These labels are not probabilities of promotion or assessments of a team's intrinsic strength.

Each target row is `{tier, rate, low, high, status}`, all numeric values in percentage points. The explicit default assumption subtracts five percentage points per tier from the baseline observed rate and both Wilson endpoints, clamping to 0–100. The penalty is adjustable, not fitted to national/international tournament results, and not an official mechanic. Target ranges are shifted sample intervals, not validated prediction intervals.

Status uses the shifted interval: lower bound above 50% is `Promising`; upper bound at or below 50% is `Needs work`; otherwise `Uncertain`. `potentialTarget` is the highest hypothetical tier whose assumed point rate strictly exceeds 50%, even when its status is `Uncertain`; it is an exploratory target, not a predicted rank or promotion guarantee. Champion is never extrapolated. Explicit Champion games can be observed history or the baseline; a Champion baseline produces no targets.

Any future tournament benchmark must retain event, season, format, regulation and sample provenance, and remain distinct from these ladder observations. Tournament placement alone does not establish a ladder rank conversion.
