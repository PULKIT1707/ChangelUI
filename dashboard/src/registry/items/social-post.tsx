import { Badge, Lightbox, SocialPost, type SocialPostMedia, type SocialPostProps } from "changelui";
import { useState } from "react";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type Source = "none" | "Skyline" | "Ripple";
type DemoProps = {
  variant: NonNullable<SocialPostProps["variant"]>;
  media: number;
  maxLines: number;
  verified: boolean;
  source: Source;
  stats: boolean;
};
const defaults: DemoProps = { variant: "card", media: 2, maxLines: 0, verified: true, source: "Skyline", stats: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["card", "plain"] },
  { type: "number", prop: "media", label: "Media", min: 0, max: 6, step: 1 },
  { type: "number", prop: "maxLines", label: "Max lines (0 = all)", min: 0, max: 6, step: 1 },
  { type: "boolean", prop: "verified", label: "Verified" },
  { type: "select", prop: "source", label: "Source", options: ["none", "Skyline", "Ripple"] },
  { type: "boolean", prop: "stats", label: "Counts" },
];

/** Generated landscape "photos" as SVG data URLs, so the demos need no image files. */
function scene(sky: [string, string], land: [string, string], sun: string, seed: number): string {
  const ridge = (y: number, amp: number, phase: number) =>
    Array.from({ length: 9 }, (_, i) => `${i * 50},${(y + Math.sin(i * 1.3 + phase + seed) * amp).toFixed(1)}`).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="400" height="250" fill="url(#s)"/><circle cx="${110 + seed * 37 % 200}" cy="${90 + seed * 13 % 40}" r="${26 + seed % 3 * 6}" fill="${sun}" opacity="0.9"/><polygon points="0,250 ${ridge(150, 22, 0)} 400,250" fill="${land[0]}"/><polygon points="0,250 ${ridge(190, 14, 2)} 400,250" fill="${land[1]}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
const PHOTOS: SocialPostMedia[] = [
  { src: scene(["#fbcf9c", "#f6857a"], ["#7a4b6e", "#3d2b4f"], "#fff3d6", 1), alt: "Sunset over hills, warm orange sky" },
  { src: scene(["#9fd7f5", "#e6f4fb"], ["#5c9c76", "#2f6b52"], "#fffbe8", 2), alt: "Green valley under a clear blue sky" },
  { src: scene(["#1f2a5c", "#6a4c93"], ["#2b2347", "#15112a"], "#f4f1ff", 3), alt: "Night ridge under a violet sky with a full moon" },
  { src: scene(["#ffd9e4", "#c7b7f5"], ["#8f7cc7", "#5b4a99"], "#fff", 4), alt: "Pastel dawn over lavender mountains" },
  { src: scene(["#c8f0e0", "#7cc6c0"], ["#3f8f8a", "#1f5d63"], "#f3fff9", 5), alt: "Teal lake shore in the morning" },
  { src: scene(["#ffe8a3", "#f2b04b"], ["#a6612b", "#6b3a1d"], "#fff8e1", 6), alt: "Desert dunes at golden hour" },
];

function SkylineMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M7.5 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6 3.8 3.8 0 0 1-.6 7.4z" />
    </svg>
  );
}
function RippleMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true" className="size-4">
      <circle cx="12" cy="12" r="3" />
      <circle cx="12" cy="12" r="8" opacity="0.55" />
    </svg>
  );
}
const SOURCES = { Skyline: { label: "Skyline", icon: <SkylineMark /> }, Ripple: { label: "Ripple", icon: <RippleMark /> } } as const;

const HOUR = 3_600_000;
const LAUNCH_TEXT =
  "We just shipped offline drafts 🎉\n\nWrite on the train, in a tunnel or on a plane: everything syncs the moment you are back online, with conflicts merged line by line. Huge thanks to @mia.ruiz and @leechen for months of work on this.\n\nRead the deep dive: https://example.com/blog/offline-drafts-deep-dive #buildinpublic #offlinefirst";

