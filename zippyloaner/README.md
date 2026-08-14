# ZippyLoaner — zippyloaner.com

Static marketing site for ZippyLoaner, a personal-loan connector (not a lender).
Pure HTML / CSS / vanilla JS. No framework, no build step, no backend.

Open `index.html` in a browser — every internal link is relative, so the site works
both from a local double-click and when deployed to a domain root.

---

## Structure

```
index.html                     landing page — self-contained (inline CSS + JS) + the ZP Form
how-it-works.html              \
rates-fees.html                 |
faq.html                        |  indexable content pages
about.html                      |
contact.html                   /
privacy-policy.html            \
terms-conditions.html           |
e-consent.html                  |
credit-authorization.html       |  legal + data pages (noindex, follow)
advertising-disclosure.html     |
california-privacy-notice.html  |
do-not-sell.html                |
unsubscribe.html               /
404.html
robots.txt  sitemap.xml
assets/css/site.css            shared stylesheet for every page except index.html
assets/js/site.js              header + mobile nav for interior pages
assets/js/forms.js             contact / unsubscribe / do-not-sell submit handler
assets/img/                    og.png, favicon.svg, favicon.ico, apple-touch-icon.png
```

**Why index.html inlines its CSS:** it is the landing page for paid and email traffic,
so it must paint without waiting on a second request. It carries its own copy of the
`:root` token block. The **colour** tokens are identical to `assets/css/site.css` — change
one, change both. A few type and spacing tokens are deliberately a step smaller in
`site.css`, because interior pages are reading pages rather than a landing page.

---

## ZP Form (ZeroParallel) — read before editing index.html

The live embed sits inside `div.form-mount` in the hero form card:

```html
<script src="https://cdn101.zeroparallel.com/form/run.php?p=DA44C05203DE4B40BE2C67FC26D19510"></script>
```

**Do not change the `src`, the `p=` id, or move it out of `.form-mount`.** No form logic
was written or replaced — the embed renders its own multi-step form and owns submission.

### The CSS overrides, and why each one exists

They live in the inline `<style>` in `index.html`, under `/* mount + ZeroParallel
normalisation */`. All are scoped to the two wrapper elements only — never `> *`, which
would break a multi-column field row on a later step.

| Rule | Reason |
|---|---|
| `#omForm-root { margin-top: 0 }` | the embed ships `margin-top: 50px` |
| `#omForm.omForm-wrapper { padding-top: 10px }` | the embed ships `padding-top: 48px` |
| `#omForm-root > div { min-height: 0 }` | the embed ships `min-height: 526px`, which renders a big empty box on step 1 |
| `max-width: none` on both wrappers | the embed caps itself at 320px and would float in the middle of the card |
| `font-family: var(--sans)` | the embed does not inherit the page font |
| `.om-navigation__next` colours | themed to the brand citron with an ink label |
| `input/select/textarea { font-size: 16px }` under `(pointer:coarse)` | iOS Safari zooms on focusing any control under 16px and never zooms back. Keyed to pointer type, not viewport width, so a phone in landscape and an iPad in portrait are covered too |

Measured against a local mock of the embed's DOM chain: the card starts at 467px instead
of ~790px, the banner-to-first-question gap is 24px instead of ~117px, and the card grows
467 → 554 → 597px as steps advance without clipping.

### The embed is parser-blocking — what that means

The supplied tag has no `async` or `defer`, so the browser stops parsing the page until
`run.php` answers. If that CDN is slow, nothing below the tag exists yet. Two mitigations
are in place, neither of which touches the tag:

- `<link rel="preconnect" href="https://cdn101.zeroparallel.com">` in `<head>`, so the
  TLS handshake is already done when the parser reaches the script.
- The `#formStall` panel is declared **before** the embed and its 14-second timer starts
  from an inline script in `<head>`. Declared after the embed — the obvious place — neither
  would exist during the exact stall they are meant to cover.

If ZeroParallel can supply an `async` loader, that removes the risk properly. Worth asking.

### Two things not to do

- **Never put `overflow: hidden` on `.formcard`.** It is a grid item, and `overflow`
  other than `visible` caps its automatic minimum size to 0 — taller steps get clipped.
  The banner rounds its own corners instead.
- **Avoid reloading a page carrying the live embed during development.** Each load fires
  roughly twenty third-party requests (session, fraud-scoring and fingerprinting pixels)
  against the live ZeroParallel account and pollutes its analytics. To work on the layout,
  strip the script tag into a throwaway copy first.

