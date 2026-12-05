# Steam regional publishing and localization

For small WebHatchery teams planning a Steam page, demo, or release. Start with
one or two markets you can support well. Japan is the worked example, not a
template for how every market buys games.

## 1. Pick a market and write for the player

- Treat **language**, **sales region**, and **currency** as separate fields.
  A language can serve several price regions, and a price region can contain
  several audiences. Don't equate Brazilian Portuguese with all Portuguese,
  or apply one Japanese price threshold across Asia.
- Shortlist markets using relevant genre peers, country/region wishlist
  trends, demo feedback, creator fit, and the cost of keeping the language
  current. Compare like-for-like titles (scope, age, base price vs sale price).
  Record the date, evidence, and what would change your decision.
- Rewrite the hook and verbs for the local audience instead of polishing a
  literal translation. Give the translator screenshots, the game loop, a
  glossary, tone examples, and the space available for each label. Machine
  translation can draft, but have a fluent native reviewer who knows the
  genre play the build and review copy on the actual store page.
- Localize the short pitch, About copy, and visible words in screenshots or
  trailers that carry the pitch. Keep decorative artwork text-free where
  possible; localize separate UI or graphic overlays, not the artwork itself.

### Japan example

- Familiar menu labels are a starting point: **はじめから** for New Game
  and **つづきから** for Continue on a title screen. Use a different label
  if it means something different, e.g. starting another roguelike run
  rather than wiping a save. Avoid **新しいゲーム** as a literal default.
- Drop **あなた** where the subject is obvious. Describe what the player
  does or feels, not that they are able to do it. Example roguelike hook:
  「倒れても、また潜る。迷宮の奥で次の一手を探せ。」 Keep horror restrained,
  cozy copy warm, and action copy active when that fits the actual game.

## 2. Price by market, not by currency conversion alone

1. Pull Valve's current recommendations and check comparable local listings.
   Look at local purchasing power, typical genre prices, game scope, and
   the audience you want. Use the recommendations as a baseline, not a rule.
2. Write down one row per Steam currency or pricing group with:
   **market/group | currency | comparable games + date | Valve suggestion
   + date | candidate base price | discount % | displayed launch price |
   threshold hypothesis | rationale | approved decision**.
3. Compare the full-price offer and the discounted offer. Model base price ×
   (1 − discount), then verify the displayed price and rounding in Steamworks.
   Test the same proposed launch discount against **all applicable package
   prices**, including minimum transaction amounts. Don't assume a separate
   Japanese discount percent is available. Check cooldowns before scheduling;
   a base-price increase can block an upcoming discount.
4. Make a call on the normal price you'd be happy to charge after launch.
   Don't raise an otherwise sensible list price just to advertise a discount.
   Get owner approval before submitting any price, sale, or store change.

| JPY threshold to test | Example base | Example launch discount | Example launch price |
| --- | ---: | ---: | ---: |
| ¥1,000 | ¥1,100 | 15% | ¥935 |
| ¥1,500 | ¥1,700 | 15% | ¥1,445 |
| ¥2,000 | ¥2,200 | 15% | ¥1,870 |

These are calculations, not Valve recommendations or claims of conversion
lift. The yen thresholds are hypotheses from the supplied developer anecdote.
Validate important thresholds against current comparable games or feedback;
don't carry them to other currencies. Valve's published launch discount range
when this was checked (2026-12-05) was 10–40% for 7–14 days; recheck before use.

## 3. Make creator permissions easy to find

Prepare a short, localized streaming policy for creators (Japan heading:
**配信ガイドライン**). Once approved, put plain-text rules in About or in the
creator/press kit, and include them with review-key materials if applicable.
Where a policy lives off Steam, use approved store link fields rather than
putting external URLs in a product description. Invite creators to add the
game's Steam URL to *their* video descriptions, not to the Steam copy.

**Draft only, for use if the owner approves these rights and third-party
licenses permit them:**

> 個人・法人を問わず、実況配信・動画投稿が可能です。
>
> 配信・動画の収益化や切り抜きも可能です。
>
> 動画や配信の概要欄に本作のSteamストアページへのリンクを記載してください。

This draft allows individuals and companies to stream or upload gameplay,
monetize it, and post clips; it asks for a Steam link in creator descriptions.
Clarify any spoiler embargo, demo/full-build differences, licensed music or
footage exceptions, and a contact for cases the policy doesn't cover. Don't
promise rights that aren't ours to grant. Agencies can still have their own
clearance requirements. A clear policy lowers uncertainty; it doesn't
guarantee coverage. This guide does not establish an approved studio policy.

