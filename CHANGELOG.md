# Changelog

All notable changes to `changelui` are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]
### Dashboard
- Templates area (`#/templates`): eight copy-only page sections built from library items
  (hero-spotlight, hero-product, hero-code, bento-features, pricing-toggle, testimonial-wall,
  logo-cloud, faq) with live poster thumbnails, a width switch (full, 1280, 768, 375), a theme
  preset picker, the list of items used and copyable source. Not part of the npm package.
- Eight more templates: cta-banner, waitlist, navbar-shrink, footer-mega, changelog, auth-card,
  dashboard-shell and not-found, with new gallery groups (Navigation, Conversion, Content,
  Account, App, Pages).
- Template gallery cards use a stretched link, so live thumbnails no longer nest links inside the
  card link (fixes a hydration warning).
- Opt-in PostHog analytics (EU Cloud), off unless `VITE_POSTHOG_KEY` is set: a consent banner with
  Accept and Decline, cookieless anonymous statistics without consent, and autocapture, heatmaps
  and masked session replay only after Accept. Do Not Track and Global Privacy Control are
  respected. A new privacy page (`#/docs/privacy`) lists what is collected and lets visitors change
  or withdraw their choice. Not part of the npm package.
- `npm run analytics:report` writes a PostHog insights report (`analytics/insights-YYYY-MM-DD.md`,
  gitignored) with ranked improvement suggestions.
- Developer's Pick (`#/picks`): a curated showcase of every text effect, motion effect and
  background plus five showpiece charts, with featured hero tiles, live previews (paused for
  reduced motion), category filter chips and a Surprise me button. Linked from the sidebar, the
  command palette and a home teaser. Anonymous events `devs_pick_card_clicked`,
  `devs_pick_filter_changed` and `devs_pick_surprise_clicked`, and a Developer's Pick section in
  the insights report.
- A crashing demo now shows an error with a Retry button inside its stage (DemoErrorBoundary)
  instead of blanking the whole dashboard.
### Fixed
- Order receipt template: the change-or-cancel bar wrapped the Countdown (a `<div>` root) in a `<p>`, which React reported as invalid nesting and a hydration risk; it is a `<div>` now.
- Cartesian charts (LineChart, AreaChart, BarChart and the other `Chart` presets): a chart mounted away from the viewport now renders its final marks at once and replays its entrance as it scrolls in, so print, full-page captures and charts peeking in at the bottom edge never show empty axes (the trading desk RSI pane and the product analytics retention curve were blank). A chart already on screen when first seen stays still instead of flashing.
- Charts: a data or size jump (a resize, animation off, a new point count) now reaches the drawn path in the same render. Before, a line drawn before the first measure could stay at its initial width.
- SaaS metrics template: the Plan mix radial names every ring with its value in a legend list instead of crowded ring-start labels that skipped the inner ring.
- AnimatedBeam and ProximityGlow measure correctly inside a CSS-scaled ancestor (a zoomed preview).
- Dashboard: every item preview starts at the top of the stage instead of being centered with a large
  gap above tall demos.


- RollingNumber: digits, separators and prefix/suffix now share one text baseline at rest and while
  rolling (the digit wheels used `overflow: hidden`, which moved their baseline to the bottom edge).
- CardStack: the cards behind the top one now peek out below it (scaled 0.94 / 0.88 from the
  bottom edge, 10px apart, slightly dimmed) for every `visible` value.
- Dashboard: the ReactionButton Count slider (0..500) now matches its value.
- FlipCounter: glyphs sit fully inside their tiles with inner padding at every size and variant.
- Dashboard: the RetroGrid "Press start" subtitle is readable on the sun.
- MorphChart: bars, tiles and waffle runs rest with flat tops and square corners
  (`resamplePolygon` gains a `keepVertices` option).
- BarRace: every key gets its own color, also past the 8 palette tokens, and keeps it as ranks change.
- NetworkGraph: the default view fits the settled graph; nodes stay at least 6px and labels 11px on screen.
- GanttChart: header labels shorten to fit their spans and never overlap at any scale or zoom.
- WeekScheduler: events stay readable in narrow days. Overlaps cascade with a 14px inset and a 72px
  minimum width once side-by-side columns would drop under 110px, titles lead and wrap while the time
  line shows only where it fits, a hover / focus card shows the full details, and the first event in
  range starts fully in view. New `days={3}` and `days={1}` short ranges for small screens.

### Changed

- WordRotate: new `sizing` prop. The default `"widest"` reserves the longest word's width, so surrounding text no longer reflows or changes height while words rotate. Use `sizing="auto"` for the previous width-animating behaviour.

