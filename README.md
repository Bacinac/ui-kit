# ui-kit

The interface every product shares — the OPUS modules, DIDA and BABA — with no
brand of its own.

## Why this exists

A button is a button in every product, and a dialog, a toast and a request
helper are the same thing wherever they are drawn. Forked, they drift by
construction: in OPUS alone the same button had been drawn sixteen ways and a
request helper written three ways that disagreed about what a failure is. So
what a person touches lives here once, and a primitive missing from the kit is
made here, never improvised in a product.

What differs between products is their brand — the palette, the marks, the
door a person signs in through — and that stays with each product's own layer
(`opus-ui` for OPUS). The frame around a page is not brand: a product hands
the kit's `Frame` its mark and its sections, and every product is walked the
same way.

## What is in it

Ground
- `tokens.css` — shape, type scale, the one face (`--font-sans`, which a
  Tailwind product takes through its own utilities), what is laid over a
  picture, shadows. The palette is not here: the product defines it
  (below). Text sizes `--fs-2xs` … `--fs-2xl` and no other, none below
  12px (`--fs-2xs` is `--fs-xs`). `--tap` is what a control is hit by: 2rem
  with a pointer, 2.75rem on a phone-wide or touched screen; every kit control
  grows its own box to it
- `base.css` — document defaults: body, links, fields (what is typed into —
  not sliders, tick boxes or pickers), tables, `.fields`, `.action-row`, `.muted`,
  and `.tap` for a link or disclosure a page draws as words
- `names.mjs` — every button, link and clicked element has a name a screen
  reader can say: words on its face, or `aria-label` (`label` on `Button`)
  when the face is a sign. A surface drawn on with the pointer says
  `role="presentation"` instead. Every product's check runs it over its `src`
  With `--controls` it also refuses a `select` or an `input` written out by
  hand outside the kit, naming the kit control that is it; a slider, a file,
  a colour and a hidden field have none and pass. A product turns the flag on
  once its pages are swept
- `type.mjs` — every size of text is one of the seven steps: a size written
  out below 2rem, or Tailwind's in-between `text-sm`/`base`/`lg`/`3xl`, fails.
  Every product's check runs it over its `src`
- `linkcard.mjs` — the card a shared link to a public demo shows: title,
  description and the product's picture (its `social-preview.png`), written
  into the built `index.html`, the only thing a link reader sees of a
  single-page app. Every product's demo build runs it

Frame
- `Frame` — the frame every page stands in: a sidebar with the product's mark
  (`brand`, an image the frame sizes and centres in a band as tall as the top
  bar), its `sections` in groups and the `Signature`; a top bar with what
  only the product says on every page (`bar`) and the account menu; on a phone
  the top bar names where you are, in the sidebar's word, and a bottom bar of the sections named in `tabs` (four, or five when one would be
  left over) and a sheet for the rest. A product that names every page passes
  its name as `title`: the top bar then says it instead, as the page's `h1`
  (on a wide screen only for a screen reader). The page scrolls, not a box inside it.
  It says its top bar's height as `--shell-header`, measures its bottom bar into
  `--shell-bar-h`, says its top padding as `--shell-main-top`, and gives a page
  that fills the screen instead of scrolling the height it has as `--frame-room`
- `PageActions` — what a page offers to do. The frame draws it at the right
  of its top bar, the same on every page, so a page's content begins at the
  same height whether it has actions or not; on a phone it is behind one
  button. Never a row of buttons of the page's own. A surface without the
  frame (a television, a wall) gets it where the page put it
- `PageHead` — a page's counted facts and ways in, never its name or actions
  (the frame lights where you are, and on a phone says it), pinned under the
  header. It reads the header's height from `--shell-header` and the frame's top
  padding from `--shell-main-top`, and writes its own height to `--page-head`
- `Heading` — what introduces a block within a page
- `Dialog` — a window over the page: heading, way out, Escape, and the keyboard
  kept inside it
- `Dialogs` with `dialog` (`dialogs.svelte.ts`) — a question put to the person:
  `await dialog.confirm(…)` / `dialog.alert(…)`, drawn by the one `<Dialogs />`
  the product mounts in its frame

