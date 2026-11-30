# Billiards flow and smoothness · 2026-11-30

User goal: smoother movement/input, measured optimization, beginner pool without mandatory numeric selections, clearer Korean details/design. Preserve stronger6.5/9.5m/s shots, physics/rules/AI, all modes, saves and unrelated latest remote work. Worktree from latest origin/main, codex/billiards-flow-20261130.

Contract: aim a white cue ball at a colored target, start swinging gauge then press again to strike; after motion resolves, readable target-group/turn feedback leads next shot. Default easy8ball uses existing casual+callShots=false; regular balls require no declaration. Black8 must still be last and user chooses a visible pocket, with ball auto-filled. WPA stays an explicit strict profile. Do not silently label simplified rules as official WPA.

Design: existing walnut/blue-cloth/brass scene stays. Simplify entry and default panels; visual colored/striped ball chips and restrained table rings; visual A..F pocket handles replace spatially ambiguous portrait left/right wording. Primary strike remains in view on360x740/390x844/844x390, advanced adjustments folded. Build feedback from real state, no fake predictions.

Baseline: artifacts/flow-20261130/baseline/performance.json measured120FPS native local Chrome, p958.4–8.5ms. Crucial avoidable cost301/301 animation frames replaced power output and caused301 layouts, even idle. No evidence of overall GPU FPS deficiency on this PC; optimize measurable CPU/DOM/guide churn and presentation sampling. Mobile is emulated, not physical device.

Root owns main.ts/HTML/CSS/UI/performance/QA/release. smooth_renderer owns GameManager+presentation/render modules and focused tests. pool_guide owns purePoolGuide+tests. No external asset jobs. Goal active; baseline completed, implementation in progress.