### Added
- InkWriteText: handwritten words where a pen nib leads, each letter's outline is drawn in ink and then filled, sized in em and read as plain text.
- TypeSpecimen: type specimen card with an inspectable big glyph and code point, editable sample, weight picks and slider, keyboard glyph grid and copy-CSS.
- BoardingPass: boarding pass with airport codes, a flight-progress arc, status pill, gate details and a scan mode with a large black-on-white barcode.
- ClayButton: claymorphism button that lifts on hover and squishes on press, with tones, three sizes and a width-keeping loading state.
- ReceiptPrinter: receipt that feeds out of a printer slot in motor-like steps with a torn edge, real text throughout and onPrinted.
- GinghamPattern: gingham, tartan or windowpane weave from layered CSS gradients in theme colors, with bias cut and drift.
- GradientBlinds: a gradient sliced into lit and shaded slats that turn in a slow wave, vertical or horizontal.
- SpiralChart: time series on a spiral, one turn per period, so the same weekday or month lines up on a spoke; keys jump a turn.
- PictogramChart: isotype rows with a partial last icon, or a fixed set of icons filled to a share (3 in 10).
- Brand kit template: brand guidelines page with copyable swatches, type specimen, clay buttons, patterns, audience pictogram and a printed download receipt.
- FloatingLabelInput: text field with a real label inside that floats on focus or value, autofill support, help and error text, an icon and a clear button that keeps onChange working.
- WeekdayPicker: days-of-week toggles with Weekdays / Weekends / Every day shortcuts, a plain-language summary, any week start, locale day names and arrow-key navigation.
- UnitInput: number field with a unit switch (length, weight, temperature, distance or custom) that converts the typed value, returns one base unit and hints the other unit.
- ProfileCard: person card with cover, avatar presence, role, local time with the offset from yours, stats, actions and a same-shape loading skeleton.
- LikertScale: survey grid of statements against an agree scale with native radio rows, responsive column headers, row checks and an answered count.
- SocialProof: overlapping faces with a +N bubble, a "12,400+ teams" line and an optional partial-star rating, read as one sentence.
- CharCounter: grapheme-aware character limit ring or "120 / 280" counter that warns near the limit and announces only at milestones.
- ToggleTile: quick-settings tile with icon, state line, tone fill, a pending state for slow changes and a separate details chevron.
- IntroCarousel: first-run welcome slides with progress segments, Back / Next / Skip, a final call to action, swipe and arrow keys.
- MeetingCard: next-meeting card with a live status line, progress while live, attendees and a Join button that turns primary just before the start.
- RansomText: ransom-note lettering with every letter on its own paper in mixed fonts, cases and tilts, seeded, readable contrast pairs and read as plain text.
- StrikeSwap: a hand-drawn strike through old text, then the new text after it or scribbled above, using real del and ins with spoken "was" and "now".
- ExplodedLayers: design-tool exploded view that tilts a composition into 3D and separates its layers, with a pressed toggle and a layer list that lifts each layer on focus.
- InstantPhoto: instant photo that develops from a dark haze, with shake-to-hurry by click or Enter, alt text and progress in its name, and a developed announcement.
- VinylPlayer: album card whose record slides out and spins while playing, with a tonearm, a real play button, an optional seek bar and a playing status.
- CloudDrift: seeded clouds at three depths drifting across a day, dawn or dusk sky, wrapping forever and holding still under reduced motion.
- TerrazzoPattern: seamless terrazzo backdrop of seeded stone chips in theme colors, mostly small with a few large, pure SVG.
- ButterflyChart: two groups compared row by row from a center label column, with dashed ghosts of the other side, share-of-total mode, keyboard walk and a data table.
- QuadrantChart: 2x2 prioritization matrix with named, tinted quadrants and counts, keyboard walk, and draggable points with a Shift + arrow alternative.
- Portfolio template: designer one-pager with a cloudy hero, filterable case studies with an exploded layer view, developing photos, a record player, launch prices and a validated contact form.
- Toggletip: click-to-open info explainer for labels and settings with a title, rich text and a Learn more action; works on touch and with screen readers.
- TruncateMiddle: middle truncation for file names, paths and IDs that fits the width, keeps the extension and gives screen readers, hover and copy the full text.
- MatchHighlight: search-result highlighting for every typed word, accent- and case-insensitive, with merged overlaps and a highlighter sweep.
- IndexScrubber: A-Z section index for long lists with drag scrubbing, a letter bubble, arrow keys, type-to-jump and skipped empty sections.
- AssigneePicker: avatar trigger with a searchable people list, Assign to me, suggested people, presence dots and Unassigned.
- AvatarUpload: profile photo picker with click, drop and paste, instant preview, clear type and size errors, a progress ring and initials fallback.
- PriceTag: price display with small currency and cents, struck-through old price with a saving badge, period and unit, Free at zero and one spoken sentence.
- CountBadge: notification count for icons and avatars, capped at 99+, hidden at zero, optional dot, and a bump when the number rises.
- DateTile: calendar-leaf date for event lists with ranges, weekday, a today dot and dimmed past dates in a real time element.
- UpgradeCard: sidebar plan nudge with a usage meter that warms at 80% and 100%, a trial countdown and a dismiss that snoozes for a week.
- NavigationRail: tablet and desktop side rail with a sliding active pill, badges, a primary action slot and an expand-to-labels menu button.
- TreeSelect: dropdown tree picker with search that keeps paths and highlights matches, cascading checks with mixed parents and grouped chips.
- Watermark: repeating diagonal text over previews that follows the theme, prints, never blocks clicks and gives screen readers one note.
- ResendCode: "Didn't get a code?" line with a countdown and draining bar, sending, retryable error, attempt limit and live announcements.
- ConversationList: messaging inbox column with presence, unread counts, pinned and muted chats, receipts, a typing line, search and skeletons.
- IntegrationCard: app-marketplace tile with a permissions disclosure, connecting, connected-as, an inline disconnect check and retry.
- FileTypeIcon: file badge that reads an extension, file name or MIME type, with a family glyph and color and an unknown-type fallback.
- ProgressCircle: ring or half-gauge progress that springs to values, spins when indeterminate and turns into a check at 100%.
- CollapsingHeader: large title that hands off to a compact sticky bar title as you scroll, with one real heading.
- PageDots: carousel pagination whose active dot stretches into a pill, with a sliding window for long sets and an autoplay fill.
- StretchText: poster headline that fits its container's width on one line, rises in letter by letter and stretches near the pointer.
- HandAnnotation: hand-drawn underline, circle, box, highlight, strike, cross or brackets that draw themselves around inline text.
- FloatingReactions: live-stream reaction buttons whose taps float emoji up, with counts, a combo badge and incoming reactions.
- SelectionFrame: design-tool selection with layer tag, corner handles, a live size badge and pointer or keyboard resizing.
- CommentPins: review comments pinned onto any canvas with a composer, thread cards, resolve, reopen and delete.
- RetroSunburst: slowly turning retro rays from an edge or the center, with a glowing sun and an edge fade.
- MemphisPattern: seeded Memphis-style squiggles, zigzags, rings, triangles and dots in theme colors with a gentle bob.
- LollipopChart: ranked lollipop chart with an average, median or target line, below-line coloring, highlights and keyboard walk.
- RoseChart: Nightingale rose chart with area-true wedges, a center readout and keyboard walk.
- Template event-landing: conference page with countdown, filterable agenda and My schedule, speakers and ticket tiers.
- ShapeDivider: wave, curve, tilt, zigzag, torn, peaks and arrow section edges that fill with the next section's color, with layers and an optional drift.
- FlutedGlass: reeded-glass backdrop with drifting color blobs behind frosted ribs that each catch a highlight and shadow.
- SuccessCheck: self-drawing result icon (success, error, warning, info, loading) with a burst on success and a polite status announcement.
- CrtScreen: retro CRT wrapper with scanlines, vignette, phosphor tint and glow, flicker and a power on/off sweep around real content.
- BookCover: CSS 3D book with cover, spine and page block that turns toward you on hover or focus, as one accessible link.
- EchoText: poster-style echo type whose outlined or fading copies fan out on entrance and spread on hover or focus.
- SlicedText: display type cut along a line whose halves lock together on entrance and shear apart on hover or focus.
- MarimekkoChart: mosaic chart (width is group size, height is mix) with keyboard walk, tooltip, series spotlight and a data table.
- RetroWindow: desktop-style window with classic or platinum chrome, minimize, maximize, close, status bar and pointer or keyboard dragging.
- Template link-in-bio: creator profile page with pinned and grouped links, copy-link sharing, an accent switcher and a newsletter signup.
- ActionSheet: bottom action sheet with Cancel focused first, arrow-key navigation and optional press-twice destructive actions.
- ReadMore: clamped text whose Read more toggle only appears when the text overflows, with a faded last line.
- SocialSignIn: provider buttons with a Last used badge, per-provider pending state and inline retryable errors.
- PageHeader: breadcrumbs that become a Back link on phones, title, status, actions, tabs with counts and a sticky condensed mode.
- SettingsList: grouped settings rows with icon tiles, switches, values and search across groups with synonyms.
- RecentSearches: search combobox that remembers recent searches, with remove, clear all, suggestions and localStorage.
- ExtendedFab: floating action button whose label tucks away on scroll down and returns on scroll up or focus.
- RenameDialog: rename dialog that preselects the base name and catches duplicates, illegal characters and extension changes.
- TableOfContents: On this page scroll-spy navigation with sticky-header offset, focus on jump and reading progress.
- BadgeGroup: announcement pill with a tag and message as a link or button, six tones and an optional dismiss.
- DitherBackground: ordered (Bayer) dither of a slow wave field in one token color, with pixel size, pattern and density.
- SilkThreads: canvas background of hairline threads that ripple like silk and part around the pointer.
- GlassIcons: icon tiles with a colored back plate and a frosted glass front that separate in depth on hover and focus.
- FlowingMenu: editorial link list whose rows fill from the entry edge with a sideways-flowing label and image strip.
- GradualBlur: progressive edge blur from stacked backdrop-filter layers for scrollers, headers and galleries.
- `StockIndicator`: In stock / Only 3 left / Out of stock with a draining segmented meter, restock note and Notify me.
- `StoreHours`: open, closes-soon and next-opening status in the store's time zone with an expandable week and overnight ranges.
- `AttachmentList`: file chips with type badges, extension-safe truncation, upload progress, retry and focus-safe remove.
- `InvoiceList`: outstanding total, overdue and due-soon hints, and inline Pay and Download per invoice.
- `ReturnRequest`: self-serve return form with per-item quantity and reason, return method, fee waivers and a live refund total.
- PillNav: floating pill navigation bar whose active pill glides between links or buttons, with a rolling-label hover bubble.
- FuzzyText: text that buzzes like a detuned analog signal via an SVG turbulence filter, louder on hover, crisp under reduced motion.
- ChromaGrid: card grid that rests in grayscale and floods with colour around the pointer or keyboard focus.
- PixelTrail: wrapper that paints a fading pixel trail under the pointer, filled in along fast moves.
- LetterGlitch: canvas background of monospace glyphs that keep flickering into new letters and colours.
- AddToCalendar: event menu with Google, Outlook and Microsoft 365 links and a client-side .ics download, plus buildIcs/googleCalendarUrl/outlookCalendarUrl helpers.
- OrderTracker: shipment progress rail with a moving truck, ETA and status badge, copyable tracking number and scan history.
- DescriptionList: label/value detail list with rows, stacked and grid layouts, empty placeholders and per-row copy.
- PaymentMethodPicker: saved cards and accounts radio group with brand marks, expiry badges, a Default badge and an add row.
- DeliveryEstimate: live shipping-cutoff countdown with a draining ring, urgent and missed states and an editable postcode.
- PanZoom: pan and zoom surface for diagrams, plans and large images (drag, wheel, pinch, keyboard, fit, clickable minimap).
- SpoilerText: inline spoiler under a shimmering noise veil that dissolves on click, Enter or Space.
- CubeCarousel: CSS-3D cube or prism carousel with buttons, dots, arrow keys, swipe and a live announcement.
- HexGrid: honeycomb canvas background with a light wave and pointer-proximity cell glow.
- PlasmaBackground: shader-style plasma field without WebGL, tinted with theme tokens.
- Design-style templates, third set: Bento UI (designer portfolio), Y2K design (fan site), Retro design (70s diner menu), Cyberpunk (gig board) and Editorial design (magazine long-read).
- Design-style templates, second set: Brutalism (community radio), Neo Brutalism (invoicing landing), Skeuomorphism (hi-fi music player), Flat design (budget app) and Material design (notes app).
- Design-style templates (new Styles group in `#/templates`): Minimalism (architecture studio), Maximalism (music festival), Glassmorphism (smart-home dashboard), Neumorphism (thermostat) and Claymorphism (habit tracker).
- TeamClocks: teammate clocks with day / night tint and working-hours state, a scrubber to preview a time across zones and a best-overlap jump.
- PasswordGenerator: colour-coded strong-password generator with length, character sets, look-alike filter, entropy meter and copy.
- NpsSurvey: 0-10 recommend scale with arrow and number keys, a band-adaptive follow-up question and a thank-you state.
- MonthPicker: month-and-year grid with a sliding year, cross-year keyboard moves, min / max and a range mode.
- StatusPicker: issue-status menu with animated progress rings, type-to-filter and number-key shortcuts.
- TimeTracker: start / stop task timer with projects, a day strip coloured by project and today's entries.
- BentoGrid: uneven feature grid with spanning cards, a pointer-following highlight and a sliding call to action.
- BottomNav: mobile tab bar with a sliding pill or bar indicator, badges, safe-area padding and hide-on-scroll.
- PinPad: numeric keypad with popping dots, keyboard input, shake on a wrong PIN and optional key scrambling.
- MenuToggle: hamburger button that morphs into a cross, arrow, minus or squeeze, with aria-expanded.
- CartStepper: Add button that springs into a quantity stepper with a rolling number and a trash icon at one unit.
- StepUpAuth: sudo-mode re-verify card (password or passkey) that unlocks its controls for a limited time with a countdown and Lock now.
- DensityToggle: compact / default / comfortable radio group with a mini spacing preview per option.
- BulkEditForm: mixed-value aware bulk editing with per-field opt-in and a count of rows that will change.
- TargetCursor: corner brackets that snap around the link or button under the pointer and spin while idle.
- StaggeredMenu: full-height nav menu with colored panels sweeping in and staggered links, as a focus-trapped dialog.
- CardNav: compact top bar that expands into category cards with links, closing on Escape or an outside click.
- SortBuilder: explicit multi-column sort rules with column, direction, priority reorder (buttons or Alt+arrows) and remove.
- EditLock: soft-lock banner showing who is editing, with View read-only, Request access and Take over after the holder goes idle.
- ApprovalChain: sequential sign-off tracker with approved, current, up-next and rejected steps, notes and a Remind button.
- TimeInput: segmented hours / minutes / AM-PM spinbutton field with type-ahead and a 24-hour "HH:mm" value.
- SecretField: masked read-only secret with visible start and end, copy without reveal and an auto-hiding reveal.
- GlareHover: a light sweep across any card or button on hover, travelling away from the edge the pointer entered, and on keyboard focus.
- ExtrudeText: block-letter depth from text-shadow that leans away from the pointer, with a still angle under reduced motion.
- ElectricBorder: crackling SVG-filter outline with a glow for the recommended plan, a live card or a selected option.
- MagnetLines: background grid of lines that point at the pointer like iron filings.
- Crosshair: pointer guides with a self-flipping readout for charts, design canvases and floor plans.
- ToolApproval: permission card for AI tool calls with risk tone, exact arguments, Deny / Allow once / Always allow and Undo.
- AllocationBar: stacked bar that splits a fixed total across segments with draggable, keyboard-operable dividers.
- ConflictResolver: field-by-field Yours / Theirs picker for sync conflicts with keep-all and Save merged.
- Cascader: hierarchical select with one column per level and search across every full path.
- ErrorSummary: focusable error box for failed submits that links each problem to its field.
- WordCloud: terms sized by frequency, packed without overlaps by a seeded spiral, with sentiment colors, keyboard focus and click-to-filter.
- RingCarousel: cards on a CSS-3D ring that turns the short way to the chosen card, by drag, keys, buttons or autoplay that pauses on hover and focus.
- JellyText: letters that drop in with a squish and wobble with their neighbours under the pointer.
- CandyStripes: seamlessly looping stripes for processing uploads, active drop zones and maintenance banners.
- Flipbook: CSS-3D book with page turns for lookbooks and menus, real page markup and arrow-key turning.
- ScopeSwitcher: team / project / environment breadcrumb where each segment opens a searchable list with recent picks first.
- FormProgress: progress meter for long forms that counts required fields and jumps to the next missing one.
- ByteSizeInput: size field that reads "1.5 GB", shows exact bytes, tidies units and checks min/max across units.
- MoodSlider: satisfaction slider with a face that frowns or smiles as it moves, on a native range with mood value text.
- KeycapButton: button drawn as keycaps for its shortcut that press down on click or on the page-wide shortcut.
- NeonText: neon-sign text with a stuttering ignition and occasional flicker, steady under reduced motion.
- FolderPreview: folder card whose flap tips open on hover or focus while the first files fan out.
- Bokeh: seeded, depth-aware out-of-focus lights drifting behind heroes and sign-in cards.
- SlugInput: URL slug that follows the title until edited, cleans typing, checks availability and suggests a free alternative.
- IpAllowlist: IPv4/CIDR rules with a live range preview, host-bit correction, overlap detection, an "any address" flag and Add my IP.
- TimeRangePicker: presets plus typed expressions like now-6h and now-1d/d that resolve as you type, with recently used ranges.
- LabelPicker: filterable multi-select of colored labels with chips, keyboard toggling and inline label creation.
- NaturalDateInput: date field that reads phrases like "next fri 3pm" or "in 2 weeks" and previews the exact date before committing.
- EnvelopeReveal: CSS-3D envelope whose flap opens and letter slides up, with a seal and reserved space.
- SwatchFan: paint-swatch fan radiogroup for picking curated palettes, spreading on hover or focus.
- StickyNotes: sticky-note wall with add, inline edit, recolor, drag or arrow-key moves and announcements.
- AsciiImage: redraws an image or built-in pattern as theme-colored ASCII glyphs with shimmer and a pointer ripple.
- SketchLoader: hand-drawn progress line with named stages, a real progressbar and an indeterminate loop.
- ApprovalStamp: rubber stamp that slams onto a document for Approved, Paid or Void, announced politely.
- GradientAvatar: deterministic gradient avatar from a name or id in mesh, ring or sunset styles.
- EqualizerBars: now-playing bars that bounce while live, settle when paused and can toggle play/pause.
- AmountPicker: preset amount chips with a sliding selection, "Popular" tag, hints and a validated "Other" field.
- InlineConfirm: button that expands in place into "Are you sure? Cancel / Delete" with focus on Cancel and auto-collapse.
- DurationInput: parses "1h 30m", "90m", "1:30" or "2 days" with a live normalized preview, unit-aware arrows and presets.
- UploadQueue: upload list with total progress, per-file time left, Cancel, and failures that keep Retry and Retry all.
- RetryNotice: inline error that retries with back-off on a countdown ring, Retry now and Stop, paused in hidden tabs.
- TermsAcceptance: agreement box with section progress, a plain-language summary, Jump to end and an accept checkbox that unlocks at the end.
- DateStepper: day, week or month navigator with a sliding label, Today, arrow keys and an announced range.
- LineItemsEditor: editable invoice lines with live amounts, discount, tax, a counting total, Enter to add and Alt+Arrow to reorder.
- LocalePicker: language and region list with native names, search and a live date, number and money preview.
- EventCalendar: month view with event chips, "+N more" day panels, multi-day spans and keyboard grid navigation.
- MessageList: inbox list with j/k, x, e, s and Shift+U shortcuts, a bulk-action header and collapsing archive.
- RefreshIndicator: "Updated 2 min ago" pill with refresh, auto-refresh countdown ring, stale and Retry states.
- CsvMapper: CSV import column mapping with auto-match, sample values and required or duplicate warnings.
- PaperFold: content folded like paper that unfolds crease by crease in CSS 3D behind a disclosure toggle.
- GlowInput: search or prompt field with a rotating conic glow on focus and a pulse on Enter.
- CurtainReveal: curtain panels that part on mount, on view or with scroll, with a split title.
- BackToTop: scroll-to-top button with a scroll-progress ring that returns focus to the top of the page.
- PrizeWheel: spin-to-win wheel with odds-sized slices, server-chosen outcomes and an announced result.
- TextPath: text along a wave, arc, circle or custom SVG path, still, flowing or scroll-linked.
- LanyardBadge: event badge on a lanyard that drops in and swings on a spring when dragged.
- ShuffleGrid: logo or product grid whose tiles trade places with spring layout moves.
- OverflowToolbar: priority-plus toolbar that moves the lowest-priority actions into a More menu with a count badge as it narrows, with roving focus.
- QueryBuilder: nested AND/OR filter builder with field, operator and value rows, move up / down reordering, a live plain-English read-back and a `formatQuery` helper.
- FeatureFlags: per-environment flag switches, a rollout slider with a segmented share bar and an inline confirm for protected environments.
- IsometricGrid: a CSS-3D isometric tile floor whose tiles light under the pointer and shimmer when idle.
- TextMask: selectable headline filled with a slowly panning photo or gradient through background-clip.
- DotMatrixText: LED dot-matrix type with a column scan on change and real text for screen readers.
- FillText: text that fills as a progressbar value grows, with an indeterminate sweep and valuetext.
- LogoSwap: trusted-by grid that cross-fades one slot at a time, with pause control and a stable list.
- PromptSuggestions: starter prompts for an empty AI chat with topic tabs, highlighted fill-in parts, More ideas paging and a pick callback that returns the fill-in range.
- ShareAccess: general access for a share link (restricted, organization, anyone) with a plain-language consequence line, link role, optional expiry and Copy link.
- UnsavedChangesBar: sticky save bar with a changed-field count, Discard, Save with Cmd/Ctrl+S, a saving state and a shake on blocked navigation.
- TransferList: dual filterable listboxes with counts, move-marked and move-all buttons, keyboard moves and items that glide across.
- TaskTray: docked background-jobs tray with an overall progress ring, collapsible per-task progress, cancel, retry and Clear.
- TestimonialStack: turned portrait cards with a word-by-word blur-in quote, Previous/Next, arrow keys and pausable autoplay.
- OutlineText: outlined display type with a gradient fill revealed under a pointer spotlight; focus and reduced motion fill it.
- CursorLabel: a pointer-following pill (View, Play, Drag) with per-child labels via data-cursor-label, mouse and pen only.
- PhotoPile: draggable polaroid pile with arrow-key moves, bring-to-front and a Tidy button that deals a grid.
- ElasticDivider: a separator hairline that bends toward the pointer and springs back with a damped wobble.
- SnoozePicker: snooze menu whose presets show the exact time they resolve to, prune themselves when they no longer make sense, pick with number keys and expand into a date-time field.
- RecoveryCodes: two-factor recovery codes with copy and download that tick the saved acknowledgment, optional blur, used-code count with a low warning and a confirmed Regenerate.
- EditorTabs: document tab strip with unsaved dots that become close buttons, middle-click and Delete close, pinned tabs, scroll fades and an all-tabs menu.
- VersionHistory: day-grouped document versions with named versions, an Only named filter, folded autosave bursts, inline naming and confirmed Restore.
- OrderSummary: checkout summary with quantity steppers, async promo codes, a free-shipping progress bar, estimated tax and rolling totals.
- CoverFlow: CSS-3D cover flow with the centered cover facing you, angled neighbours, floor reflections, roving focus, drag and trackpad swipes.
- FallingText: words drop and pile up on click, hover or in view with a tiny box solver, fallen words flick back up, and a reset key.
- TiltMarquee: marquee rows on a tilted 3D plane that alternate direction and pause on hover, with a still grid under reduced motion.
- ExportDialog: format, row-range and column picker with a live size estimate, then a cancelable progress phase that ends in a Download link or Retry.
- InfiniteList: sentinel-loaded list with skeleton rows, a Load more fallback, an auto-load cap, inline errors with Retry and page announcements.
- PathInput: folder path field with editable crumb chips, per-level autocomplete, "/" to go deeper, Backspace to go up, paste-to-fill and new-folder marks.
- LetterSwap: link and button label whose letters roll out in turn as an accent copy rolls in, on hover or keyboard focus, in pure CSS.
- TrueFocus: phrase read one word at a time, with a gliding corner frame on the sharp word and the rest blurred.
- CardSpread: compact card stack that fans out or deals into a row on hover, focus or a first tap, with the pointed card lifting.
- LinkPreview: a link that previews its page (image, site, title, description) on hover or keyboard focus, with a skeleton while your `fetchMeta` answers, a per-URL cache and a quiet fallback.
- BottomSheet: modal sheet with snap points (peek, half, full), velocity-aware flicks, a backdrop that deepens with height and a keyboard-operable grabber.
- RelativeTime: a `<time>` that keeps "3 minutes ago" true on one shared clock, uses Intl phrasing, turns into a date past a threshold and renders a deterministic date on the server; plus `formatRelativeTime`.
- ScrollFade: scroller whose edges fade only where more content hides, shallower near each end, with optional arrows; mask-based, so it works on any background.
- SaveStatus: autosave pill that morphs between Unsaved, Saving, Saved with a live time, Offline with a queued count and Couldn't save with Retry, announced politely.
- HeroVideoDialog: a video thumbnail with a pulsing play button that morphs into a player dialog and mounts the video or embed only on open.
- FocusCards: card grid where the hovered or focused card stays sharp while the rest blur and dim, with a slide-up caption.
- Poll: one-question poll that turns into result bars when you vote; your vote counts at once, percents count up and always add to 100, the leader is highlighted, numbers stay hidden until you vote (or live with `results="always"`), Undo while open, and a close time that locks in the final results.
- InterestPicker: onboarding topic chips that spring into a checked state; picking a broad topic grows its narrower ones right beside it, a goal line counts down to `min`, presses past `max` shake and explain the limit, and it is one tab stop with arrow keys across wrapped rows.
- RotaryKnob: dial for compact continuous settings; drag up or right (Shift for fine), wheel only while focused, arrow, Page, Home and End keys, double-click or Delete to reset, and a bipolar mode that fills from the middle with a center detent.
- How it works template (`process-steps`): numbered steps on a beam that fills as you scroll; each step lights up when the beam reaches it and plays its own small live demo once, with per-step and total times.
- SwipeActions: swipe-to-reveal row actions with full-swipe commit, flick projection and an arrow-key path.
- ChoiceCards: radio or checkbox cards with icon, description, meta and badge, a gliding selection ring and roving arrows.
- EmojiPicker: dependency-free emoji grid with search, scroll-following category tabs, recents and grid keys (`EMOJI_CATEGORIES`).
- KeyValueEditor: env var and header rows with .env paste splitting, duplicate and format checks and masked secrets (`createPair`, `parseEnv`).
- TypingIndicator: who-is-typing avatars, dots and a named summary in a polite live region; stale typers drop out (`formatTypingLabel`).
- ElasticSlider: slider with rubber-band stretch past min and max, spring-back and a keyboard bump at the ends.
- LiquidGlass: glass surface with backdrop refraction, a pointer-lit rim and a contrast-keeping tint.
- SplitButton: a primary action with described alternatives behind a caret; the pick becomes the new main action and can be remembered with `storageKey`.
- Menubar: desktop-style File/Edit/View bar with the WAI-ARIA menubar keyboard model, hover to switch, checkbox and radio items, shortcuts, nested submenus and type-ahead.
- WhatsNew: what's-new popover with an unread dot tracked by entry id, releases grouped with New, Improved and Fixed tags, and mark all read (`WhatsNewList`, `countUnread`).
- VideoChapters: video player with a seek bar cut into chapters that fill as they play and preview title and thumbnail on hover, a current-chapter chip, Page Up / Page Down chapter jumps and a chapter list beside or below the media.
- Status page template: incident banner, update timeline, 90-day uptime bars per component (hover or arrow keys), past incidents and per-component subscribe.
- Integrations directory template: search with highlighted matches and a / shortcut, category counts, connected-only filter, re-flowing cards and a detail drawer with scopes, setup steps and Connect.
- TraceViewer: span waterfall for request traces and agent runs with folding rows, the critical path highlighted, failed spans marked, a brush minimap and Z-to-zoom, and a detail pane with attributes (`buildSpanRows`, `criticalPath`).
- CommandOutput: terminal output grouped per command with prompt, duration and exit code, ANSI colors mapped to theme colors, long output folded to its last lines, copy per command and sticky scrolling (`parseAnsi`, `stripAnsi`).
- SavedViews: data-table saved views as tabs with counts, an unsaved-changes dot with Reset, Save and Save as new, inline rename, a starred default view and delete.
- TypeToConfirm: irreversible-action confirmation with a consequence list, typed resource name with per-character feedback, a danger button armed only on an exact match, and async errors (`matchProgress`).
- SpeedDial: floating action button that fans out labelled actions with a staggered spring, as a real menu (arrow keys in the fan direction, Escape returns focus), inline or fixed to a corner.
- ProgressiveImage: aspect-ratio box with a blurred preview or dominant color and a shimmer while loading, a blur-to-sharp fade-in once decoded, and an error state with Retry.
- MasonryGrid: shortest-column masonry layout that keeps source order for Tab and screen readers, follows the width, and glides items on resize, filter or growth (`planMasonry`).
- ReadAlong: transcript synced to media time with a gliding word highlight, follow-along scrolling that backs off while you scroll, click-to-seek on any word, and estimated word timings from plain caption cues (`estimateWordTimings`).
- ConnectionStatus: offline and server-down banner with queued changes, a retry countdown and Retry now, then a "Back online, N changes synced" confirmation that folds away.
- Checkpoint: restore point between AI agent turns with an inline preview of what goes away (messages, files, +/- lines), a confirm step and a Redo pill (`summarizeCheckpoint`).
- InviteMembers: bulk invites from a pasted list (commas, new lines, `Name <email>`) with per-address problems, per-invite roles, external-domain warnings, and pending invites with resend and revoke (`parseInviteList`).
- SessionTimeout: idle warning with a countdown ring, Stay signed in or Sign out, activity and sign-out synced across tabs, and a save hook that runs before signing out.
- PullToRefresh: rubber-band pull at the top of a feed with a ring that fills and an arrow that flips once a release would refresh, a spinner until `onRefresh` settles, a result line ("3 new messages") or an error, a last-updated time, and a refresh button for keyboard and desktop users (`PullToRefreshTrigger`, or a built-in one on focus).
- AchievementBadge: bronze, silver, gold or platinum rosette medal; locked badges show a progress ring and how to earn them, secret ones stay hidden, and unlocking on screen flips the medal into color with stars and a foil shine and announces it.
- SocialPost: a post rendered from data with no third-party script (author, verified mark, links, mentions and hashtags, a media grid with +N, compact counts, relative time) and an animated Show more for long posts.
- Order receipt template: drawn check and copyable order number, delivery window with an Add to calendar file, status tracker, a change-or-cancel window that counts down, items, totals that count up and a referral code.
- SelectionToolbar: select text in a region and a toolbar springs up above it (quote, comment, copy a link to the passage, ask AI or any action), glides between selections, follows scrolling, flips below when there is no room and is reachable with Alt+F10.
- CouponTicket: promo code as a perforated ticket with a copy button that confirms, an expiry chip that counts down near the end and stamps the ticket when it lapses, a tear-off reveal that copies the code, terms in a disclosure and a vertical layout.
- FlyToCart: add-to-cart feedback; a copy of the product flies on an arc to a named `FlyTarget` (cart, favorites, boards) that bumps, updates its badge and announces the new count on landing (`useFlyToCart` resolves when it lands).
- Chart playground (`#/charts/playground`): paste JSON or CSV (format detected, errors with line and column), pick a line, area, bar, donut or radar chart, randomize or stream rows, try palette presets (mono, neon, pastel, forest), and copy a snippet and palette CSS that match the preview.
- Product analytics template: a platform pick narrows every panel, a day picked in the calendar or the DAU chart marks both, releases and outliers are noted on the DAU chart, and a usage clock marks the best send window.
- Trading desk template: watchlist, candlesticks and an RSI pane sharing one crosshair and zoom window, a position card with day and 52-week ranges, and allocation rings that switch the symbol.
- CandlestickChart: joins a `ChartSyncGroup`, following the group's crosshair by time and, with `syncZoom`, sharing its visible window, so indicator panes stay lined up. Axis labels use the muted text color and the last-price pill uses the tone's foreground, so both read in dark mode.
- Countdown: deadline countdown to one absolute instant (the same moment in every time zone) with fixed-width rolling units, tiles / plain / inline variants, an urgent last stretch, milestone-only announcements, a hydration-safe placeholder and an end slot (`countdownParts` helper).
- StreakCounter: habit streak card and compact pill with a flame lit by today's activity, a ring toward the next milestone, this week's done / frozen / missed days, freeze tokens and a milestone burst (`computeStreak` helper).
- StickyCta: call-to-action bar that slides in once the hero's button scrolls away and steps aside while pricing or the footer shows their own, measured per frame so jumps (End key, anchor links) are caught, with bar and floating variants and optional scroll progress.
- AmbientGlow: media that lights its surroundings with its own colors, a blurred copy behind images, live-sampled frames for video or brand colors for UI, leaning toward the pointer, with a hover-only mode for grids.
- SeatPicker: venue, cinema and cabin seat map as a keyboard grid with tier filter chips, a Best seats picker that keeps a group together, a seat detail line and a running total (`findBestSeats` helper).
- WaveformPlayer: voice note and clip player whose waveform is the seek bar, with hover time preview, drag and keyboard seeking, a play-pause morph and a speed pill (`peaksFromSamples` helper).
- AnnouncementBar: fixed-height site banner with rotating messages, a pause button and progress hairline, dismissal remembered per version and an optional deadline countdown that retires it.
- PaymentCardInput: card number, expiry, code and name with caret-safe brand formatting, Luhn and expiry checks on blur, auto-advance and a live card that flips for the code (`detectCardBrand`, `luhnCheck`, `formatCardNumber`).
- VariantPicker: product option swatches and chips that cross out sold-out or impossible combinations, glide a ring to the pick and clear only conflicting picks.
- SlotPicker: booking time picker with open-count day chips, time-zone-aware morning / afternoon / evening groups at a fixed height and a confirm that morphs to booked.
- ReviewSummary: fractional-star average with star rows that filter on click, sentiment topic chips and removable filter chips.
- ImageHotspots: annotated image with pulsing markers, anchored cards that stay in frame, dimming and arrow-key stepping.
- RadialClock: 24-hour polar histogram or 7 x 24 radial week heatmap with rim bands, a client-only now hand, a peak readout, keyboard bins and onSelect.
- RadialBarChart: concentric bars on tracks that sweep in on a spring, labels in the gap, per-bar goals, half-arc crops and a meter legend.
- SaaS metrics template: period switch and a plan picked in the radial plan mix drive KPI cards, a stacked MRR chart, expansion list and a trial-start clock.
- Dashboard: long one-line usage snippets wrap one prop per line, so they never run under the copy button.
- ShareButton: one share button that uses the system sheet on phones and elsewhere grows into share targets plus a confirmed copy link; reports via onShare only.
- HistogramRange: range filter with the value distribution above the track, partial bar fills at the thumbs, a live matching count and typed min / max fields.
- PathDraw: wrap any inline SVG to trace its strokes in order on view, on mount or with scroll, fading fills in as outlines close.
- Feature tabs template: auto-advancing feature tour with per-tab progress rails, a crossfading preview, pause on hover/focus and a pause button.
- ScrubInput: design-tool number field you drag to scrub, with Shift/Alt step modifiers, typed units and math, and a fill track.
- ShortcutSheet: searchable keyboard shortcut sheet on ? whose key caps light up as you hold them, platform aware.
- PresenceCursors: multiplayer cursors that glide between socket updates, with status chips, idle dimming, edge pins and an avatar stack.
- Plan compare template: sticky-header plan table with an only-show-differences switch, column focus and a mobile plan switcher.
- VanishInput: search or prompt field with rotating example placeholders that dissolves sent text into particles.
- SpotlightTour: guided tour with a gliding spotlight cutout, a flipping step card, focus trap and arrow keys.
- DirectionAwareCard: media card whose overlay enters from the edge the pointer came in and leaves the way it exits.
- HoverRevealList: editorial link list with a pointer-following, tilting, reel-scrolling preview image.
- UsageMeter: plan quota meter with a stacked breakdown, threshold tones, a projected marker and hatched overage.
- JsonViewer: keyboard JSON tree with search that opens matches and copy value or JSONPath per row.
- InlineEdit: click-to-edit text with no layout jump, validation and optimistic save with rollback.
- PromptInput: AI chat composer with attachments, suggestions, a footer slot and Send that becomes Stop.
- ReadingRail: sticky tracing beam beside long content with per-section nodes, active label, jump links, arrow-key navigation and a time-left estimate.
- ScratchReveal: canvas scratch-off cover with a self-clearing threshold, a real Reveal button, inert hidden content and a star burst.
- PricingEstimator: usage pricing calculator with a tier-scaled slider, graduated or volume math (`estimatePrice`), yearly savings and a breakdown.
- DeviceFrame: token-themed browser, laptop and phone frames for live UI with an optional scroll-linked 3D tilt.
- Reasoning: AI thinking disclosure with a live timer that collapses to "Thought for 12 seconds", plus steps.
- ToolCallCard: agent tool call with status, input/output panes with copy and a Run / Deny approval step.
- OnboardingChecklist: activation checklist with a progress ring, auto-advancing steps and a finish celebration.
- EmptyState: no-data, no-results and error states with a fanned card illustration and built-in actions.
- NotificationCenter: bell with an animated unread badge and a popover inbox; NotificationList for full inbox pages (filter, day groups, read/archive actions).
- CronEditor: schedule builder that writes cron two-way, with quick picks, a plain-English sentence and the next runs (`parseCron`, `describeCron`, `nextCronRuns`).
- InlineCitation and Sources: citation chips that preview the quoted source on hover or focus, grouped-source paging and a "Used N sources" strip.
- DiffViewer: unified or split text diff with word highlights, expandable unchanged runs and a +/− stat bar (`diffLines`).
- StatusButton: async button that runs idle, pending, success and error from a promise, keeps its width, blocks double submits and announces the result.
- FeedbackWidget: one-tap face scale with an optional comment and a thank-you in one fixed footprint; the rating fires immediately.
- ConsentBanner: honest cookie consent with equal-weight Reject and Accept, inline category switches and a reopen pill; stores and tracks nothing.
- PerspectiveWall: isometric CSS-3D wall of drifting tile columns with a pause button; hover or focus turns a tile face-on.
- ContextMeter / ContextMeterPanel: AI context-window ring and breakdown with tokens left, next-request cost and a compact action.
- TimezonePicker: time zone combobox with live local times and offsets, pinned zones and search by city, alias or offset.
- PermissionMatrix: roles × resources access grid with bulk set, locked roles and a change summary that flags risky grants.
- KanbanBoard: drag-and-drop and keyboard task board with WIP limits, announcements and custom cards (`moveKanbanCard`).
- WheelPicker: scroll-snapping 3D wheel (phone-style time picker) with native momentum, commit on settle, disabled rows, arrow, Page and type-ahead keys.
- StoryViewer: tap-through stories for release notes and onboarding with segmented progress, hold to pause, a pause button and arrow-key navigation.
- VoiceOrb: living SVG orb for voice and AI assistants that breathes, follows a live audio level, spins while thinking and announces its state.
- WaffleChart: unit grid for countable shares with icon or shape units, a "3 in 10" readout, largest-remainder rounding and legend spotlight and pinning.
- BulletChart: compact KPI bar with a target tick, qualitative bands, a last-period ghost, a signed gap and lower-is-better mode.
- ActivityRings: concentric goal rings that sweep in, run a second lap past 100% with a cap shadow and spotlight from the legend.
- LiquidGauge: wave-filled gauge whose readout inverts under the liquid, sloshes on change and pauses offscreen and in background tabs.
- AgentPlan: live agent plan with a gliding active-step highlight, timers, sub-tasks, Retry and Skip (`formatElapsed`).
- ModelSelector: AI model combobox with capabilities, context, price and speed per row; `requires` disables unfit models.
- StackTrace: parsed V8/Firefox/Safari stack with the likely cause marked and library frames folded (`parseStackTrace`).
- BulkActionBar: floating selection toolbar with a live count, Select all N, a More menu and Escape to clear.
- ClarifyingQuestions: one-at-a-time AI questionnaire with number-key picks, Other, Skip and an editable summary (`describeClarifyingAnswer`).
- LogViewer: streaming log pane with level counts, search highlight and follow mode that pauses on scroll with a “N new lines” jump.
- CodeBlockTabs: tabbed code block whose group pick syncs across the page and visits; shell prompts dimmed and left out of copy (`stripShellPrompts`).
- CommentsThread: review thread with an anchor quote, @mention suggestions, Cmd+Enter, reactions and Resolve that folds to one line.
- PhoneInput: country picker plus caret-safe national formatting, +code paste detection and an E.164 value (`phoneCountries`, `formatPhone`).
- CurrencyInput: locale-aware money field with live grouping, either decimal mark, 2.5k shorthand, min/max clamp on blur and minor units (`parseMoney`).
- SignaturePad: velocity-weighted smooth strokes, Undo/Clear, a typed fallback and SVG/PNG export (`signatureToSVG`).
- FilterBar: data-table toolbar with search, filter chips (flip operator, values with counts) and saved views with Reset/Save (`filterRows`).
- InputGroup: one bordered field built from addons (text, icons, buttons, kbd, block toolbars) with a shared focus ring (`InputGroupAddon`, `InputGroupInput`, `InputGroupTextarea`, `InputGroupButton`, `InputGroupText`).
- ActivityFeed: audit trail with day headings, from → to change chips, comment cards, folded edit bursts and an All / Comments / History switch (`groupActivity`).
- ChatMessage: AI chat message with a streaming caret, safe light markdown, copyable code blocks, copy / regenerate / thumbs actions and an alternatives switcher (`parseChatMarkdown`).
- AddressInput: country-aware address fields that reorder and relabel, format and validate postcodes, set autofill tokens and preview the mailing label (`formatAddress`, `validateAddress`, `addressCountries`).
- MarkdownEditor: markdown field with a toolbar and shortcuts that wrap or unwrap the selection, list and quote continuation, paste-a-URL-to-link and a same-height Write / Preview switch (`applyMarkdownTool`, `continueMarkdownList`).
- ImageCropper: fixed-frame cropper with drag, wheel and pinch zoom toward the pointer, 90° rotation, aspect presets, a round mask, a thirds grid and keyboard control (`cropImage`).
- WeekScheduler: week time grid with drag-to-create, move and resize snapped to a step, side-by-side overlaps, a now line, inline naming and full keyboard editing (`weekStart`, `layoutDay`).
- TestResults: test run report with a status headline, pass / fail / skip bar, filters, failure-first suites, duration bars with slow and flaky marks and Expected / Received blocks (`summarizeTests`, `formatTestDuration`).
- FormField: label, control, hint and message that validate on blur then live until fixed, with debounced and abortable async checks, a length counter, a fixed-height message slot, setCustomValidity submit blocking and form reset.
- ChatScroller: chat viewport that follows new content only at the bottom, counts missed messages in a jump pill, keeps its place when older messages are prepended and can trigger loading older history.
- SubagentList: parallel agent overview with a per-worker segmented bar, live steps, timers and tokens, quiet-agent flags, transcripts and Retry / Stop (`formatTokens`).
- PromptQueue: queue of follow-up prompts above a composer with drag and keyboard reorder, inline edit, send now, remove, pause / resume and a fold for extra rows.
- MentionInput: @mention, /command and #file composer on a real textarea with a caret-anchored menu (sync or async sources), tokens that hop, select and delete as one unit, native undo that restores tokens and a markup value (`parseMentions`, `serializeMentions`).
- UndoToast: `undoable()` actions with a countdown snackbar, Undo and Mod+Z, grouped actions that merge into one toast with a fresh window, pause on hover / focus / hidden tab, commit on pagehide and a rollback message when the commit fails (`UndoToaster`, `useUndo`).
- OptimisticList: server-backed list where adds, edits, checks and deletes apply at once, saving rows shimmer and keep their key when the real id arrives, failed rows show the reason with Retry / Discard and superseded responses are ignored.
- Settings page template: section nav that follows the scroll and marks unsaved sections, validated profile fields, a save bar that springs up while dirty (Mod+S, leave warning) and a typed-confirmation danger zone.
- ColumnManager: table column chooser with visibility switches, drag and keyboard reorder, left / right pinning, search, Reset and a live mini-table preview, with a serializable state (`getVisibleColumns`, `normalizeColumnState`, `defaultColumnState`).
- HotkeyRecorder: shortcut field that records combos as key caps, follows the platform (⌘ / Ctrl), refuses bare keys and browser-owned combos, warns about common ones and resolves conflicts with Reassign / Cancel (`formatHotkey`, `matchesHotkey`, `hotkeyFromEvent`, `RESERVED_HOTKEYS`).
- ApiKeyManager: API key list with masked tokens, scopes, last-used ages and expired / expiring / idle flags, a create flow that shows the secret once (hold to reveal, copy, stored-it gate, leave warning) and revoke by typing the key name.
- AvailabilityEditor: weekly hours editor with per-day switches and ranges, copy to weekdays or chosen days, inline overlap Merge, per-day and weekly totals, the time zone and a week preview strip (`findAvailabilityIssues`, `mergeTimeRanges`).
- PageTransition: route-agnostic page transitions keyed by `routeKey` with slide, fade, scale, blur,
  flip, wipe, curtain and `view` (View Transitions API, fade fallback) presets, history- or
  `order`-aware direction, inert exiting pages, `focusOnChange` and a 150ms reduced-motion fade.
