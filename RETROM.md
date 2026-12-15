# Retrom PC-98 Web candidate

Upstream: https://github.com/AZO234/NP2kai, commit
`5939e0c6d5985c4c08fc70f289a83290e5d3e6f7` (`wx_alpha`).
The `wx_alpha` branch is an upstream mirror. Retrom changes belong on
`retrom/g5939e0c6d598` through a feature branch; `retrom-fork.json` records this boundary.

Build with Docker as the current non-root user:

```sh
.github/rpg-runtime/build-candidate.sh /absolute/empty/output
```

The SDK image is pinned by digest. CMake builds the SDL2 NP21kai entry with Asyncify,
ES modules, an explicit main and growing WASM memory. No proprietary BIOS is included.
`prepare-font.py` pins the np2-wasm 0.3.1 archive by SHA-256 and extracts its redistributable
Shinonome font. Third-party notices from NP2kai and the linked SDK ports accompany the output.
NP2kai combines MIT/BSD code with components under other licenses (including DOSBox GPL);
its root MIT license alone does not describe every compiled component. The generated LICENSE
preserves the full upstream LICENSES collection. Redistributed binaries require the applicable
corresponding source and notices.

The output contains `font.bmp`, `np2kai.mjs`, `np2kai.wasm`, `np2kai-register.mjs`, `LICENSE`
and `retrom-core-candidate.json`. The descriptor records the actual branch, commit, dirty state,
source tree hash and every output size/hash. The build never fetches games. It caches only build
inputs and products under ignored `.retrom-build/`.

## Host ABI: np2kai-host-v1

The registration module installs `__RETROM_NP2KAI_FACTORY_V1__` in the game's same-origin frame.
The factory exposes FS/callMain/HEAPU8 plus `_retrom_is_ready`, `_retrom_is_idle`,
`_retrom_frame_count`, `_retrom_pause`, `_retrom_key`, `_retrom_save`, `_retrom_restore`,
`_retrom_stop` and `retromWhenIdle`.
The host installs a configuration, a single HDI/D88 (or an HDI header stub paired with
`Module.retromHddRange = {path, sizeBytes, read, write}` for on-demand range + CoW sector I/O)
and font under `/emulator/np2kai` before calling main. When `retromHddRange` is attached,
`hdd_read`/`hdd_write`/`hdd_format` use a zero-overhead synchronous fast path on cache/overlay
hits and suspend via `EM_ASYNC_JS` only on misses; `retromWhenIdle()` waits until `pccore_exec`
returns to the `emscripten_sleep(0)` frame boundary before synchronous save/restore.
Execution initially yields while paused. Save/restore is allowed only when ready, paused and
idle (`!retrom_in_exec`), completes the upstream queued operation synchronously, and uses `/emulator/np2kai/state.bin`. The host must restore the disk content before
loading that state. NP2 disk-change warnings are accepted for the fresh in-memory disk; other
state validation errors are fatal. The software SDL framebuffer remains readable while paused. Pause also stops audio; stop requests ordinary main cleanup.

The runtime owns persistent immutable disk caching, progress, gamepad translation and the bounded
content-bound state/disk-delta envelope. It does not compile this repository. Test integration
through Retrom PFB Review Preview and Product Launch, including input, pause, snapshot and a
separate restored Launch. A successful build alone is not a product compatibility result.

## Publication boundary

Formal releases use immutable annotated `retrom-core-g5939e0c6d598-rN[-rc.N]` tags on commits
already merged into `retrom/g5939e0c6d598`. Never publish from the `wx_alpha` mirror.
The release workflow validates ancestry and tag identity, runs the ABI/state/input regressions,
rebuilds with the pinned SDK, and publishes all five runtime assets with SHA-256 metadata.
It also publishes `np2kai-source.tar.gz` from the exact tagged commit and `np2kai-build-inputs.tar.gz`
containing the font input and source archives of the linked SDL2, libpng and zlib ports.
Both corresponding-source archives are recorded in `sourceFiles` of `rpg-runtime-release.json`;
`files` lists the runtime-consumed assets. The source archive includes these build scripts and
license notices. Use `.github/rpg-runtime/build-release.py --help` for local clean-source validation.
The runtime must pin the published tag, commit and asset hashes before stable aggregation.