---

## Design system

Theme **"Slate & Citron"**. Tokens are defined once in `:root`.

| Token | Value | Use |
|---|---|---|
| `--ink` | `#12171B` | headings, primary button fill, CTA labels |
| `--body` | `#39434B` | body copy |
| `--muted` | `#59636B` | small print, captions |
| `--paper` | `#EBEEEC` | page field |
| `--card` | `#FFFFFF` | cards (1.17:1 against paper, so cards read as raised) |
| `--tint` | `#E1E7E2` | alternating section bands |
| `--line` | `#D2D8D3` | hairlines and dividers (decorative) |
| `--line-strong` | `#7C847E` | borders of actual controls — inputs, ghost buttons, the menu button. WCAG 1.4.11 wants 3:1 for these; the hairline grey only reaches 1.24:1 |
| `--slate` / `--slate-2` | `#141A1E` / `#20282D` | dark bands, footer, form banner |
| `--citron` | `#C9E01C` | the accent: CTA fill, step markers, rules, CTA band |
| `--olive` | `#55620C` | inline links and numerals (citron is unreadable on white) |
| `--on-dark` / `--on-dark-mut` | `#C3CCC7` / `#98A29C` | text on dark bands |

Type: **Sora** 600/700 for headings, **DM Sans** 400 for body and 500/600 for small
labels.

Both are **self-hosted** — `assets/fonts/sora-variable.woff2` (25 KB) and
`assets/fonts/dmsans-variable.woff2` (37 KB), one variable file each, preloaded in
every `<head>`. Nothing loads from a font CDN, so the pages render correctly opened
straight off disk from an extracted zip. Both `@font-face` blocks resolve
`../fonts/…`: style.css and site.css sit in the same folder, so the paths match.

`crossorigin` on those preloads is not optional. Fonts are fetched in CORS mode
even same-origin, and a preload without it downloads a second copy the page never
uses.

Only four weights are declared anywhere: 400, 500, 600, 700. Variable fonts will
happily render 800 or 900, so an off-brief weight is invisible in review — the
stylesheet previously carried 300/800/900. `scratchpad/weight_map.py` lists every
rule that sets a weight, with the family it resolves to.

**Body sizes were raised ~7.7% when DM Sans went in.** DM Sans has an x-height of
0.504 em against Inter's 0.546, so at identical rem values the page read about 8%
smaller — x-height, not em, is what the eye reads as text size. `body` is `1.045rem`
and `--t-lead` / `--t-sm` / `--t-fine` came up to match. Uppercase label tokens
(`--t-label`, `--t-xs`) rose by less, ~4%, because a line of caps is judged on
cap-height and there the two faces are close (0.728 vs 0.700). Heading tokens were
left alone — Sora's cap-height is 0.730, within a rounding error of Inter's, and the
hero headline still breaks over the same three lines. If you swap either font again,
re-measure with `scratchpad/xheight.py` before assuming the sizes still hold.

Sizes come from tokens, not one-offs: `--t-h1` `--t-h2` `--t-h3` (section sub-heads)
`--t-h4` (card and list-item titles) `--t-label` (small uppercase) `--t-fine` (fine
print) `--t-lead` `--t-sm` `--t-xs`.

Every foreground/background pair in use was checked and clears WCAG AA: the tightest is
`--muted` on `--tint` at 4.89:1. Citron is deliberately never used for text on a light
surface (1.48:1) — it is a fill and a marker only, always carrying `--ink` type at 12.2:1.

---

## The "Important disclosures" block

The required disclosures run to about 950px of small print, which was swallowing the
bottom of the landing page. They are now clamped to **five lines** behind a gradient fade,
with a **Read all disclosures** control that opens the full text in an on-page modal set
as de-emphasised fine print (13px, muted, compact uppercase sub-heads).

Three things about how it is built, so nobody breaks them by accident:

- **The full text stays in the page source.** It is only visually clamped, so crawlers and
  screen readers still get every word. The modal is populated from that same markup at
  click time — there is no second copy to drift out of sync.
- **The clamp is gated behind the `.js` class** set by the inline script in `<head>`. With
  JavaScript off the button cannot open anything, so the block simply renders unclamped
  (measured: 958px unclamped / 126px clamped, button hidden in the first case).