- useViewTransition: `run(update, { name, types, sync })` around `document.startViewTransition` with
  feature detection, a reduced-motion skip, flushSync, scoped `data-pui-view-transition` names and a
  handle whose promises never reject; plus `supportsViewTransitions()`.
- Stepper: wizard/checkout progress with spring-filled connectors, a number-to-check morph, a sliding
  active ring, error and loading steps, vertical layout and clickable non-linear steps.
- TreeView: APG tree with animated expand, a sliding selection pill, indentation guides, multi-select
  ranges, typeahead, `*` to expand siblings and `onActivate`.
- Table: styled native table parts with sortable headers (`aria-sort`), animated sort arrows, rows that
  glide on reorder, density, striped and sticky-header options, plus `useTableSort`.
- FileDropzone: drag-and-drop with a glowing marching border, accept/size/count validation, paste,
  live-region errors and a file list with thumbnails, per-file progress and status; `formatBytes`.
- ColorPicker: saturation/brightness area, hue and alpha sliders, swatches, eyedropper, copy and a
  hex/rgb/hsl/oklch field; `parseColor` and `formatColor`.
- ResizablePanels: split panes with min/max sizes, collapse to an icon rail on a heavy spring, nested
  groups, keyboard resizing and `useResizablePanel`.
- ScrollArea: native scrolling with overlay scrollbars and edge fades that follow the scroll position.
- Timeline: vertical/horizontal timeline whose line draws with scroll, dots that pop in, an alternate
  layout and `<time>` semantics.
