# 천뢰 · 마당 변화와 성장 개편

User request (2026-11-22): current upgraded eight-stage game still feels repetitive; character growth is hard to feel. Preserve the current Korean art direction, all five heroes, eight bosses, dash/melee, settings, and public ranking records.

Observed baseline: power caps at four, damage loses one weapon power, regular HP scales with depth, and each chapter repeats its opening waves mirrored at 80–124 world seconds. Later chapters have different bosses and art but similar approach formations and no run-long growth.

Player promise: every defeated guardian leaves the warrior stronger, with visible companion weapons and new attacks, while each next stage asks a different tactical question.

Core loop: defeat foes and approach for temporary weapon power/gauge; read and break a stage-specific encounter; defeat the guardian to earn permanent-within-run awakening; use the new attack pattern against the next encounter. Damage lowers temporary weapon power but preserves awakening. Retry resets run growth. Practice starts with the awakening expected at the chosen stage.

Ownership: lead types, main/HUD, renderer, audio, integration and release. Engine worker engine/progression and simulation tests. Encounter worker stage scripts/tactics/encounter tests. No new raster jobs; reuse current original art.

Acceptance: all five heroes visibly evolve through awakening 1/4/8, actual equal-power output increases and new signature attacks work, stage openings and encounter goals differ, sources can be destroyed to stop their hazards, clear/reset/pause remain correct, ranking payload and existing records preserved, desktop/mobile production browser captures and real controls, matching public release verification if shipped.

Not included: account-level grinding, paid progression, changing old public scores, replacing existing artwork, unrelated game edits.

Status: implementation and local acceptance complete. Release verification is recorded separately in `final-evidence.md` and ignored `.dream-loop/cheonroe-growth/` reports. Do not treat prior first-playable screenshots or older tests as current evidence.

2026-11-23 follow-up: the user found close camping effectively safe. Automatic melee was clearing a 105-pixel circle every 0.16–0.32 seconds and converting cancelled bullets to gold. Remove that passive defense while retaining melee damage, reach, cadence and the close-kill score bonus. Keep charge/signature identity, source-kill rewards, dash, ultimate, awakening and rankings intact. Engine regression and real authored-boss browser pressure are recorded under `.dream-loop/cheonroe-melee/`.

2026-11-29 Dream Loop: increase visible enemy presence and improve characters, friendly/hostile projectiles, enemy movement and hitboxes. The current live art/5 heroes/8-stage tactics/awakening and ranking records stay the source of truth. Baseline captures at `.dream-loop/cheonroe-v5/baseline/` reveal sparse active opposition and a nearly invisible blinking player in frozen action views. Built-in image generation edited the actual valley screenshot into `.dream-loop/target.png`, also copied to `.dream-loop/cheonroe-v5/target.png`: legible player silhouette, winged enemy formations surrounding a durable source, crisp cyan friendly fire versus dark-outlined scarlet hostile cores, readable windup and traversal gaps. This is a target, not implementation evidence.

Workflow: Dream Loop Plus, three sequential fresh worker passes, each implemented against target/current captures, with independent lead validation and gameplay/browser evidence between passes. Stage variety, fair warning/collision, bounded density and the previous no-passive-melee-cancellation rule are acceptance constraints. Analytic fixed-step arcade collision stays appropriate; new physics dependencies are unnecessary. Lead owns tests, evidence, integration and verified publication. All three passes completed; pass 2 resumed after a quota interruption without discarding pass 1. Independent defect review led to shared hero/muzzle banking and scheduled-source warning fixes. Current verification and release evidence are in `dream-loop-v5.md` and ignored `.dream-loop/cheonroe-v5/`.

2026-11-30 v5.1 feedback: first guardian too hard relative to later guardians; later fights need more hostile bullets; sixth guardian's lasers need an unambiguous up/down escape cue; heroes are too large. Rebalanced boss-only density/cadence, softened first guardian bursts, replaced the sixth guardian's opposed rotating lasers with fixed lanes and two alternating recommended routes, and shrank hero portraits approximately 18% while keeping the true core/speed. Detailed evidence: `boss-balance-v51.md`; raw metrics/captures: `.dream-loop/cheonroe-boss-tuning/`. Existing ranking, awakening, ordinary waves and melee-risk fix preserved.