- **Links inside the clipped region get `tabindex="-1"`** once the clamp applies, otherwise
  a keyboard user could focus a link they cannot see. The modal's copy is taken *before*
  that happens, so its links stay properly reachable.

The dialog traps Tab, closes on Escape, backdrop click or the × button, locks body scroll,
and returns focus to the trigger. On phones it becomes a bottom sheet.

To change how much shows before the fade, edit one value:

```css
.js .disc-body{ --disc-lines: 5; }
```

---

## Invariants (the code no longer carries comments)

All comments were stripped from the shipped HTML, CSS and JS on request. These rules
used to be written beside the code they protect; they are now recorded only here. Each
one caused a real defect during the build.

- **Never put overflow:hidden on .formcard.** As a grid/flex item that caps its
  automatic minimum size to 0 and clips the embed's taller steps. The banner rounds its
  own corners instead.
- **Never set a min-height on the embed's own wrapper** (#omForm-root > div). It
  ships one of 526px, which is forced to 0; putting one back reintroduces a large dead
  gap. Card height comes from padding.
- **Do not alter the ZeroParallel <script src>, its p= id, or move it out of
  .form-mount.** It is a supplied embed and is parser-blocking, which is why
  #formStall and its 14s timer are declared *before* it.
- **ackdrop-filter must never go on .hd.** A filter makes the header a containing
  block for position:fixed children and traps the off-canvas drawer inside the 65px
  bar. The hero's blurred top band exists for that reason.