- FlowField: generative particles riding a morphing noise field with fading trails, palettes and a
  pointer swirl; reduced motion draws one still artwork.
- Halftone: halftone, ordered-dither or engraving screens driven by a radial, linear, noise or flat
  tone, with a screen angle and dots that swell near the pointer.
- MatrixRain: falling glyph columns (katakana, binary, hex, latin or your own) with bright heads,
  flickering trails and a `text` word that decodes out of the rain.
- Topography: animated contour lines (marching squares over gradient noise) with index contours and
  a pointer summit.
- GradientMesh: a soft animated mesh gradient in theme colors with a pointer blob, a static mode and
  `gradientMeshBackground()` for a copyable CSS value.
- NoiseOverlay: `feTurbulence` film grain, color noise or ink texture, static or jittering in steps.
- DotField: an interactive dot grid where dots repel, attract or glow near the pointer and ripple
  on click.
- Canvas backgrounds: static (reduced-motion) frames now repaint when their props change.
- Beams: light beams falling down faint vertical rails at seeded speeds, with tilt, tail length,
  head glow and an optional top glow.
- Waves: layered sine waves drifting sideways (pure CSS), as filled hills or thin `line` strands,
  on the bottom or top edge.
- Starfield: a canvas starfield flying toward the viewer with an easing hyperspace `warp` mode,
  accent stars, twinkle and pointer steering of the vanishing point.