Help
- `help.ts` — a product's articles, kept the same way in every product: one
  directory holding `index.json` (every article's slug, group, the pages it
  explains, and its title and summary in both languages) and a body per
  language, `<slug>.hr.md` and `<slug>.en.md`, in a small markdown
  (`renderMarkdown`). The product builds one `Help` from the index and an eager
  `import.meta.glob` of the bodies, and hands it to the `Frame`, whose top bar
  then carries a "?" that opens the article of the page you are on, or the index.
  A product of several apps, each its own origin (OPUS), names an article's
  pages per app and tells `Help` which app is asking
- `HelpIndex`, `HelpPage` — the two pages `/help` and `/help/[slug]` put up;
  `HelpPage` takes `after`, for what a product adds under an article
- `Hint` — the "?" beside a control: one line from the product's words and the
  way into an article
- `articles.mjs` — every article whole in both languages, every link between
  them, every Hint and every page an article names real. Every product's check
  runs it over its help directory and its `src`; a product of several apps
  names each, with the source of the one checking (`library=src downloads
  player`)

Controls
- `Button` (`tone`, `size="small"`, `href`, `square` for a sign with a `label`), `ArmedButton` — the one confirm for
  what does not come back
- `Picks` — the one row of choices, one or many. A choice of one never
  breaks into two rows: where it does not fit it says each pick's `short`,
  then as much of the word as there is room for. A set of many is a list and
  wraps
- `Input` — the one box that is typed into (`type`, `chars` or `wide`), named
  by `label` when no label stands over it; `onchange` for a box that acts
  without a Save, `onblur` for one that acts when left, `list` for a
  `datalist` of suggestions, `focus` for one opened by a click to edit
- `Select` — one of a list too long for `Picks`, over the browser's own
  select: `options` already worded and ordered, `placeholder` or `none`,
  `onchange`
- `Field` — a labelled control: its own `Input` (`value`, `type`), or a label
  and hint around a control handed to it
- `OpenForm` — a form that is a button until it is wanted: the fields in one
  row, Save at the end of it (open only when `dirty` and not `blocked`),
  Cancel and Escape; it closes unless `onsave` answers `false`
- `SaveButton` — the one Save: open only when `dirty` and not `saving`;
  `SaveBar` carries it at the foot of a settings form
- `Toggle` — on or off, for what takes effect the moment it is flipped
- `Tabs`, `SearchBox`, `SettingField`, `Chips`, `SaveBar`
- `Row` — one thing in a list, on one line: `name`, its `state`, the one
  `value` touched often, a `menu` for the rest; what is set once is inside
  and opens when the line is pressed
