# GPUI ecosystem — programmable native surfaces, R002
2026-12-01 | Public-safe external research | research priority: HIGH | No production adoption.
Companion to ENGINE-RESEARCH-R001.md. Public project descriptions and technical docs inspected; unpinned rolling repository references unless version stated. No code copied, cloned, compiled, benchmarked or licensed for integration. Priorities are comparative research judgments, not a Product roadmap.

## Priority technical leads
| Project | Public source | Mechanism | Qualification question |
|---|---|---|---|
| Native Shell | https://github.com/longbridge/nsh/blob/main/website/docs/gpui.md | AppView embeds Rust roots or TSX bundles; registered native modules; dev hot reload | Can an embedded view remain bounded by existing host capabilities? |
| Oxide | https://github.com/niklabh/oxide/blob/main/DOCS.md | guest WASM issues DrawCommand and WidgetCommand queues, GPUI paints quads, paths, images, text; Forge generates modules | Bound memory, fuel, draw count, malformed command rejection and replay; compare persistent scene semantics |
| Crepuscularity | https://github.com/softwarecorporation/crepuscularity | compact template syntax, hot reload, GPUI/HTML/Ratatui, JSON View IR for SwiftUI/Compose | isolate IR/lowering ideas; unstable API, no second renderer |
| GPUI Native | https://github.com/countradooku/gpui-native | Vue/native renderer; Rust decodes operation tuples before tree mutation | validate complete batch, test malformed/invalid operations and identity-preserving rollback |
| Aedicule | https://github.com/pmarreck/aedicule | proof-of-concept WAT/Wasmtime guests emit finite immutable frames; reject candidate while keeping previous module | bound capabilities, deterministic frames, hot swap under failure |
| Rovar | https://github.com/cradiy/rovar | editable vectors, Bezier paths, artboards, components, auto layout, AI design skill and undo | inspect scene model, edit command protocol, undo, visual verification and asset imports |
| GPUI Whiteboard | https://docs.rs/crate/gpui-whiteboard/0.6.8 | scene JSON, pan/zoom, freehand, shapes, selection, editing and persistence callbacks | docs note repeated path tessellation; measure cached paths and viewport culling separately |
| Open GPUI Canvas | https://docs.rs/crate/open-gpui-canvas/0.2.0 | document/command/query/tool boundaries; static_aabb2d_index dependency, JSON Canvas adapter | measure index updates, hit-testing, commands and large scenes; distinct GPUI fork |
| gpui-agent | https://github.com/wsp-labs/gpui-agent | semantic refs, bounds, roles, source locations, probes, named actions, screenshots; requires GPUI patches and feature flags | separate observe/action; reject stale refs, verify readback, no uncontrolled production test socket |
| Rake | https://github.com/1bye/rake | typed routes, managed async tasks, JSON-schema agent commands, native/browser targets | study command schemas and task lifecycle; do not adopt competing browser control |
| GPUI Fast | https://github.com/longbridge/gpui-fast | retained layout across frames, standalone GPUI fork | compare dirty layout/invalidation at same upstream revision and GPU configuration |
| GPUI Mobile | https://gpui-kit.com/docs/mobile/ | mobile platform implementation and pinned GPUI dependency | actual Android lifecycle, IME, touch, reconnect, and renderer compatibility |
| Codux | https://github.com/duxweb/codux | Iroh encrypted direct/relay transport, desktop/mobile/headless peers and persistent terminal sessions | isolate transport patterns; identity, revocation, NAT traversal, replay, reconnect |
| MAO | https://trymao.dev/docs/connections-orchestration-mao-cli/node-connections | real terminal nodes, scoped peer/context edges and task return | product docs only; source availability and licensing unknown; compare graph interaction and permission model |
| Pi Workspaces | https://github.com/BurgessTG/pi-workspaces | live draggable conversation nodes, typed Rust/Node bridge (pi-bridge-types, pi-sdk-bridge), session resumption and annotations | compare stream cursors, persistence, view virtualization; no extra runtime adopted |
| GPUI Kit | https://github.com/longbridge/gpui-kit | layered base/component kit and shell | audit reusable component primitives, licensing and dependency version alignment |

