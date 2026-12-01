# GPUI capture and live viewport research R003
2026-12-01 | HIGH priority research companion to GPUI-ECOSYSTEM-RESEARCH-R002.md | Public-safe external evidence only. No dependency adoption, build, benchmark or live acceptance.
Capture taxonomy: (1) OS desktop/window/region pixels (2) own GPUI render-target pixels (3) semantic element/action state (4) remote framebuffer reception. These are distinct; a GPUI front end does not prove a GPUI capture engine.

| Project/source | Category and evidence | Limitation / research question |
|---|---|---|
| https://github.com/zed-industries/zed/blob/main/crates/gpui/src/platform/scap_screen_capture.rs | Actual Rust source inspected: scap_screen_sources, ScreenCaptureSource::stream, new_scap_capturer, run_capture, frame_size; dedicated thread, requested 60 FPS, YUV request, callback, cancellation | get_screen_targets filters out windows; default source is single-use, capture rate unmeasured; Wayland target selection requires permission |
| https://github.com/CapSoftware/Cap | Native desktop-gpui, independent capture/render/recording engines | Audit individual licenses; cap-camera and scap crate families MIT per README, not entire app |
| https://cap.so/blog/rebuilding-cap-in-gpui | Migration from Tauri, 14 shared engine crates, composition of cursor/camera/captions | Vendor claims not independently benchmarked |
| https://github.com/CapSoftware/scap | Native OS capture library; Windows.Graphics.Capture | Not a GPUI renderer; verify actual platform dependencies, permission, formats, stop behavior |
| https://github.com/CapSoftware/Cap/blob/main/crates/scap-targets/src/platform/win.rs | Actual Windows target enumeration source | Window lifetime, minimized HWND, geometry and DPI |
| https://docs.rs/crate/open-gpui-scap/latest | Maintained scap fork | Compare exact upstream revision, platform capabilities |
| https://docs.rs/gpui-fast/latest/gpui/struct.Window.html | create_dynamic_texture, update_dynamic_texture, refresh_dynamic_texture, paint_dynamic_texture, remove_dynamic_texture; BGRA8 partial region writes outside sprite atlas; producer refresh, versioned invalidation | Platform support varies; busy staged uploads may reject without version advance. This is presentation, not capture. Test GPU import and copy count separately; do not assume zero copy |
| https://docs.rs/gpui-fast/latest/src/gpui/fast/dynamic_textures.rs.html | Source-level dynamic texture implementation | Pin fork and compare existing GPUI backend |
| https://github.com/AprilNEA/gpui-shot | Native visual test readback; Linux blade patch adds swapchain COPY, host-visible readback and BGRA/RGBA conversion | Test-only; upstream pin limitations; Windows live readback not established |
| https://github.com/mesa-hills-research/gpui | Headless golden-image capture and mobile platform | Distinguish deterministic offscreen tests from compositor pixels |
| https://gpui-kit.com/docs/test/ | HeadlessAppContext::capture_screenshot, Window::render_to_image | Confirm backend/test feature and actual platform |
| https://www.gpuix.dev/ | Offscreen Metal/wgpu, RGBA shared memory, app.screenshot | Own surface only, not desktop or OS blur; Windows support unverified |
| https://github.com/cradiy/gpui-fusion | Integrated screen capture, GPU rendering, Android GpuiView | Source/backend qualification needed |
| https://github.com/wsp-labs/gpui-agent | Semantic refs, bounds, actions, annotated frames | https://docs.rs/gpui-agent/latest/gpui_agent/screenshot/ documents macOS OS capture, Linux/Windows screenshot unavailable on inspected pin, no full desktop capture |
| https://github.com/bruceblink/flash-shot | Rust/GPUI screenshot/recording app | Backend and license inspect |
| https://gpui-kit.com/apps/snapit/ | Region, multi-monitor, scroll, OCR, pinning and recording | App description evidence; backend inspect |
| https://www.farhana.li/projects/lahza | Linux native GPUI screen recording/annotation studio | Portfolio evidence; source availability not established |
| https://github.com/ssut/sukusho/blob/main/Cargo.toml | GPUI dependency and screenshot manager | Capture backend unverified |
| https://github.com/hazyio/dockeep | Browser-only screenshots; project description via indexed mirror | Not arbitrary window/desktop; direct source verification pending |
| https://github.com/Sierra8953/Rekaptr | Indexed README describes D3D11/GStreamer/NVENC, WASAPI and rolling segments | Direct repository open returned 404; unqualified lead, not available source |
| https://github.com/madeye/rv | GPUI VNC receiver, RFB framebuffer/session | Receives remote pixels, not capture producer; test dirty rects and input |
| https://github.com/simonas-notcat/mpc-remote-screen-viewer-gpui | Indexed remote screen viewer with control/recording | Direct source and license unverified |
| https://github.com/captainTvZx/P2 | Author report of offscreen GPUI frames composited by shared memory | Unverified source lead, not capture engine |
| https://github.com/Ziinc/tauri-plugin-gpui | test-support frame extraction, additional offscreen device | Research only, not adopt Tauri |
| https://github.com/yuxino/Kiri | Screenshot/recording/OCR app appears in GPUI directory | Current Linux docs explicitly require Tauri build. Do not count as qualified GPUI capture without dependency evidence |

## Qualification
Capture target identity and explicit permission, monitor/window/region isolation, frame sequence/time/stride/format/extent, resize/DPI changes, cursor metadata, bounded backpressure, stale frame dropping, stop/revoke, disconnect/recovery, dirty-region updates and copy/encode/decode latency. Measure Windows native pipeline on actual hardware with 1080p target and requested 30/60 FPS, idle and motion; collect p50/p95 frame age and CPU/GPU/memory use. Compare GPU texture path with CPU screenshot path. Verify actual frame and input readback separately. Capture, observation, transport, presentation and admitted input remain independent interfaces. No background recording or external sharing by default. Pin revisions and verify source licenses before reuse. No source cloned or benchmarked.