- FlickeringGrid: a canvas grid of flickering squares with a pointer glow and dot-matrix `text`.
- RetroGrid: a synthwave perspective floor scrolling toward a glowing horizon and a striped sun.
- LavaLamp: blobs on independent x/y periods that melt together through a gooey filter, crisp or
  softly blurred.
- LightRays: conic god rays from a corner or edge that sway and breathe on their own clocks.
- Parallax and ParallaxLayer: a layered scroll scene where each layer travels at its own speed
  (x or y), drifts with the pointer and can scale, turn or fade across the range.
- StickyReveal: sticky scroll storytelling with a pinned media panel that crossfades per block, a
  progress rail, `aria-current="step"` and inline media on narrow screens.
- HorizontalScroll: vertical scroll drives a pinned horizontal track (1:1 by default) with a
  progress bar, falling back to a snapping horizontal scroller on small screens or reduced motion.
- ZoomParallax: scroll-driven zoom collage where the center image fills the scene, satellites fly
  out and an optional overlay fades in.
- ScrollStack and ScrollStackItem: cards that pin, pile up and scale down and dim as the next one
  arrives, with optional alternating tilt.
- PixelReveal: content revealed through a dissolving pixel grid (random, wipe, radial, diagonal or
  rain) on view, hover/focus or a controlled `revealed` prop.
