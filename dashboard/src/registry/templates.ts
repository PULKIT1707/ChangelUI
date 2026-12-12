import type { ComponentType } from "react";
// Copy-only templates (roadmap I-10): one file per block in templates/<slug>.tsx at the repo root.
// They are not part of the npm package; the dashboard previews them and serves their source.

export type TemplateGroup =
  | "Heroes"
  | "Navigation"
  | "Features"
  | "Pricing"
  | "Social proof"
  | "Conversion"
  | "Content"
  | "Support"
  | "Account"
  | "App"
  | "Pages"
  | "Styles";

export const TEMPLATE_GROUPS: readonly TemplateGroup[] = [
  "Heroes",
  "Navigation",
  "Features",
  "Pricing",
  "Social proof",
  "Conversion",
  "Content",
  "Support",
  "Account",
  "App",
  "Pages",
  "Styles",
];

export interface TemplateMeta {
  slug: string;
  title: string;
  group: TemplateGroup;
  description: string;
  keywords: string[];
  isNew?: boolean;
}

export interface TemplateEntry extends TemplateMeta {
  /** Repo-relative path of the template file. */
  file: string;
  load: () => Promise<ComponentType>;
  loadSource: () => Promise<string>;
}

export const templateMeta: TemplateMeta[] = [
  {
    slug: "hero-spotlight",
    title: "Hero: Spotlight",
    group: "Heroes",
    description: "Landing hero with a shimmer announcement pill, a masked word-by-word headline, light rays over a grid and a logo marquee.",
    keywords: ["landing", "hero", "header", "marketing", "split text", "light rays"],
    isNew: true,
  },
  {
    slug: "hero-product",
    title: "Hero: Product",
    group: "Heroes",
    description: "SaaS hero over an aurora with a morphing keyword, a tilting product window with a live chart, and a stat card trio.",
    keywords: ["saas", "hero", "dashboard", "analytics", "aurora", "stat cards"],
    isNew: true,
  },
  {
    slug: "hero-code",
    title: "Hero: Code",
    group: "Heroes",
    description: "Dev-tool hero with an install command (hover for a package card) and a terminal session that types itself out.",
    keywords: ["developer", "cli", "terminal", "install", "hero", "open source"],
    isNew: true,
  },
  {
    slug: "bento-features",
    title: "Bento features",
    group: "Features",
    description: "Feature grid that glows near the pointer: an integration hub with beams, a dot globe, a live sparkline and a framework marquee.",
    keywords: ["bento", "features", "grid", "beams", "globe", "showcase"],
    isNew: true,
  },
  {
    slug: "feature-tabs",
    title: "Feature tabs",
    group: "Features",
    description: "Auto-advancing feature tour: tabs grow to show their copy while a progress rail fills, the preview crossfades, and autoplay pauses on hover, focus or the pause button.",
    keywords: ["features", "tabs", "product tour", "autoplay", "showcase", "progress", "landing"],
    isNew: true,
  },
  {
    slug: "process-steps",
    title: "How it works",
    group: "Features",
    description: "Numbered steps on a beam that fills as you scroll; each step lights up when the beam reaches it and plays its own small live demo, with the time each step takes and the total in the header.",
    keywords: ["how it works", "steps", "process", "onboarding", "timeline", "scroll", "beam", "demo", "features", "marketing"],
    isNew: true,
  },
  {
    slug: "pricing-toggle",
    title: "Pricing toggle",
    group: "Pricing",
    description: "Monthly / yearly switch with a savings badge, rolling prices, plan cards that work as a radio group, and a beam on the popular plan.",
    keywords: ["pricing", "plans", "billing", "toggle", "subscription", "radio"],
    isNew: true,
  },
  {
    slug: "plan-compare",
    title: "Plan compare",
    group: "Pricing",
    description: "Comparison table with a sticky plan header, an only-show-differences switch that counts what it hides, column focus and a plan switcher on narrow screens.",
    keywords: ["pricing", "compare", "plans", "table", "features", "differences", "sticky header", "mobile"],
    isNew: true,
  },
  {
    slug: "testimonial-wall",
    title: "Testimonial wall",
    group: "Social proof",
    description: "Three columns of quotes drifting in alternating directions, with ratings and avatars. Pauses on hover and focus.",
    keywords: ["testimonials", "reviews", "quotes", "social proof", "marquee", "wall of love"],
    isNew: true,
  },
  {
    slug: "logo-cloud",
    title: "Logo cloud",
    group: "Social proof",
    description: "Two rows of customer logos drifting in opposite directions, fading at the edges and turning from grayscale to color on hover.",
    keywords: ["logos", "customers", "brands", "trusted by", "marquee"],
    isNew: true,
  },
  {
    slug: "faq",
    title: "FAQ",
    group: "Support",
    description: "Searchable, topic-filtered questions in a separated accordion with highlighted matches, an empty state and a support card.",
    keywords: ["faq", "questions", "help", "accordion", "search", "support"],
    isNew: true,
  },
  {
    slug: "cta-banner",
    title: "CTA banner",
    group: "Conversion",
    description: "Closing call to action on a drifting gradient mesh that follows the pointer, a rising headline and a confetti button, plus a compact upsell strip.",
    keywords: ["cta", "call to action", "banner", "gradient mesh", "confetti", "upsell"],
    isNew: true,
  },
  {
    slug: "waitlist",
    title: "Waitlist",
    group: "Conversion",
    description: "Pre-launch signup whose form morphs into a place-in-line pill with confetti, a ticking counter, a referral link and a live feed of signups.",
    keywords: ["waitlist", "signup", "launch", "beta", "email", "referral", "live feed"],
    isNew: true,
  },
  {
    slug: "navbar-shrink",
    title: "Navbar: Shrink",
    group: "Navigation",
    description: "Sticky header that shrinks and frosts on scroll, folds its announcement bar away going down, with mega menus, a theme picker and a mobile drawer.",
    keywords: ["navbar", "header", "navigation", "sticky", "mega menu", "scroll", "drawer"],
    isNew: true,
  },
  {
    slug: "footer-mega",
    title: "Footer: Mega",
    group: "Navigation",
    description: "Large footer under a wave edge: newsletter, four link columns that fold on narrow screens, a status pill, shortcuts, theme and language pickers.",
    keywords: ["footer", "links", "newsletter", "sitemap", "waves", "status"],
    isNew: true,
  },
  {
    slug: "changelog",
    title: "Changelog",
    group: "Content",
    description: "Release notes on a timeline with version badges, a type filter with counts, entries that fade up on scroll, copyable links and a subscribe box.",
    keywords: ["changelog", "release notes", "timeline", "updates", "versions", "what's new"],
    isNew: true,
  },
  {
    slug: "auth-card",
    title: "Auth card",
    group: "Account",
    description: "Two-step sign in / sign up: email and password with a strength meter, passkey and SSO, then a 6-digit code that shakes on a wrong guess.",
    keywords: ["auth", "login", "sign in", "sign up", "otp", "password", "verification", "2fa"],
    isNew: true,
  },
  {
    slug: "settings-page",
    title: "Settings page",
    group: "Account",
    description: "Account settings with a scroll-following section nav that marks sections with unsaved edits, validated fields, a save bar that springs up while the form is dirty (Mod+S, leave warning) and a typed-confirmation danger zone.",
    keywords: ["settings", "preferences", "profile", "account", "unsaved changes", "save bar", "danger zone", "form", "notifications"],
    isNew: true,
  },
  {
    slug: "dashboard-shell",
    title: "Dashboard shell",
    group: "App",
    description: "Full app frame: collapsible sidebar, command palette, KPI stat cards, a deploy heatmap and a sortable orders table with toast-confirmed actions.",
    keywords: ["dashboard", "admin", "app shell", "sidebar", "command palette", "table", "kpi"],
    isNew: true,
  },
  {
    slug: "saas-metrics",
    title: "SaaS metrics",
    group: "App",
    description: "Revenue dashboard where every panel moves together: one period switch, and a plan picked in the radial plan mix narrows the KPI cards, the stacked MRR chart and the expansion list, plus a radial clock of trial starts.",
    keywords: ["saas", "metrics", "mrr", "revenue", "analytics", "dashboard", "churn", "kpi", "charts", "subscriptions"],
    isNew: true,
  },
  {
    slug: "product-analytics",
    title: "Product analytics",
    group: "App",
    description: "Usage dashboard that filters as one: a platform pick narrows every panel, a day picked in the calendar or the DAU chart shows on both, the DAU chart writes its own notes, and a usage clock marks the best hours to send a notification.",
    keywords: ["product analytics", "dau", "retention", "usage", "engagement", "dashboard", "calendar heatmap", "insights", "features", "charts"],
    isNew: true,
  },
  {
    slug: "trading-desk",
    title: "Trading desk",
    group: "App",
    description: "Watchlist, candlesticks and an RSI pane that share one crosshair and one zoom window, with a position card and allocation rings that switch the symbol for every panel.",
    keywords: ["trading", "finance", "stocks", "candlestick", "rsi", "watchlist", "portfolio", "market", "dashboard", "charts"],
    isNew: true,
  },
  {
    slug: "order-receipt",
    title: "Order receipt",
    group: "Pages",
    description: "Post-checkout page built around the next questions: a drawn check with a copyable order number, the delivery window with an Add to calendar file, a status tracker, a change-or-cancel window that counts down, items, totals that count up and a referral code.",
    keywords: ["order", "confirmation", "receipt", "checkout", "thank you", "ecommerce", "tracking", "delivery", "calendar", "referral"],
    isNew: true,
  },
  {
    slug: "status-page",
    title: "Status page",
    group: "Support",
    description: "Status page built for mid-incident visits: a banner that names what is broken and since when, the open incident as a timeline of updates, 90 days of uptime bars per component you can hover or step through with the arrow keys, past incidents and a subscribe box for email, SMS or a webhook per component.",
    keywords: ["status", "uptime", "incident", "outage", "monitoring", "sla", "health", "subscribe", "operations", "bars"],
    isNew: true,
  },
  {
    slug: "integrations",
    title: "Integrations directory",
    group: "App",
    description: "Integration catalog you can search (press /) with highlighted matches, category filters with live counts, a connected-only switch, cards that re-flow as filters change and a drawer that lists what each integration can read and write, its setup steps and a Connect button with progress.",
    keywords: ["integrations", "marketplace", "apps", "directory", "connect", "oauth", "search", "filters", "catalog", "drawer"],
    isNew: true,
  },
  {
    slug: "not-found",
    title: "404: Lost in space",
    group: "Pages",
    description: "Glitching 404 over a starfield that jumps to warp while you hover the way home, with a quick search over popular pages.",
    keywords: ["404", "not found", "error page", "starfield", "glitch", "search"],
    isNew: true,
  },
  {
    slug: "event-landing",
    title: "Event landing",
    group: "Pages",
    description: "A conference or meetup page with a sunburst hero, countdown and add-to-calendar, a two-day agenda with track filters and a starred My schedule view, a speaker grid over a Memphis pattern, and ticket tiers with seats left, a quantity stepper and a live total.",
    keywords: ["event", "conference", "meetup", "agenda", "schedule", "speakers", "tickets", "countdown", "landing"],
    isNew: true,
  },
  {
    slug: "portfolio",
    title: "Portfolio",
    group: "Pages",
    description: "A one-page designer portfolio with a cloudy hero, a cut-out name and a scribbled correction, filterable case studies with an exploded layer view, developing photos and a record player, launch-priced packages, and a validated contact form over terrazzo.",
    keywords: ["portfolio", "personal site", "designer", "freelance", "case studies", "about me", "contact form", "landing"],
    isNew: true,
  },
  {
    slug: "brand-kit",
    title: "Brand kit",
    group: "Pages",
    description: "A one-page brand guidelines site: a hero over turning gradient blinds with a handwritten sign-off, swatches that copy their token, a type specimen, clay buttons, woven patterns, an audience pictogram and a download that prints a receipt of the kit.",
    keywords: ["brand", "brand guidelines", "style guide", "design system", "colors", "typography", "brand kit", "identity", "assets", "download"],
    isNew: true,
  },
  {
    slug: "link-in-bio",
    title: "Link in bio",
    group: "Pages",
    description: "A creator profile page with an avatar, social row, pinned and grouped links with visit counts, a copy-link share button, an accent switcher over fluted glass and a newsletter signup that confirms with a drawn check.",
    keywords: ["link in bio", "linktree", "profile", "creator", "links", "social", "bio", "newsletter", "mobile"],
    isNew: true,
  },
  {
    slug: "style-minimalism",
    title: "Style: Minimalism",
    group: "Styles",
    description: "An architecture studio site with one typeface, one accent, hairline rules and wide margins. A filterable project index dims the other rows while you hover or focus one.",
    keywords: ["minimalism", "minimal", "design style", "portfolio", "architecture", "whitespace", "typography", "index", "studio"],
    isNew: true,
  },
  {
    slug: "style-maximalism",
    title: "Style: Maximalism",
    group: "Styles",
    description: "A music festival page that layers clashing colour blocks, stripes and dots under giant mixed-typeface headlines, with a spinning sticker, a lineup marquee and a day picker whose stage cards you can star into a plan.",
    keywords: ["maximalism", "maximal", "design style", "festival", "music", "bold", "pattern", "marquee", "lineup", "stickers"],
    isNew: true,
  },
  {
    slug: "style-glassmorphism",
    title: "Style: Glassmorphism",
    group: "Styles",
    description: "A smart-home dashboard of frosted panels over drifting colour blobs: weather, a scene picker, light switches with brightness sliders and an hourly energy chart.",
    keywords: ["glassmorphism", "glass", "frosted", "blur", "design style", "smart home", "dashboard", "iot", "weather", "energy"],
    isNew: true,
  },
  {
    slug: "style-neumorphism",
    title: "Style: Neumorphism",
    group: "Styles",
    description: "A thermostat app pressed out of one soft surface: a raised dial that works as a keyboard slider, inset mode buttons, an eco switch and the day's schedule.",
    keywords: ["neumorphism", "soft ui", "design style", "thermostat", "dial", "slider", "smart home", "shadows", "controls"],
    isNew: true,
  },
  {
    slug: "style-claymorphism",
    title: "Style: Claymorphism",
    group: "Styles",
    description: "A playful habit tracker made of puffy pastel clay: squishy check buttons that fill a ring and grow the streak, a weekly bar row and a reward jar that fills with coins.",
    keywords: ["claymorphism", "clay", "design style", "habit tracker", "pastel", "playful", "streak", "rewards", "3d"],
    isNew: true,
  },
  {
    slug: "style-brutalism",
    title: "Style: Brutalism",
    group: "Styles",
    description: "A community radio site left raw: system fonts, thick black rules, underlined links and one loud red, with a ticker, an on-air light, a day picker over a plain schedule table and an archive.",
    keywords: ["brutalism", "brutalist", "design style", "radio", "schedule", "table", "raw", "monospace", "ticker"],
    isNew: true,
  },
  {
    slug: "style-neo-brutalism",
    title: "Style: Neo Brutalism",
    group: "Styles",
    description: "An invoicing app landing page with thick outlines, hard offset shadows and flat bright fills: buttons that press into their shadow, a wobbling sticker, feature cards and pricing with a yearly switch.",
    keywords: ["neo brutalism", "neubrutalism", "design style", "landing", "saas", "pricing", "hard shadow", "bold", "invoices"],
    isNew: true,
  },
  {
    slug: "style-skeuomorphism",
    title: "Style: Skeuomorphism",
    group: "Styles",
    description: "A music player built as a vintage hi-fi deck: walnut case, brushed aluminium, a glowing LCD with turning reels, swinging VU needles, domed buttons, a knurled volume knob that works as a slider and a pencilled tracklist.",
    keywords: ["skeuomorphism", "skeuomorphic", "design style", "music player", "hi-fi", "cassette", "vu meter", "knob", "realistic", "retro"],
    isNew: true,
  },
  {
    slug: "style-flat",
    title: "Style: Flat design",
    group: "Styles",
    description: "A budget app in solid flat colour with no shadows or gradients: summary tiles, a donut whose legend filters the spending list, and simple geometric category icons.",
    keywords: ["flat design", "flat", "design style", "budget", "finance", "donut", "expenses", "colour", "icons"],
    isNew: true,
  },
  {
    slug: "style-material",
    title: "Style: Material design",
    group: "Styles",
    description: "A Material 3 notes app: navigation rail with a pill indicator, rounded search bar, filter chips, tonal cards, ink ripples, an extended FAB and an archive snackbar with Undo.",
    keywords: ["material design", "material 3", "material you", "design style", "notes", "chips", "fab", "ripple", "snackbar", "navigation rail"],
    isNew: true,
  },
  {
    slug: "style-bento",
    title: "Style: Bento UI",
    group: "Styles",
    description: "A designer's personal page as a bento box: one grid of rounded tiles in mixed sizes for intro, location map, now playing, a visits chart, selected work, tools and a copy-email tile.",
    keywords: ["bento", "bento ui", "bento grid", "design style", "portfolio", "personal site", "tiles", "profile", "link in bio"],
    isNew: true,
  },
  {
    slug: "style-y2k",
    title: "Style: Y2K design",
    group: "Styles",
    description: "A turn-of-the-millennium fan site: chrome and iridescent gradients, glossy aqua pill buttons, twinkling sparkles, a news marquee, a buddy list with away messages, a hit counter and a guestbook you can sign.",
    keywords: ["y2k", "y2k design", "design style", "2000s", "chrome", "iridescent", "glossy", "fan site", "guestbook", "nostalgia"],
    isNew: true,
  },
  {
    slug: "style-retro",
    title: "Style: Retro design",
    group: "Styles",
    description: "A 1970s diner menu with sunset stripes, mustard and burnt orange, chunky serif type, halftone dots and a spinning starburst, with menu tabs and an order slip that keeps a running total.",
    keywords: ["retro", "retro design", "design style", "70s", "vintage", "diner", "menu", "restaurant", "order", "sunset"],
    isNew: true,
  },
  {
    slug: "style-cyberpunk",
    title: "Style: Cyberpunk",
    group: "Styles",
    description: "A neon gig board for netrunners: clipped-corner panels, acid yellow, cyan and magenta glows, scanlines, a glitching headline and a lit skyline, with contract picking, risk bars, a threat gauge and accept.",
    keywords: ["cyberpunk", "design style", "neon", "futuristic", "hud", "glitch", "sci-fi", "job board", "dark", "scanlines"],
    isNew: true,
  },
  {
    slug: "style-editorial",
    title: "Style: Editorial design",
    group: "Styles",
    description: "A magazine long-read with a masthead, oversized serif headline and deck, drop cap, two-column body, pull quote, captioned illustration, a by-the-numbers sidebar, text-size control and reading progress.",
    keywords: ["editorial", "editorial design", "design style", "magazine", "article", "long read", "typography", "serif", "blog", "drop cap"],
    isNew: true,
  },
];

// Each template module is its own lazy chunk; sources load as raw text for the Code tab.
const modules = import.meta.glob<{ default: ComponentType }>("../../../templates/*.tsx");
const sources = import.meta.glob<string>("../../../templates/*.tsx", { query: "?raw", import: "default" });

export const templates: TemplateEntry[] = templateMeta.flatMap((meta) => {
  const key = `../../../templates/${meta.slug}.tsx`;
  const loadModule = modules[key];
  const loadRaw = sources[key];
  if (!loadModule || !loadRaw) return [];
  return [
    {
      ...meta,
      file: `templates/${meta.slug}.tsx`,
      load: () => loadModule().then((module) => module.default),
      loadSource: loadRaw,
    },
  ];
});

export function getTemplate(slug: string): TemplateEntry | undefined {
  return templates.find((entry) => entry.slug === slug);
}

/** Library subpaths a template imports (`changelui/<name>`), in source order, deduped. */
export function templateUses(source: string): string[] {
  const names = new Set<string>();
  for (const match of source.matchAll(/from\s+["']changelui\/([a-z0-9-]+)["']/g)) {
    if (match[1]) names.add(match[1]);
  }
  return [...names];
}