## 4. Stage localization, and say what's actually playable

| Milestone | Deliverable | Release check |
| --- | --- | --- |
| Coming Soon / wishlist | Native-reviewed store copy and accurate media | Store copy is not game language support. If the build is English-only, disclose that near the top of the localized About copy. |
| Demo | Translate the complete playable path for markets being actively targeted: menu/settings, controls, tutorial, essential HUD, choices, errors, and end/wishlist screen. | Verify from a fresh install; accurately label the demo separately from the full game, even when the demo has no separate store page. |
| Launch / language update | Translate the supported release scope and maintain it through updates. | In Steamworks check interface, subtitles and full audio individually against what's actually shipped. Don't tick a language for store copy, a partial UI, or a future roadmap. |

Japan scope disclosure example if no support is committed:
「※ゲーム本編は現在、日本語に対応していません。」
Only say 「日本語対応を予定しています」 if there is an approved plan. If support
differs between demo and full game, label both explicitly. A text-heavy
game can scope a native-reviewed sample or defer a locale rather than imply
complete support. For a small action or tactics game, prioritize the
player's moment-to-moment decisions: e.g. in One More Upgrade, that includes
upgrade effects, damage numbers, trade-offs, Curse rules and the run result.

## 5. Build, check, and learn

- Use stable message IDs separate from saves, catalogs, analytics and game
  rules. Keep complete sentences and reorderable placeholders, not string
  fragments. Give translators context and maintain a shared glossary.
- Check missing, extra and empty keys; placeholder parity; relevant font
  licensing and glyph coverage; and deterministic fallback for unsupported
  locales. Respect the player's language override, persist it, and verify
  boot, restart, and relaunch. Check full-width punctuation, Japanese line
  breaks, long European strings and RTL shaping/bidi if those locales ship.
  Pseudolocalization is for finding hardcoded text and layout overflow, not
  validating real CJK or RTL. Test actual packaged builds, default and
  minimum sizes, large text, and relevant keyboard/controller/touch paths.
- Keep a small record by market: release scope, native reviewer, store/build
  versions, price and creator hypotheses, dates, and results. Use Steamworks
  regional wishlist/sales reports, demo feedback and UTM links for distinct
  creator campaigns. UTM conversion data is not all visits or a causal test.
  Compare similar periods, note simultaneous festivals/coverage/price
  changes and small samples, then decide whether to expand, revise or defer.

## Rust / Macroquad implementation notes

- Keep keyed UTF-8 locale files in the game's assets (JSON fits the existing
  content workflow). Load through the existing asset path, validate keys
  against the default locale at startup or in a focused check, and expose a
  formatter to presentation code. Keep localized strings out of simulation
  IDs, serialized enums, and analytics payloads; preserve an offline default.
- Route caller-selected fonts through both UI measurement and rendering.
  Bundle fonts and catalogs in native and WASM exports, and check that text
  entry, wrapping, clipping and glyph coverage agree in the actual renderer.
  Verify CJK break rules explicitly. For a language that needs shaping or
  bidi, confirm that the chosen text stack supports both before promising it;
  a glyph-complete font alone is not sufficient. Prefer the existing toolkit
  path and add a dependency only for a demonstrated gap.

## References

Platform details checked 2026-12-05; recheck at submission. The practical
Japan examples adapt the developer notes supplied by Kalaith. Market
thresholds and genre tone are working hypotheses, not Steam requirements.

- [Steamworks: Regional Pricing Explorer](https://partner.steamgames.com/pricing/explorer) and [Pricing](https://partner.steamgames.com/doc/store/pricing)
- [Steamworks: Discounting rules, minimums and cooldowns](https://partner.steamgames.com/doc/marketing/discounts)
- [Steamworks: Localization and Languages](https://partner.steamgames.com/doc/store/localization) and [Demos](https://partner.steamgames.com/doc/store/application/demos)
- [Steamworks: Store Page Written Description](https://partner.steamgames.com/doc/store/page/description)
- [Steamworks: Regional Wishlists](https://partner.steamgames.com/doc/marketing/wishlist) and [UTM Analytics](https://partner.steamgames.com/doc/marketing/utm_analytics)