- AnimatedList: a keyed live feed (role=log) where new items spring in from the top or bottom and
  the rest reflow, with `max` and an optional staggered first render.
- ExpandingCards: an accordion gallery of image or accent panels that expand on hover, focus or
  click, with roving arrow-key focus and a sliding caption.
- Confetti: dependency-free canvas `confetti()` bursts (shapes, emoji, wind, gravity, element
  origins, token colors) and `fireworks()` shows on one shared overlay that is removed when idle,
  plus the `Confetti` trigger wrapper and `ConfettiButton`.
- ClickSpark: radial line, dot or star sparks (with an optional ring) at every click, from the
  center of the element for keyboard clicks.
- CursorTrail: a canvas pointer trail (tapered gradient ribbon, dots or sparkles) over an element
  or the whole page, with additive glow and an idle stop.
- Lens: a magnifier that zooms into images or any DOM under the pointer, circle or rounded, with
  arrow-key control and an inert magnified copy.
- ImageTrail: pointer travel leaves a trail of images that pop in on a spring and drop away.
- ProximityGlow and ProximityGlowItem: card borders that light up by pointer proximity with one
  shared glow, plus a focus glow for keyboard users.
- FlipCard, FlipCardFront, FlipCardBack and FlipCardButton: a 3D flip card (click, hover or
  manual, x or y axis) sized to its taller face, with an inert hidden face and focus handoff.