- **Relative url() in ssets/css/*.css resolves against the STYLESHEET, not the
  page** — so it is ../img/… and ../fonts/… there, but ssets/img/… would be
  correct from an inline block. Getting this wrong silently drops the hero photo.
- **prefers-reduced-motion must reset nimation-delay AND nimation-duration.**
  With only the duration reset, an infinite animation becomes a ~1000-loops-a-second
  strobe and delayed elements still pop in.
- **CSS gated behind .js needs the 
o-js → js handshake on every page template**,
  or the rule silently never applies. It once did nothing on 14 of 15 pages.
- **Marquee spacing must be margin-right per item, not container gap** — gap is
  not applied after the last item, so the two halves differ and the loop jumps.
- **display:contents renders no pseudo-elements.** .hero-copy uses it on phones, so
  its scrim lives on .hero-in::before.
- **The hero is copy-left / form-right on desktop, and form-FIRST once stacked
  (<=980).** The markup stays copy-then-form and the stacked layout flips it with
  `order: -1`, deliberately: the two layouts want opposite source orders and the
  source can only have one. Keeping the copy first in the markup keeps the `<h1>`
  ahead of the form card's `<h2>`, and the copy is text, so reordering it costs
  nothing in the tab sequence. Note `.hero-copy` is `display:contents` below 820px,
  so its CHILDREN are the grid items and the card must out-order kick/h1/lead at 0.
- **Pre-existing, not introduced by the reorder:** `.facts-rail` (tabindex=0) and
  `.hero-more` sit inside `.hero-copy` but are pushed below the card with
  `order: 2/3`, so on phones they are reached by Tab *before* the form they appear
  after. Fixing it properly means moving both out of `.hero-copy` to sit after the
  card in the markup, and giving the desktop grid explicit placement.
- **The hero scrim is left-weighted (`96deg`, .60 -> .16), because the copy is on the
  left.** It is not decorative — it is the only thing making white text readable on
  the photo, and the copy reflows while the photo does not. Moving the copy changes
  which part of the photo it sits on: when the hero was briefly centred with the form
  on top, this exact scrim left the lead at 4.44:1 against a 4.5 requirement. Always
  re-run `scratchpad/hero_contrast.py` at 390, 900 AND 1180 after touching the hero
  order, the photo or the scrim — there are now three scrims (base/desktop 96deg
  left-weighted, <=980 vertical, <=820 vertical and lighter) because one value that
  serves 900px over-darkens 390px — it samples the real pixels behind each text element, and
  `scratchpad/fix58_scrim_tune.py` will pick the lightest scrim that still clears AA
  with margin.

---

## Logo and icons

The brand mark is a rounded citron tile carrying a white slanted **Z**, dark speed bars
and a dark arrow curving up past it — built from the reference supplied by the client.
Everything is vector; the wordmark in the standalone logo files is real Sora outlines
converted to paths, so no font file is needed to open or render them. Regenerate them
with `scratchpad/logo_build_sora.py` if the display face changes again — the header
wordmark is live text and follows `--disp` on its own, but `og.png` does not.

The **site** mark is a reduced build: an ink Z plus the arrow, no speed bars. The full
mark (white Z, bars, gloss) is kept for the large presentation lockup only.

| Asset | What it carries | Why |
|---|---|---|
| header / drawer / footer | inline, 44px | see the contrast note below |
| `assets/img/favicon.svg` | same reduced mark | an SVG favicon is painted at 16–32px |
| `assets/img/favicon.ico` | same, 16/32/48/64/128 | five frames so Windows and older browsers pick cleanly |
| `assets/img/apple-touch-icon.png` | same, 180px, opaque | iOS applies its own mask, so this must not be transparent |
| `assets/img/og.png` | the wide lockup on slate, 1200×630 | social cards want the name, not the icon |

**The first version of this mark was unreadable, and the reason was measurable.** A
white Z on citron is **1.48:1**. WCAG asks 3:1 for a graphical object a user has to
recognise, so the letter was not faint — it was absent, and no amount of enlargement
would have fixed it. Five candidates were rendered at 56/44/36/24/16px and the one that
survives every size won: **ink Z at 12.17:1**, speed bars dropped (three 17-unit strokes
go sub-pixel below ~40px and were the main source of mud), art enlarged from 0.72 to
0.86 of the tile, and the mark itself grown 36px → 44px.

### The arrow

It is **navy `#172554`**, weight 26, with a 42-unit head — client-specified.

The colour choice here is a genuine bind, and this value resolves it one way rather than
splitting the difference: to read as a *different* colour from the near-black Z the arrow
wants to be light, but to stand out on the citron plate it wants to be dark.

| | vs plate | vs the Z | |
|---|---|---|---|
| `#FFFFFF` | 1.48:1 | 18.04:1 | vanishes on yellow |
| `#6B7671` | 3.18:1 | 3.83:1 | the previous grey — the balanced compromise |
| **`#172554`** | **9.91:1** | **1.23:1** | **current — very strong on the plate** |

Because it is close to the Z in *tone*, separation at large sizes comes from **hue**
(blue against neutral black), which works down to about 32px. At 16px — the smallest
favicon frame — the arrow and the Z merge into one dark shape. That is the accepted
trade for how strongly it reads on the tile everywhere else.

**The dark lockup keeps its own arrow (`#4A5359`).** `og.png` sits on a near-black panel
where `#172554` would measure about 1.2:1 and disappear. Same element, opposite
background, so it cannot carry the same value — change one and you must think about the
other separately.

### The arrow animates on load

The arrow draws itself left to right on every page load over **1.1s**, via
`stroke-dashoffset` on `.zl-tail`. The arrowhead (`.zl-head`) then **overshoots past
full size and settles back** — `scale(.45)` → `scale(1.5)` at 55% → `scale(1)`.

`transform-box:fill-box` on the head is load-bearing: without it a CSS transform on an
SVG path is measured from the SVG viewport origin rather than the shape, and the head
flies across the tile instead of scaling in place.

- The dash length is the **measured arc length** of the cubic (273 units, integrated by
  dense sampling), not a guess. A dasharray shorter than the path leaves a visible stub.
- It is gated behind `.js`, so with JavaScript off the arrow simply renders complete
  rather than being stuck hidden. **That gate is why every page needs the
  `<html class="no-js">` + swap-script handshake** — the generated pages did not have it
  and the animation silently never ran on 14 of the 15 pages, while still looking fine
  because the ungated state is the finished arrow. `build_pages.py` now emits it.
- The global `prefers-reduced-motion` block collapses the sequence to the finished
  state. It has to reset **`animation-delay` as well as `animation-duration`** — with
  only the duration reset, the arrowhead kept its 2.1s delay and still popped in, which
  is precisely the jolt the block exists to prevent. Verified by seeking the animation
  with the block inlined: reduced motion and the settled normal state produce an
  identical pixel count (`scratchpad/rm_check.py`).

Verifying this needs care: **`--virtual-time-budget` fast-forwards CSS animations to
their end state**, so sampling the page at increasing budgets returns identical
finished frames and looks like a broken animation. Seek it instead with a negative
`animation-delay` plus `animation-play-state:paused` — that is exact and needs no
timing (`scratchpad/anim_check2.py`).

Two things that were decided by measurement, not by eye:

- **Which mark goes where.** A legibility strip was rendered at 180 / 64 / 48 / 32 / 16px
  for both builds. The full mark holds to about 48px and collapses at 16; the Z-only
  build is clean at every size. Hence the split in the table above. If you change the
  mark, re-render that strip before shipping — judging an icon at 512px tells you nothing.
- **`favicon.ico` frame count.** PIL's ICO writer *downsamples the base image* and will
  not scale up, so passing the 16px render as the base silently produced a one-frame
  icon. It is now rendered once at 256 and downsampled.

The header, drawer and footer all inline the full tile (`<svg class="mark" viewBox="0 0
512 512">`). `build_pages.py` lifts that mark straight out of `index.html`, so the two
can never drift — but note its regex is deliberately viewBox-agnostic
(`<svg class="mark"[^>]*>`); pinning it to a viewBox is what broke it last time.

The strapline is **"Fast request. Better offers."**, taken from the supplied logo. It
replaced the old "Ask for up to $X" line in all three places (header, drawer, footer)
and on all 15 pages, which also retired a mismatch where `index.html`'s header read
$5,000 while everything else read $20,000. The $20,000 figure still appears where it
belongs — the disclosures, the FAQ and rates-fees — sourced from production.

The wordmark is set lowercase with both halves at the same weight and size, matching the
logo. That is done with `text-transform`, so the DOM text stays `ZippyLoaner` and the
accessible name, copy-paste text and SEO are unaffected.

---

## The header on phones (≤820px)

At the top of the page the header is deliberately **not a bar**: no fill, no hairline and
no hamburger — just the brand lockup sitting on the hero. The fill, the hairline and the
menu button all arrive together the moment `.stuck` lands (`scrollY > 8`), so the header
only asserts itself once it has content to sit over. Above 820px nothing changed.

Two pieces make that work, and both are load-bearing:

- **The page head runs up behind the header.** `.hd` is `position:sticky`, so it still
  occupies 65px of normal flow (`--hd` is 64px at ≤980px, plus a 1px bottom border). That
  pushed `.hero` — and the citron wash painted by `.hero::before`, which covers the
  *padding* box — down to start at the header's bottom edge, and that edge read as a
  visible seam. Both `.hero` (landing) and `.phead` (interior pages, same wash on
  `.phead::before`) are pulled up by the header height and padded back by the same amount:

  ```css
  .hero{margin-top:calc(-1 * (var(--hd) + 1px));padding-top:calc(var(--hd) + 1px)}
  ```

  Net layout shift is zero — measured, content still starts at exactly the same y. If you
  change `--hd`, both rules follow automatically. `.phead`'s version adds the header height
  to its existing `clamp(40px,4.6vw,66px)`; if that clamp ever changes in the base rule,
  change it in the override too. 404.html's `.nf` section carries no wash, so it is
  deliberately left alone.

- **The menu button is hidden, not removed.** `opacity:0` + `pointer-events:none` +
  `scale(.88)`, revealed by `.hd.stuck .menu-btn` *or* `.menu-btn:focus-visible`. The
  `:focus-visible` half is the keyboard escape hatch: the button keeps its place in the tab
  order while invisible and shows itself the moment it is focused, so a keyboard user at
  the top of the page is never stranded without a menu.

The scroll handler (inline in `index.html`, and `assets/js/site.js` for the interior pages
— **keep the two in sync**) also forces `.stuck` on a page too short to scroll, because a
page that never scrolls would otherwise never show its menu button at all.

One consequence worth knowing: with the header transparent, the lockup now sits on the
citron wash rather than flat `--paper`. Measured against the darkest point of that wash it
still clears AA — wordmark 14.87:1, "Loaner" 5.51:1, strapline 5.06:1 — and the menu
button's border reaches 3.17:1 against the 3:1 that WCAG 1.4.11 asks for, which is the
tightest margin in the palette. `scratchpad/contrast.py` checks all four on every run.

---

## Internal links open in a modal

Every same-origin `.html` link — nav, footer, body copy, aside cards — opens the target
page in an on-page dialog instead of navigating away, so a visitor reading the legal
pages is always one Close away from the request form. `assets/js/modal.js` does this on
all 15 pages; 26 of the 36 links on the landing page are intercepted.

The injected page content is deliberately **de-emphasised**: 13px muted body (against
14.8px on the page), small uppercase section headings, fine-print tables and notes. It is
reference material, not page copy.

Four things that are load-bearing — please do not "simplify" them away:

- **Links keep their real `href`.** This is interception only, so every page stays a real,
  crawlable, shareable URL and works with JavaScript off.
- **It falls through to normal navigation** on `file://`, on a fetch failure, on a 404, and
  on any modified click (new tab, middle click). You review this build by extracting the
  zip and double-clicking `index.html`, where `fetch()` cannot read sibling files — that
  path has to keep working, and it does.
- **`pushState` writes the CURRENT url back, not the target's.** The ZeroParallel embed
  reads tracking params out of `location.search`; replacing the URL would drop attribution
  for the rest of the session. Back simply closes the dialog.
- **`index.html` is never intercepted** — the logo and every "Start my request" CTA have to
  actually go home.

Pages carrying a form (contact, unsubscribe, do-not-sell) have it replaced in the modal by
a line pointing at the full page, rather than shipping a second half-working copy.

Desktop is a centred dialog; phones get a bottom sheet.

---

## Contact / unsubscribe / do-not-sell forms

Three small forms use `assets/js/forms.js`. **They are not wired to a backend**, because
none was specified. Set one constant to activate them:

```js
var ENDPOINT = '';   // -> a URL that accepts a JSON POST
```

Body is `{ form: <form id>, ...fields }`; any 2xx is treated as success.

**Until `ENDPOINT` is set, each submit button ships `disabled`** and a note in its place
points to the published phone number and postal address. `forms.js` enables the button and
hides that note the moment an endpoint exists — nothing else needs changing.

That was a deliberate call. An enabled button that silently cannot deliver is worse than
no button, and two of these three forms are statutory opt-out routes (CCPA "do not sell",
and email unsubscribe) where a request that goes nowhere is a compliance problem, not just
a UX one. Shipping them disabled keeps the published phone and postal address as the
working channel, which is accurate today.

The loan request form is the ZP embed and has nothing to do with this file.

---

## Content sourcing

Every factual claim on the site traces to something the business already publishes:
the registered address `60 Chelsea Corners #2012, Chelsea, AL 35043`, the phone number
`(251) 281-0020`, the "not a lender / for-profit advertising network paid referral fees"
positioning, the "not all lenders can provide up to $20,000" caveat, the tribal-lender
and credit-bureau disclosures, and the anti-spam policy. The regulatory disclosure block
at the foot of the landing page is reproduced verbatim.

Nothing is asserted about funding times, approval rates, partner counts, customer
numbers, APR ranges or ratings, because none of those are known. There are no
testimonials, review scores, certifications or awards anywhere in the build — all of
which would have to be invented.

---

## Open items for the client

1. **`params_store.js`** — sibling sites in this portfolio also load
   `https://cdn101.zeroparallel.com/resource/global/js/params_store.js` in `<head>`,
   which captures URL sub-ids for attribution. Only the `run.php` tag was supplied here,
   so only that was added. Say the word and it is a one-line addition.
2. **No public email address.** The business publishes none, so the site uses the phone
   number and postal address instead of inventing a support mailbox. Provide one and it
   can go into the footer, the contact page and every legal page.
3. **Legal pages** are drafted to standard practice for this business model and are
   consistent with the disclosures already published. They have not been reviewed by
   counsel — have your attorney read them before launch. One clause needs a decision
   rather than a review: the governing-law paragraph in `terms-conditions.html` says
   "the state in which the operator of this website is established" because the actual
   state of incorporation was never supplied. Name it.
4. **Wire the three data forms**, or leave them disabled. See the section above — the
   CCPA opt-out and unsubscribe routes currently run through the phone number and postal
   address, which is honest but manual.
5. **NEXT button colour.** Themed to the brand citron for cohesion rather than the
   `#10b981` green used on some sibling sites. One value in the
   `.om-navigation__next` rule changes it.
6. **One image slot** is open. The "Built for the week that didn't go to plan" section
   currently shows a designed brand plate rather than a dashed placeholder, so the page
   reads as finished either way. To use a photograph instead, drop a 4:5 image at
   `assets/img/moment.webp` and replace the `div.plate` with the `<img>` shown in the
   comment beside it — `.split-art img` already crops it to the same frame.
7. **Brand name** is set as one word, *ZippyLoaner*, per the brief. The current production
   site writes it as two words, *Zippy Loaner*. Worth settling before launch.

---

## Local preview

```bash
python -m http.server 8177
```