## Broader discovery inventory (directory leads, not individually qualified)
- Compiler and programmable interfaces: GPUIX, GPUI Toolkit, GPUI Native, Native Shell, Oxide, Crepuscularity, Aedicule, GPUI Kit.
- Canvas and computation: GPUI Whiteboard, GPUI Flow, Monocurl (adjacent animation language, not confirmed GPUI), Open GPUI Canvas, Ferrum Flow, Arc Flow, gpui-d3rs, gpui-px, gpui-maps, plotters-gpui, ratex-gpui, Tayf, Futureboard Studio, Rovar.
- Agent environments: Vibex, Codux, Zeron, Hadron, OpenGrok, Threadlane, Orbit, Wake, OxiMux, Rabbitty, external Arbor, Krill, Hunk, Waku, Lumi, Pi GPUI, Conduit, TokenMonitor, MAO, Pi Workspaces.
- Automation: gpui-agent, Rake, gpui-devtools, gpui-scan, GPUI Kit Canvas, gpui-storybook, mobie-studio, Rune research.
- Platform/rendering: gpui-mobile (multiple forks), gpui-fast, IAmJSD GPUI, Mesa Hills GPUI, gpui-ohos, WGPUI, gpui-ce, gpui-pre, GPUI Box, Kael, React Native GPUI.
- Application leads: Steward, Loungy, omarchist, Skwir, rustyfiles, zex, nohrs, disktree, rustat, sysman, bandmeter, Rind, tty7, termy, NyaTerm, Navop, WinSSH Pro, Baudrun, Xrose, Zorite, Vellum, Moeka, ElyOffice, reminder, Zed, Fulgur, helix-gpui, zlyph, DBFlux, zqlz, Zedis, OpenMango, RED, coop, WhatsNative, Spool, Cap, SnapIt, Kiri, sukusho, Futureboard Studio, kōan, opencut, Sonora, rox, Bezel, guise, gpuicn, adabraka-ui, Base GPUI, gpui-tea, gpui-hooks, gpui-router, gpui-form, declarative-gpui.
Directory sources: https://github.com/zed-industries/awesome-gpui (projects.json is machine-readable), https://github.com/edo-zhou/awesome-gpui, https://gpui-archipelago.github.io/manifest/, https://gpui-kit.com/apps/. Deduplicate by canonical repository identity, redirects, crates, forks and package names; directory counts are not additive. Individual existence/GPUI use/license of discovery-only names must be verified before classification.

## Experiments, ordered research priority
1. Atomic surface batch: validate typed ops before application, stable IDs, rejected invalid batch leaves previous revision intact; compare GPUI Native and Aedicule.
2. Scene commands: create/edit/remove/reorder/undo/redo, round-trip serialized document, deterministic replay; compare Rovar, Whiteboard, Open GPUI Canvas.
3. Semantic observation: obtain frame and scene revision with refs, bounds, roles and actions; stale refs reject; independently verify resulting state and visible frame; compare gpui-agent/Rake. Test instrumentation cannot become alternate effect authority.
4. Scaling: 20/1000/10000 objects, pan/zoom, edit one object, animate 100 objects; record first-frame and p50/p95 update latency, frame time, CPU/GPU, memory, object identity, culling correctness. Compare baseline and retained layout/geometry cache/spatial index with equivalent data.
5. Native generation: parse a typed declarative program into bounded IR, lower to existing scene operations, reject malformed or over-budget input; compare NSH/Oxide/Crepuscularity; no new renderer or arbitrary guest authority.
6. Cross-device: pair, interruption/reconnect, resume cursors, revocation, unauthorized peer rejection, direct/relay path measurement; study Codux and mobile platform work.
7. Agent graph: persistent conversation/terminal IDs, stream delta readback, scoped peer discovery, directed task/result receipts, reconnect and deduplication; study MAO, Pi Workspaces and Codux.

## Harvest record schema
canonical URL, exact commit/tag and source blob, license/SPDX and dependency obligations, GPUI revision, platform backends, file/symbol, mechanism, prerequisites, known failure, proposed adapter, acceptance fixture, measured results, disposition (study/adapt/adopt/reject), evidence state. All current technical leads are documentation-observed, not source-pinned or runtime-qualified. No new dependencies, second Host, renderer, scheduler or production acceptance inferred. Next action: pin public revisions/licenses, inspect exact implementation symbols, compare equivalent microbenchmarks using existing research workflow. Avoid expensive reasoning models for deterministic census and extraction.