- GooeyButton: a Button whose liquid droplets bubble toward the pointer and melt back through an
  SVG gooey filter.
- ScrollVelocityText: editorial marquee rows that drift on their own and speed up, reverse and lean
  with scroll velocity, with pause on hover and a custom separator.
- ScrollTextReveal: scroll-scrubbed paragraph where each word (or letter) brightens from dim to
  full, with optional blur, spring smoothing and accent words.
- SparklesText: twinkling stars, diamonds or dots that spawn around text, always or on hover.
- FancyUnderline: draw, center, slide, marker and squiggle underlines for links, buttons and
  headings, triggered by hover and keyboard focus or kept on with `active`.
- Terminal and TerminalLine: a window-chrome terminal that types commands, streams toned output,
  fills text progress bars, copies commands and replays, with height reserved up front.
- SplitText: kinetic headline primitive that splits by char, word or measured line (regrouped on
  resize) and staggers maskUp, fadeUp, blurIn, rotateIn, popIn or slideLeft from either end, the
  center or the edges.
- MorphingText: words that melt into each other through an SVG alpha-threshold filter, with a
  reserved widest-word box, a pause control and adjustable edge hardness.
- FlipCounter: split-flap tiles (top leaf falls, bottom leaf lands) cycling through digits, alpha,
  alnum or a custom charset, with multi-step paths, stagger, separators and padding.
- GlitchText: RGB-split glitch with torn slices on hover, looping bursts or continuously while
  `active`.
- WavyText: letters on a CSS sine wave (no per-frame JavaScript), or a one-off hover ripple.
- CircularText: text on a circle via SVG textPath that spins and ramps its speed on hover, with
  center content.
- SlideToConfirm: a "slide to unlock" track with rubber-band drag, spring-back, a confirm check and
  pulse, shimmer label, threshold and auto reset; the thumb is a slider (arrows, Enter confirms).
- ExpandableSearch: a search icon that springs into a field, with recent suggestions (combobox),
  a single-key shortcut, Escape to clear then collapse, and focus handoff.
- SortableList, SortableItem, SortableHandle: drag-to-reorder on Motion Reorder with lift and settle
  springs, handles, horizontal lists, `onReorderEnd`, and keyboard reordering with announcements.
- ImageCompare: before/after slider (drag, click to jump, hover-follow, vertical) on a clip-path
  motion value, fading corner labels and a role=slider handle.
- Lightbox, LightboxTrigger: thumbnails that zoom into a full-screen viewer on a shared layout,
  with swipe, arrow keys, a filmstrip, captions, a live counter and focus return.
- Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, CarouselDots: native
  scroll-snap carousel with mouse drag momentum, morphing dots that double as an autoplay timer,
  pause button, loop, center align and a scale effect.

