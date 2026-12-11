# Verification · November 24, 2026

Validated with Node 24.22.3, Vite 7.3.8, Electron 39.8.10, electron-builder 26.18.0, and Playwright 1.65.1 on Windows x64.

| Requirement | Evidence |
| --- | --- |
| Two teams; historical Sandstorm 6–1 / 85.7%; no fabricated games | model.test.mjs + browser acceptance |
| Versioned sets preserve old results; fresh versions start empty | model.test.mjs + browser acceptance of preset change and old-version inspection |
| Correct/delete result recalculates record | model.test.mjs + browser acceptance |
| Unspecified legacy format excluded from explicit format filters | model.test.mjs |
| Participation only when brought explicitly recorded | model.test.mjs |
| Unknown opponent moves remain unknown; species/form grouping; duplicate validation | model.test.mjs + browser observations |
| Restore validates schema, IDs, counters, roster and match references | model.test.mjs + invalid JSON/restore browser acceptance |
| Atomic desktop saves; restart; previous-good recovery; corrupt-file preservation | store.test.mjs + packaged desktop acceptance |
| Responsive overview, team and study screens | 390px browser viewport, no horizontal document overflow; screenshots in artifacts |
| New team; personal preset; rename without extra version | Browser acceptance |
| Packaged app IPC and opponent move survive relaunch | tests/desktop.cjs with release/win-unpacked/Battlebook Champions.exe |
| Actual portable launcher extracts, saves, exits and preserves journal on relaunch | tests/portable.cjs with release/Battlebook-Champions.exe |

Commands run successfully:

```
node --test tests/*.test.mjs
node tests/ui.cjs
node scripts/package.mjs
node tests/desktop.cjs
node tests/portable.cjs
```

Eight domain/persistence tests pass. Browser tests cover desktop and mobile flows and report zero renderer runtime errors. Desktop tests use isolated directories under artifacts and do not create personal matches in the default application save directory.

An independent read-only source review found one P2 display issue: historical summary cards did not follow the format/regulation filters even though totals did. A browser regression test reproduced it, the cards now follow the same filters, and the full browser suite passes. Active team filters are also visibly labeled with a clear action. The reviewer found no other important correctness, data-loss, or security blocker in the reviewed ordinary-usage scope. The reviewer did not independently rerun tests or certify Pokémon legality.

The portable launcher does not expose Playwright’s Electron inspector pipe directly, so it is tested through a temporary loopback Chromium debugging connection instead. This debugging flag is only passed by the test; ordinary launches do not enable it.

This is an unsigned personal Windows x64 build. Full Champions legality, automatic game import, live feed, cloud sync, mobile binaries, and billing are not implemented or claimed.