function Preview({ props }: { props: DemoProps }) {
  const [base] = useState(() => Date.now());
  const { variant, media, maxLines, verified, source, stats } = props;
  return (
    <div className={`w-full max-w-lg ${variant === "plain" ? "rounded-pui-xl bg-pui-background p-2" : ""}`}>
      <SocialPost
        variant={variant}
        author={{ name: "Notebook HQ", handle: "notebook.app", verified, href: "https://example.com/@notebook.app" }}
        text={LAUNCH_TEXT}
        media={PHOTOS.slice(0, media)}
        createdAt={base - 3 * HOUR - 12 * 60_000}
        stats={stats ? { replies: 128, reposts: 942, likes: 12_480, views: 384_200 } : undefined}
        href="https://example.com/@notebook.app/post/3kq2"
        source={source === "none" ? undefined : SOURCES[source]}
        maxLines={maxLines || undefined}
        mentionHref={(h) => `https://example.com/@${h}`}
        hashtagHref={(t) => `https://example.com/tags/${t}`}
      />
    </div>
  );
}

const WALL: { name: string; handle: string; text: string; hours: number; likes: number; verified?: boolean }[] = [
  { name: "Ada Park", handle: "adapark", text: "Switched our whole team to Notebook last month. The offline mode alone saved my Tuesday commute. 10/10.", hours: 2, likes: 214, verified: true },
  {
    name: "Diego Alvarez",
    handle: "dalvarez.dev",
    text: "Honest review after 6 months:\n\n• Search is instant, even on 40k notes\n• Sync has never lost a thing\n• The keyboard shortcuts sheet taught me more than the docs\n• Pricing is fair for teams under 20\n\nOnly wish: a native Linux app. @notebook.app please?",
    hours: 9,
    likes: 1_380,
  },
  { name: "Hana Sato", handle: "hana", text: "the new #darkmode is so good I stayed up writing until 2am. not sure if that is a feature or a bug", hours: 27, likes: 3_920 },
  { name: "Sam Okafor", handle: "samokafor", text: "We replaced three tools (wiki, task list, meeting notes) with one. Onboarding new hires went from a week to an afternoon.", hours: 50, likes: 642, verified: true },
  { name: "Priya Nair", handle: "priya.nair", text: "Tiny thing, but the way it keeps my cursor position when I switch devices is pure magic.", hours: 96, likes: 288 },
  { name: "Lena Fischer", handle: "lenaf", text: "Ran a 40-person workshop on it today with no hiccups. Live cursors, comments, the lot. https://example.com/workshop-recap", hours: 200, likes: 1_105 },
];

function WallDemo() {
  const [base] = useState(() => Date.now());
  return (
    <div className="w-full">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-pui-primary-text">Wall of love</p>
          <p className="text-xl font-bold tracking-tight text-pui-foreground">Loved by 40,000 writers</p>
        </div>
        <Badge variant="soft" tone="success">
          4.9 average
        </Badge>
      </div>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid">
        {WALL.map((p) => (
          <SocialPost
            key={p.handle}
            author={{ name: p.name, handle: p.handle, verified: p.verified }}
            text={p.text}
            createdAt={base - p.hours * HOUR}
            stats={{ likes: p.likes }}
            source={SOURCES.Skyline}
            maxLines={4}
          />
        ))}
      </div>
    </div>
  );
}

function GalleryDemo() {
  const [base] = useState(() => Date.now());
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <Lightbox images={PHOTOS} open={open} onOpenChange={setOpen} index={index} onIndexChange={setIndex} label="Ridge loop photos" className="w-full">
      <SocialPost
        author={{ name: "Trail Notes", handle: "trailnotes", verified: true }}
        text="Five days, 92 km and exactly one wrong turn. Favorite frames from the ridge loop 👇"
        media={PHOTOS}
        createdAt={base - 26 * HOUR}
        stats={{ replies: 41, reposts: 87, likes: 1_904 }}
        onMediaClick={(i) => {
          setIndex(i);
          setOpen(true);
        }}
        source={SOURCES.Ripple}
      />
    </Lightbox>
  );
}