- Chart core (internal, `src/charts/core/`): dependency-free scales (linear, log, pow/sqrt,
  symlog, UTC/local time, band, point, ordinal, quantize), nice and calendar time ticks, Intl
  formatters, path generators (linear, step, monotone, natural, bump, area, radial, arc with
  padding and rounded corners, ribbon, rounded bar), pie, stack offsets and orders, treemap tiles,
  partition, sankey, force and beeswarm layouts, statistics, decimation, hit testing, label
  placement, automatic insights and summaries, shape morphing, palette helpers and the chart
  interaction store. Not exported yet; the chart entries build on it.
- Chart tokens (`--pui-chart-1..8`, sequential and diverging stops, grid, axis, crosshair,
  tooltip, up/down) in light and dark, with Tailwind keys such as `fill-pui-chart-1`.
- `charts` category for `npm run new`, with a starter line chart.
- `npm run bench:charts` prints the chart core perf budgets.
- `motion-presets`: public, server-safe springs, easings, durations, variants, `stagger`,
  `staggerDelay`, `exitFaster`, `reducedVariant` and `cssEasing`; new `--pui-ease-emphasized`,
  `--pui-duration-instant` and `--pui-duration-page` tokens.
- `RollingNumber`: odometer digits that roll per place, with Intl formatting.
- Hooks: `useElementSize`, `usePointerProximity`, `usePrefersReducedMotion` (public),
  `useScrollDirection`, `useScrollVelocity`.
- `DynamicIsland`: a status pill that springs between views (timer, music, call, upload, AI)
  and expands into rich panels, with polite state announcements.
- `MorphingDialog`: a card whose image, title and subtitle fly into a full modal dialog via
  shared layout, with focus trap, scroll lock and a reduced-motion crossfade.
- `ReactionButton`: like toggle with a particle burst, icon pop, rolling count and a long-press
  emoji tray (also ArrowUp or right-click).
- `HoldToConfirm`: press-and-hold destructive action with a two-tone fill sweep, check and pulse;
  Space and Enter hold too.
- `CardStack`: swipeable deck with drag, rotate and fling physics, like/skip stamps, arrow keys,
  undo and an imperative `actionsRef`.
- `HoloCard`: holographic foil card (rainbow, galaxy, metal) with glare, sparkle and idle shimmer
  that shift with a 3D tilt.
- `VariableProximity`: letters whose variable-font axes swell as the pointer gets close.
- `StickerPeel`: a sticker whose corner peels on hover or drag, with a paper back and curl shadow.
- `NavigationMenu`: Stripe-style top nav; a highlight slides between items and one floating panel
  morphs its size and position to each item's content (disclosure pattern, hover intent, Escape).
- `Command` and `CommandMenu`: fuzzy-ranked command palette (inline or ⌘K dialog) with groups,
  shortcuts, nested pages, a sliding highlight and the combobox + listbox pattern.
- `AnimatedBeam`: SVG beams between two elements with a traveling gradient pulse and glow.
- `DotGlobe`: dependency-free dotted globe on a 2D canvas with markers, great-circle arcs and
  drag-to-spin inertia.
- Theme presets: opt-in `themes.css` with 10 presets (default, midnight, sunset, forest, mono,
  neon, pastel, glass, ocean, rose) selected by `data-pui-theme`, in light and dark, nestable,
  contrast-tuned; new `--pui-font-sans/display/mono` and `--pui-surface-blur` tokens. Overlay
  surfaces (Popover, DropdownMenu, Dialog, Drawer, Toast, NavigationMenu) blur under `glass`.
- `ThemeSwitcher` and `useThemePreset`: preset picker with swatches painted in each preset's own
  tokens, a sliding ring, roving arrow keys, storage sync and a circle reveal.
- `theme-builder` (server-safe): `buildThemeCss`, `buildTheme`, `contrast` and `checkContrast`
  generate contrast-checked light + dark themes from a preset, hue, chroma, radius and font.
- `Calendar`: month grid on ISO date strings with single, range and multiple selection, a
  directional month slide, a month/year picker, min/max, disabled days, `dayContent` and the APG
  date-grid keyboard model. Intl labels only, no date library.
- `DatePicker`: date field with a popover calendar, typed input in the locale's order ("3/9",
  "Mar 9", "tomorrow", "+2w"), presets, range mode with `formatRange` text and a hidden ISO input.
- `getThemeInitScript`: `presetStorageKey` and `defaultPreset` apply the stored preset before paint.
- `Select`: styled single select (APG select-only combobox) with a sliding highlight, a check
  that draws itself in, typeahead, groups, descriptions, `renderValue` and a required-aware form input.
- `Combobox`: autocomplete on an `options` array with accent-insensitive filtering, highlighted
  matches, a springy list height, staggered results, groups, async `loading`, an empty state and
  a create row.
- `MultiSelect`: chips that pop and reflow inside the field, a "+N" overflow chip, `max`,
  Backspace removal, animated checkboxes and a count + clear footer.
- `ToggleGroup`, `ToggleGroupItem` and `Toggle`: single (sliding pill) or multiple toggle buttons
  with roving focus, three variants, and a standalone toggle with a pressed-icon swap.
- `NumberInput`: stepper field with press-and-hold acceleration, arrow/PageUp/Home/wheel stepping,
  Intl formats with locale-aware parsing, rolling odometer digits and a springy bump at the limits.
- `OtpInput`: one-time code boxes over a single `autocomplete="one-time-code"` input, with a
  sliding focus ring, popping characters, paste filtering, grouping, masking, an error shake and a
  staggered success fill.
- `TagInput`: free-text tags with Enter/comma (or custom) separators, paste splitting, validation,
  `max` with a counter, duplicate flash, Backspace-to-edit and inline ghost suggestions.
- `PasswordInput` and `estimatePasswordStrength`: reveal toggle with a blinking eye and drawn
  slash, segmented strength meter, live rules checklist and a Caps Lock hint.
- `HoverCard`: rich previews on hover or keyboard focus with open/close delays, a hoverable
  card, an optional arrow and touch taps that follow the link.
- `ContextMenu`: right-click, long-press, Shift+F10 or Menu-key menu placed at the pointer; every
  DropdownMenu part is re-exported under `ContextMenu*` names. Focus returns where it was.
- `Sidebar`: `SidebarProvider`, `Sidebar`, groups, items, nested `SidebarSub`, trigger and inset;
  the width springs between expanded, a 56 px icon rail with tooltips and off-canvas, with a
  sliding active pill, badges, an optional Cmd/Ctrl shortcut and a Drawer on mobile.
- `Collapsible`: headless disclosure with an auto-height animation, `forceMount` and `asChild`.
- `Breadcrumb`: trail with middle collapse into an ellipsis menu or inline expansion, sliding
  crumbs, custom separators and router links via `asChild`.
- `Pagination` and `paginationRange`: windowed pages with a sliding active pill, sliding numbers,
  jumping ellipses, first/last, links mode and a compact mode with a rolling page number.
## [1.0.0] - 2026-10-16

First release: 65 small, accessible React items built with TypeScript, Tailwind CSS v4 and Motion,
each available from the root barrel and from its own subpath.

### Components (33)

Accordion, Alert, Avatar, Badge, Button, Card, Checkbox, Chip, CopyButton, Dialog, Dock, Drawer,
DropdownMenu, IconButton, Input, Kbd, Popover, Progress, RadioGroup, Rating, RippleButton,
SegmentedControl, Separator, ShimmerButton, Skeleton, Slider, Spinner, Switch, Tabs, Textarea,
ThemeToggle, Toast, Tooltip

### Text effects (8)

GradientText, Highlighter, NumberTicker, ScrambleText, TextReveal, TextShimmer, TypingText,
WordRotate

### Motion effects (11)

BorderBeam, Magnetic, Marquee, OrbitingCircles, Reveal, ScrollProgress, ShineBorder, SmoothCursor,
SpotlightCard, Stagger, TiltCard

### Backgrounds (6)

AuroraBackground, DotPattern, GridPattern, Meteors, Particles, Ripple

### Hooks and utilities (8)

cn, getThemeInitScript, useClickOutside, useControllableState, useCopyToClipboard, useFocusTrap,
useMediaQuery, useMousePosition

### Package

- ESM and CJS builds with type declarations for both; `"use client"` on every client entry and
  server-safe `cn` and `theme-script` subpaths.
- `theme.css` (`--pui-*` design tokens for Tailwind v4 apps) and a prebuilt `styles.css` for apps
  without Tailwind.
- Light and dark themes, nested theme islands and scoped token overrides.
- Follows the OS reduced-motion setting by default, with SSR-safe hydration.
- React 18 and 19 support; Motion 11 to 14 as a peer.
- Showcase dashboard with live controls, generated JSX, props tables, copyable source and a
  Cmd/Ctrl+K command palette.
