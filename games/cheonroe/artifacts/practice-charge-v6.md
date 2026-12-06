# 천뢰 v6 · 수련과 다섯 차지

2026-12-06 user-authorized scope: continue the accepted reference study through boss practice, attack-specific tuning and differentiated charges, with Dream Loop and publication to JP Math Lab.

Player promise: learn a specific guardian attack with an immediate repeat, then use a charge suited to the current formation in the real campaign. Preserve the existing five original heroes, eight stages, awakening, rankings and saved records.

Acceptance:
- A real player can select guardian, phase/attack, hero, normal/story speed, awakening and shot power, and retry the same seed quickly. Practice uses production collision and simulation and never records a local or public ranked run.
- Boss tuning gives authored attacks their own warning, motion and recovery. Sixth-guardian fixed lasers retain explicit up/down escape lanes; the first guardian stays approachable and later ones sustain pressure without unavoidable spawns.
- Rin clears a spread, Golem pierces a line, Mujin risks close range for impact, Hanui rewards precision, Arang seeks separated targets. Test equal growth/power against distinct formations and preserve awakening growth.
- Desktop and mobile emulation expose essential controls, load without runtime errors and show readable hostile/friendly cores. Verify moving play as well as frozen images.
- Preserve the four-pixel player core and reduced character size, no passive melee bullet cancellation, original art, ranking schema and unrelated work. No new grinding/currency.

Dream Loop Plus: exactly three fresh sequential implementation workers with target/current screenshots; lead builds, validates and captures between passes. Workers do not build, test, commit or run Dream Loop. Target: `.dream-loop/cheonroe-v6/target.png`; baseline: `.dream-loop/cheonroe-v6/baseline/`. Existing sprite artwork is the intended asset system.

References: `reference-study-20261206.json`. Reference code and commercial artwork are not copied into the product.

Status (2026-12-07): all three Dream Loop passes completed; the third resumed after a usage-limit interruption. Lead fixed attack instructions that mismatched the authored behavior and stale hazards remaining after return to menu. Candidate build, 57 simulation checks, 43 practice browser checks, 39 growth browser checks and five complete eight-stage god-bot runs passed. A normal-URL keyboard run also reached a practice result and retried without QA hooks or ranked writes. Details, limitations and fresh evidence paths follow below. Publication verification is recorded separately in `.dream-loop/cheonroe-v6/release.json` and the public browser reports.

Implemented behavior:
- The top-menu practice action selects any of eight guardians, three forms and individual attacks, a hero, production normal/story speed, awakening 1–8 and shot power 1–4. Retry button and R reset the same seed, resources and transient effects. The chosen form/attack stays fixed during practice.
- `GameState.practice`, `fromState`, result actions and the legacy best-score path exclude practice from recording. Public schema, season, Firebase rules and saved record keys are unchanged.
- Seven attack timing families add anticipation poses and vulnerable recovery; existing attack scripts keep their distinct bullet motion, acceleration, aimed streams, rotating patterns and summons. Five attacks override their cue/instruction where a timing family alone would describe the wrong movement. Sixth-guardian Aurora retains its own fixed up/down laser timing. Airborne bullets can remain dangerous during recovery.
- Rin covers broad formations; Golem pierces aligned enemies; Mujin directly strikes a bounded close area; Hanui sends one narrow, nonpiercing heavy arrow; Arang distributes charged homing flames over separate targets. Existing supports, signatures, ultimates and awakening multipliers remain.

Equal-power contact fixture (awakening 6 / power 3, durable targets): Rin reached 4 of 5 spread targets; Golem all 3 aligned targets; Mujin all 3 close targets (756 each) and 0 far damage; Hanui only 1 aligned/spread target and 684 far damage; Arang reached both off-axis targets (319 / 212). Fixtures establish tactical differences, not human difficulty or ideal balance.

Fresh verification:
- `npm run build:publish --prefix games/cheonroe/source`; simulation suites: boss-balance, combat-readability, melee, growth, ranking-model and practice-charge, 57 passed. Growth charge regression now measures actual contact damage, allowing Mujin's direct strike while still requiring increased charge damage with awakening.
- `.dream-loop/cheonroe-v6/release-candidate/practice-browser/results.json`: 43 checks at 1280×800, 844×390 and 690×320, real keyboard/touch, retry/resource reset, attack advice and both local record keys. Isolated browser storage and opt-in observation/checkpoint victory; not a real player account.
- `.dream-loop/cheonroe-v6/candidate/growth-browser-retry/results.json`: 39 checks, all five heroes at awakening 1/4/8, eight stage HUDs, actual boss clear/awakening transition, movement/charge/pause/retry and emulated touch. Initial run had one transient connection-refused resource failure; rerun with URL-aware failure logging passed without network/runtime errors.
- `.dream-loop/cheonroe-boss-tuning/v6-pass2/results.json`: 13 unchanged core/laser browser checks, including real focused up/down keyboard movement with zero hits. Latest public run is recorded separately after deployment.
- `.dream-loop/cheonroe-v6/bot-all-normal.jsonl`: all five heroes completed all eight stages with invulnerability for progression coverage. `bot-rin-react02.jsonl`: normal bot with 0.2s reaction completed, 4 hits and 21 ultimates; this is not human fairness proof.
- `.dream-loop/cheonroe-v6/local-player/results.json`: ordinary URL, no QA globals, real practice failure/retry, five public board filters read, local best/runs preserved and zero public ranking writes. WebM and returned-menu screenshots accompany the report.
- Canvas inspector and manifest checker: four acknowledged desktop/mobile states in `.dream-loop/cheonroe-v6/candidate/canvas/`, fresh run `cheonroe-v6-candidate-20261207`. AMD Radeon 780M hardware rendering, no blank canvas/runtime errors. Example desktop active play: 26 calls, 428 triangles, 52 geometries, 45 textures; mobile: 26 / 464 / 52 / 45. Mobile textures exceed the advisory 40-texture starting budget; other measured budgets passed. Existing original art and shared sprite batches are retained; no physical-phone performance claim. Frozen capture frame timings are not FPS evidence.

Dream Loop evidence: target, baseline, pass1/pass2/pass3 screenshots and contact probes are under `.dream-loop/cheonroe-v6/`. The generated target guides layout and charge silhouettes; the product retains accessible native selection controls and existing original artwork. Root validation included moving keyboard video, stills and a read-only independent defect review. Review found incorrect family-derived evasion advice; per-attack text fixed it. Video review found stale menu hazards; returning to menu now starts a clean transient engine state. No fourth visual pass was run.

Remaining limits: mobile is browser emulation; a physical device and real ranking-account submission were not tested. Portrait retains the existing rotate-to-landscape screen. Difficulty and charge balance remain playtest-sensitive. Renderer texture count needs consideration on low-memory phones. Release proof must match the published commit and public asset bytes; a push by itself is not that proof.