- `State` — the mark a row hangs its state on, in one vocabulary: nothing
  when the thing works, `active` (the accent, or the thing's own `color`),
  `attention` with a word (`--warn`), `fault` with its reason (`--danger`),
  `off` for what is expected to be away (`--faint` if the product has one,
  else `--muted`)
- `Menu` — what is done to a row seldom, behind one mark. An item marked
  `danger` is drawn like the others until pressed, then asks once in red
- `Pairs` — label and value side by side, for what is known about a thing
- `Card` — the surface a panel sits on; one that folds (`collapsible`) is
  folded until `open` says otherwise
- `Tag` — the pill a list hangs a fact or a state on (`tone`, `onpicture`,
  `dashed`), or a kind of thing (`kind`, painted by the palette's
  `--kind-<name>`)
- `Notice`, `Progress`, `Meter`, `Stats`, `Letters`, `Icon`, `Toasts`
- `NewVersion` — the bar a tab running an older build shows, with the way to
  reload it
- `About` — the page that says what the product is, who made it and which
  build the tab runs; the product hands over its mark (`brand`, sized by the
  page like the frame sizes it), its words and
  its `VersionWatch`'s `booted`
- `Signature` — the line at the foot of a frame: the maker, the build, the way
  to `/about`. Who the maker is lives once, in `maker.ts`
- `AiProviderCard` — one AI provider's key and a model per role, over
  home-core's `/ai` routes: the product hands over its `roles` (worded by it)
  and `call`, its own JSON request; each role offers only the live models that
  can do it; Test pings every chosen model, Remove deletes the key.
  `AI_PROVIDERS` holds each provider's name and where its keys are issued

Behaviour
- `layers.ts` — overlay ownership and one dismissal of the top layer. A product's
  native Back handler calls `dismissLayer()` before its page navigation.
- `http.ts` — `request()`: the one way a page asks its backend. A refusal is a
  toast with the backend's detail, a server that does not answer is said, a 204
  is a success, `on` handles the statuses a call expects, `failed` says it on the
  page instead, `Latest` keeps a superseded answer off the screen,
  `onUnauthorized` lets the product show its door on a 401. `json()` builds a
  JSON body. Under it, for a product whose client throws: `send()` (a deadline
  of three minutes, `TRANSFER_MS` for a whole file, a server that is slow told
  apart from one that is gone) and `refusal()`, the `ApiError` a refused answer
  means
- `version.svelte.ts` — `VersionWatch`: which build the tab runs, whether the
  server serves a newer one, a reload once nobody is using the tab, and after a
  reload the build it now runs. The product hands it the call that reads its
  `/version` and starts it once from its frame with `watch()`; `holdWhile()`
  adds what only the product can tell keeps the tab in use, and `held` says so
- `settings.svelte.ts` — `SettingsDraft`: what is stored, the draft over it,
  `dirty`, and a save that sends only what changed
- `i18n.svelte.ts` — the runtime, `registerModule()`, `i18n.extend()` for the
  words a server hands over after the boot (what an installation added says),
  and the formatters every
  number, size, date and length on a screen goes through: `formatNumber`,
  `formatBytes`, `formatDate`, `formatDateTime`, `formatTime`, `formatRuntime`,
  `duration`, `plural`
- `theme.svelte.ts` (light, dark, system — the `.dark` class on the document),
  `toasts.svelte.ts`, `lang.ts` (`withLang`), `css.ts` (`cssUrl`), `layers.ts`,
  `stored.ts`, `letters.ts`, `settle.ts`, `hold.ts` (`use:hold` — what a line
  offers on a long press or a right click)
- `words/` — the words these components say, in Croatian and English, and
  `check.mjs`, the checker every product runs its own catalogues through

## The palette a product brings

A product defines, for light in `:root` and for dark in `.dark`: `--bg`,
`--surface`, `--surface-2`, `--border`, `--text`, `--muted`, `--accent`, `--ok`,
`--warn`, `--danger`, and one `--kind-<name>` for every kind its tags paint.
Nothing in the kit falls back to a colour of its own, so a palette that forgets
one shows it at once. A product may add names of its own beside them — a
fainter text, the colour written on the accent — the kit paints only with these.

Density is the product's too: `--field-pad` and `--field-fs` size every field
and every row of `Picks`. Unset, a field takes the reading size a television
wants and `Picks` the size of the text around them; a product dense with
settings sets both in its `:root`.

## How a product consumes it

Checked out as a git submodule at `src/lib/kit` of the product's frontend, so
Vite compiles it as ordinary source: no registry, no network at build time, and
the deploy carries it like any other file. The pinned submodule commit is the
version. There is no standalone clone: change it inside one product's
submodule, commit and push there, then bump the pointer in every product.

`src/app.css`:

```css
@import './lib/kit/tokens.css';
@import './<the product's palette>.css';
@import './lib/kit/base.css';
```

A product on Tailwind imports `base.css` into `layer(base)`, so a utility on an
element still has the last word over a document default, and maps its own
colour utilities onto the palette with `@theme inline`.

The product's words, registered once before anything renders, with the words
of any package it is built on beneath them:

```ts
import { registerModule, type Word } from '$lib/kit';

export const t = registerModule({ hr, en }, [/* a package's { hr, en } */]);
```

## The contract with a product's words

The words a kit component says are the kit's (`words/hr.ts`, `words/en.ts`).
A package above the kit says its own, and a product carries only what it alone
knows. A layer that says a word already said beneath it fails at boot. The
catalogues are one word per line, Croatian first, English in the same order,
and `words/check.mjs` — given the product's families and the directories of the
packages it is built on — holds them to that. `src` names the frontend's source
under the repository (`frontend/src` unless said), and `named` lists the words a
server hands over whole, each with where they are read from.

## Licence

[PolyForm Noncommercial 1.0.0](LICENSE.md) — free for personal and
noncommercial use; a commercial licence on request. Outside contributions
(pull requests) are not taken. Required Notice: Copyright (c) 2026 Ivo Bošković.