function PlainDemo() {
  const [base] = useState(() => Date.now());
  return (
    <div className="flex w-full flex-col gap-3 rounded-pui-xl border border-pui-border bg-pui-muted/40 p-4">
      <p className="text-xs font-semibold tracking-wide text-pui-muted-foreground uppercase">From the community</p>
      <div className="rounded-pui-lg bg-pui-background p-3">
        <SocialPost
          variant="plain"
          author={{ name: "Mia Ruiz", handle: "mia.ruiz" }}
          text="Shipping offline drafts was the hardest sync problem I've worked on. Thread on how we merge edits line by line without a server round trip 🧵"
          createdAt={base - 40 * 60_000}
          stats={{ replies: 12, reposts: 30, likes: 410 }}
          href="https://example.com/@mia.ruiz/post/91"
        />
      </div>
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-72">
      <SocialPost
        appear={false}
        author={{ name: "Notebook HQ", handle: "notebook.app", verified: true }}
        text="We just shipped offline drafts 🎉 Write anywhere, sync later. #offlinefirst"
        stats={{ replies: 128, likes: 12_480 }}
        source={SOURCES.Skyline}
      />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ variant, media, maxLines, verified, source, stats }) =>
    [
      "<SocialPost",
      `  author={{ name: "Notebook HQ", handle: "notebook.app"${verified ? ", verified: true" : ""} }}`,
      "  text={post.text}",
      media > 0 ? "  media={post.images} // [{ src, alt }]" : null,
      "  createdAt={post.createdAt}",
      stats ? "  stats={{ replies: 128, reposts: 942, likes: 12480, views: 384200 }}" : null,
      '  href="https://example.com/@notebook.app/post/3kq2"',
      source === "none" ? null : `  source={{ label: "${source}", icon: <${source}Icon /> }}`,
      maxLines > 0 ? `  maxLines={${maxLines}}` : null,
      variant !== "card" ? `  variant="${variant}"` : null,
      "/>",
    ]
      .filter((line) => line !== null)
      .join("\n"),
  propsTable: propDocs<SocialPostProps>()([
    { name: "author", type: "{ name, handle?, avatar?, verified?, href? }", required: true, description: "Who posted it. Initials show without an avatar URL." },
    { name: "text", type: "string", required: true, description: "Post text; URLs, @mentions and #hashtags are picked out and line breaks kept." },
    { name: "media", type: "{ src, alt }[]", description: "Up to four in a grid; more add a +N tile." },
    { name: "createdAt", type: "string | number | Date", description: 'Relative on the client ("3h"), absolute on the server; the full date is the tooltip.' },
    { name: "stats", type: "{ replies?, reposts?, likes?, views? }", description: "Counts in compact notation (12.5K)." },
    { name: "href", type: "string", description: "Original post: the time links to it and a View post link is added." },
    { name: "source", type: "{ label: string; icon?: ReactNode }", description: "Network mark in the corner and the view link text." },
    { name: "maxLines", type: "number", description: "Clamp with an animated Show more toggle; focus inside opens it." },
    { name: "mentionHref", type: "(handle: string) => string", description: "Make mentions links." },
    { name: "hashtagHref", type: "(tag: string) => string", description: "Make hashtags links." },
    { name: "onMediaClick", type: "(index: number) => void", description: "Media tiles become buttons (open a lightbox)." },
    { name: "variant", type: '"card" | "plain"', default: '"card"', description: "Border and shadow, or none." },
    { name: "appear", type: "boolean", default: "true", description: "Fade up when scrolled into view; cards on screen at mount stay still." },
    { name: "locale", type: "string", default: '"en-US"', description: "Dates and compact counts." },
    { name: "labels", type: "Partial<SocialPostLabels>", description: "more, less, verified, view, viewOn, engagement, moreMedia, now, replies, reposts, likes, views." },
  ]),
  a11y: [
    "An article named by the author; the time is a <time> with the full date as its title, and the verified mark is an image named \"Verified account\".",
    'Counts are a list named "Engagement" whose items read "12.5K likes"; images keep their alt text and a +N tile says how many more there are.',
    "Links open in a new tab with rel=\"noopener noreferrer nofollow ugc\". No third-party script, iframe or tracker is loaded.",
  ],
  reducedMotion: "No entrance fade, no image zoom on hover and the Show more toggle opens without the height animation.",
  examples: [
    { title: "Wall of love", description: "Testimonials as posts in masonry columns, clamped to four lines.", Demo: WallDemo, wide: true },
    { title: "Gallery post", description: "Six photos: four tiles with +2, each opening a lightbox.", Demo: GalleryDemo },
    { title: "Plain, inside your own surface", description: "No border or shadow, for embedding in a card.", Demo: PlainDemo },
  ],
};
export default item;
