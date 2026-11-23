# Hatchery Signals for Rust games

Each registered game embeds its root-level `analytics.json`. Copy the shared
endpoint, canonical slug and game intake key from [the registry](analytics-registry.json).
The intake key is a public build identifier. In a Cargo dependency table, enable
the toolkit's `analytics` feature.

## Interactive loop

Start after capture, benchmark and other automated mode checks. Pass
`allowed = false` for automated modes that share the interactive loop.

```rust
use macroquad_toolkit::analytics::GameAnalytics;

let mut analytics = GameAnalytics::start(
    include_str!(concat!(env!("CARGO_MANIFEST_DIR"), "/analytics.json")),
    env!("CARGO_PKG_VERSION"),
    true,
    option_env!("WEBHATCHERY_ANALYTICS_SOURCE"),
)
.await;

// Call on each interactive frame. This boolean comes from the game state.
analytics.update(is_playing);
```

Windows and WebGL count foreground play for up to 30 seconds after a direct
keyboard, mouse or touch interaction. Pass false for menus, settings, loading
and pauses. The first active gameplay milestone measures whether players reach
and interact with the game. Add a specific milestone when its conversion rate
would change a design decision. Reports carry stable game IDs, time, counts
and outcomes. Player names, saves, exact input and currency stay local to
the game.

Call `observe_run` before `update` for finite attempts such as missions or
shifts. Provide a fixed mode, preserve the attempt through pauses, and report a
stable outcome at the results screen. Use `wave` only where waves measure
progress. Use `Outside` for abandonment and `Suspended` when an unfinished
attempt is saved to continue later. `Started` records an explicit new attempt
and closes an existing attempt as abandoned. `Resumed` starts a fresh playtime
counter for a continued attempt without sending a second start. `Playing` alone
starts a report on the first observed frame. Persistent worlds use session and
milestone events.

## Gameplay privacy

Collection starts after the player makes a choice. The prompt and web page
explain what is shared. Use **Gameplay privacy** on the web page or relaunch
with `--analytics-settings` on Windows to change the setting. Web launches
with `?analytics=off` and native launches with `--no-analytics` or `--no-save`
skip collection. Choosing to keep analytics off clears pending reports.

Windows defaults to the `webhatchery` distribution tag. Set
`WEBHATCHERY_ANALYTICS_SOURCE` before compiling a native build for a different
store. Web builds use the host page's WebHatchery or itch tag when the build
has no source override.

## Verification

Use the pooled launcher for Windows and WebAssembly checks. Use the shared
web shell and its current `quad-net.js` bridge for browser checks and release
packaging. Exercise consent, decline, settings reload, active and paused state,
and any run boundaries against a mocked intake or an approved test endpoint.
The analytics client's existing contract tests cover payload validation,
durable events, retries and opt-out storage. Publish only when authorized.
