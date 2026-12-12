import { Button, Input, StickyCta, type StickyCtaProps } from "changelui";
import { useRef, type ReactNode, type RefObject } from "react";
import { landscape, SCENES } from "../../lib/demo-art";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";
type DemoProps = {
  variant: NonNullable<StickyCtaProps["variant"]>;
  side: NonNullable<StickyCtaProps["side"]>;
  progress: boolean;
  dismissible: boolean;
  hideOnPricing: boolean;
};
const defaults: DemoProps = { variant: "bar", side: "bottom", progress: true, dismissible: false, hideOnPricing: true };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "variant", label: "Variant", options: ["bar", "floating"] },
  { type: "select", prop: "side", label: "Side", options: ["bottom", "top"] },
  { type: "boolean", prop: "progress", label: "Scroll progress" },
  { type: "boolean", prop: "dismissible", label: "Dismissible" },
  { type: "boolean", prop: "hideOnPricing", label: "Hide over pricing and footer" },
];
function Frame({
  scroller,
  height = "h-[520px]",
  width = "max-w-3xl",
  children,
  overlay,
}: {
  scroller: RefObject<HTMLDivElement | null>;
  height?: string;
  width?: string;
  children: ReactNode;
  overlay: ReactNode;
}) {
  return (
    <div className={`relative w-full ${width} overflow-hidden rounded-pui-xl border border-pui-border bg-pui-background text-pui-foreground shadow-pui-md`}>
      <div
        ref={scroller}
        role="region"
        tabIndex={0}
        aria-label="Scrollable demo page"
        className={`${height} overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pui-ring`}
      >
        {children}
      </div>
      {overlay}
    </div>
  );
}
const FEATURES = [
  ["Branch any step", "Retry, wait or split a workflow without code."],
  ["Schedules", "Run on a cron, a webhook or a change in a table."],
  ["Audit trail", "Every run, input and output kept for 90 days."],
  ["Secrets", "Keys live in a vault, never in the workflow."],
  ["Approvals", "Pause for a person and continue on their answer."],
  ["Templates", "Start from 80 workflows built by other teams."],
];
function Preview({ props }: { props: DemoProps }) {
  const { hideOnPricing, ...rest } = props;
  const scroller = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const pricing = useRef<HTMLElement>(null);
  const footer = useRef<HTMLElement>(null);
  return (
    <Frame
      scroller={scroller}
      overlay={
        <StickyCta
          key={`${props.side}-${props.dismissible}`}
          {...rest}
          strategy="absolute"
          container={scroller}
          watch={[hero]}
          hideWhen={hideOnPricing ? [pricing, footer] : undefined}
          label="Start a trial"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-pui-md bg-pui-primary text-xs font-bold text-pui-primary-foreground" aria-hidden="true">
            R
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold">Relay Pro</span>
            <span className="truncate text-xs text-pui-muted-foreground">14-day free trial, no card needed</span>
          </span>
          <Button size="sm" className="shrink-0">
            Start free trial
          </Button>
        </StickyCta>
      }
    >
      <div className="flex h-12 items-center justify-between border-b border-pui-border px-5">
        <span className="text-sm font-semibold">Relay</span>
        <span className="rounded-pui-full border border-pui-border px-2.5 py-0.5 text-[11px] text-pui-muted-foreground">Scroll inside ↓</span>
      </div>
      <section className="flex flex-col items-center gap-4 px-6 pt-14 pb-12 text-center">
        <h3 className="m-0 max-w-md text-3xl font-semibold tracking-tight">Automate the busywork between your tools</h3>
        <p className="m-0 max-w-sm text-sm text-pui-muted-foreground">Scroll past these buttons and the bar takes over. It steps aside over pricing and the footer, which have their own.</p>
        <div ref={hero} className="flex gap-2">
          <Button>Start free trial</Button>
          <Button variant="outline" tone="neutral">
            Book a demo
          </Button>
        </div>
      </section>
      <section className="grid grid-cols-2 gap-3 px-6 pb-12 sm:grid-cols-3">
        {FEATURES.map(([title, body]) => (
          <div key={title} className="flex flex-col gap-1 rounded-pui-lg border border-pui-border bg-pui-surface p-4">
            <span className="text-sm font-semibold">{title}</span>
            <span className="text-xs text-pui-muted-foreground">{body}</span>
          </div>
        ))}
      </section>
      <section className="mx-6 mb-12 rounded-pui-xl bg-pui-muted p-6">
        <p className="m-0 text-base font-medium">“We replaced four scripts and a cron box in an afternoon.”</p>
        <p className="m-0 mt-2 text-xs text-pui-muted-foreground">Priya Raman, platform lead</p>
      </section>
      <section className="flex flex-col gap-3 px-6 pb-12">
        <span className="text-xs font-semibold tracking-[0.16em] text-pui-muted-foreground uppercase">How it works</span>
        {[
          ["Connect", "Sign in to the tools you already use; Relay reads their events."],
          ["Describe", "Pick a trigger and the steps that should follow, or start from a template."],
          ["Watch it run", "Every run is logged with inputs and outputs, and failures retry on their own."],
        ].map(([title, body], i) => (
          <div key={title} className="flex gap-4 rounded-pui-lg border border-pui-border bg-pui-surface p-4">
            <span className="grid size-7 shrink-0 place-items-center rounded-pui-full bg-pui-primary/12 text-xs font-semibold text-pui-primary-text tabular-nums">{i + 1}</span>
            <span className="flex flex-col gap-1">
              <span className="text-sm font-semibold">{title}</span>
              <span className="text-xs text-pui-muted-foreground">{body}</span>
            </span>
          </div>
        ))}
      </section>
      <section className="grid grid-cols-3 gap-3 px-6 pb-12 text-center">
        {[
          ["12k", "teams"],
          ["4.1M", "runs a day"],
          ["99.98%", "uptime"],
        ].map(([n, l]) => (
          <div key={l} className="flex flex-col rounded-pui-lg bg-pui-muted px-3 py-4">
            <span className="text-xl font-semibold tabular-nums">{n}</span>
            <span className="text-xs text-pui-muted-foreground">{l}</span>
          </div>
        ))}
      </section>
      <section ref={pricing} aria-label="Pricing" className="grid grid-cols-2 gap-3 px-6 pb-12">
        {[
          ["Team", "$24", "For small teams"],
          ["Pro", "$64", "Approvals and audit"],
        ].map(([name, price, note]) => (
          <div key={name} className="flex flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-5">
            <span className="text-sm font-semibold">{name}</span>
            <span className="text-2xl font-semibold tabular-nums">
              {price}
              <span className="text-xs font-normal text-pui-muted-foreground"> / month</span>
            </span>
            <span className="text-xs text-pui-muted-foreground">{note}</span>
            <Button size="sm" variant={name === "Pro" ? "solid" : "outline"} tone={name === "Pro" ? "primary" : "neutral"}>
              Start free trial
            </Button>
          </div>
        ))}
      </section>
      <section className="flex flex-col gap-3 px-6 pb-12">
        {["Can I cancel any time?", "Do you have a free plan?", "Where is my data stored?"].map((q) => (
          <div key={q} className="rounded-pui-lg border border-pui-border px-4 py-3 text-sm">
            {q}
          </div>
        ))}
      </section>
      <footer ref={footer} className="flex flex-col items-center gap-3 border-t border-pui-border bg-pui-surface px-6 py-10 text-center">
        <span className="text-lg font-semibold">Ready when you are</span>
        <Button>Start free trial</Button>
      </footer>
    </Frame>
  );
}
function MobileDemo() {
  const scroller = useRef<HTMLDivElement>(null);
  const buy = useRef<HTMLDivElement>(null);
  const bundle = useRef<HTMLElement>(null);
  const art = landscape(SCENES[2]!, 4, 800, 1000);
  return (
    <Frame
      scroller={scroller}
      width="max-w-[340px]"
      height="h-[540px]"
      overlay={
        <StickyCta strategy="absolute" container={scroller} watch={[buy]} hideWhen={[bundle]} label="Buy this print">
          <img src={art} alt="" className="size-10 shrink-0 rounded-pui-md object-cover" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold">Desert dusk print</span>
            <span className="text-xs text-pui-muted-foreground tabular-nums">$48 · A3</span>
          </span>
          <Button size="sm">Add to bag</Button>
        </StickyCta>
      }
    >
      <img src={art} alt="Desert dusk art print" className="block aspect-[4/5] w-full object-cover" />
      <div className="flex flex-col gap-2 px-4 py-5">
        <span className="text-lg font-semibold">Desert dusk print</span>
        <span className="text-sm text-pui-muted-foreground">Giclée on 310 gsm cotton paper, signed and numbered.</span>
        <span className="text-xl font-semibold tabular-nums">$48</span>
        <div ref={buy} className="flex flex-col gap-2 pt-2">
          <Button>Add to bag</Button>
          <Button variant="outline" tone="neutral">
            Save for later
          </Button>
        </div>
      </div>
      <div className="flex flex-col gap-3 px-4 pb-6 text-sm text-pui-muted-foreground">
        <p className="m-0">Printed to order in 3 days. Ships flat in a rigid sleeve with tracking.</p>
        <p className="m-0">Frames are sold separately in oak, walnut and black.</p>
        <p className="m-0">Free returns within 30 days, no questions asked.</p>
        <p className="m-0">Each edition is limited to 150 prints.</p>
      </div>
      <dl className="mx-4 mb-6 grid grid-cols-2 gap-x-4 gap-y-3 rounded-pui-xl border border-pui-border p-4 text-xs">
        {[
          ["Size", "A3, 297 × 420 mm"],
          ["Paper", "310 gsm cotton rag"],
          ["Inks", "12-color archival"],
          ["Edition", "150, signed"],
          ["Ships in", "3 days"],
          ["Returns", "30 days, free"],
        ].map(([term, detail]) => (
          <div key={term} className="flex flex-col gap-0.5">
            <dt className="text-pui-muted-foreground">{term}</dt>
            <dd className="m-0 font-medium text-pui-foreground">{detail}</dd>
          </div>
        ))}
      </dl>
      <section aria-label="Reviews" className="flex flex-col gap-3 px-4 pb-6">
        <span className="text-sm font-semibold">Reviews</span>
        {[
          ["Ana", "The colors are even warmer in person. Arrived perfectly flat."],
          ["Tom", "Bought two for the hallway; the paper has a lovely texture."],
          ["Lea", "Fast shipping and a handwritten note in the sleeve."],
        ].map(([name, text]) => (
          <div key={name} className="flex flex-col gap-1 rounded-pui-lg bg-pui-muted p-3 text-xs">
            <span className="font-semibold text-pui-foreground">{name} · ★★★★★</span>
            <span className="text-pui-muted-foreground">{text}</span>
          </div>
        ))}
      </section>
      <section aria-label="You may also like" className="flex flex-col gap-3 px-4 pb-6">
        <span className="text-sm font-semibold">You may also like</span>
        <div className="grid grid-cols-2 gap-3">
          {[SCENES[0]!, SCENES[4]!, SCENES[6]!, SCENES[7]!].map((scene, i) => (
            <div key={scene.name} className="flex flex-col gap-1">
              <img src={landscape(scene, i + 9, 400, 400)} alt="" className="block aspect-square w-full rounded-pui-md object-cover" />
              <span className="text-xs font-medium">{scene.name}</span>
              <span className="text-xs text-pui-muted-foreground tabular-nums">$48</span>
            </div>
          ))}
        </div>
      </section>
      <section ref={bundle} className="mx-4 mb-6 flex flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
        <span className="text-sm font-semibold">Complete the look</span>
        <span className="text-xs text-pui-muted-foreground">Print and oak frame, $96</span>
        <Button size="sm">Add the bundle</Button>
      </section>
    </Frame>
  );
}
function ArticleDemo() {
  const scroller = useRef<HTMLDivElement>(null);
  const signup = useRef<HTMLFormElement>(null);
  return (
    <Frame
      scroller={scroller}
      width="max-w-xl"
      height="h-[420px]"
      overlay={
        <StickyCta strategy="absolute" container={scroller} threshold={160} hideWhen={[signup]} variant="floating" progress dismissible label="Newsletter">
          <span className="text-sm font-medium whitespace-nowrap">Get the weekly field notes</span>
          <Button size="sm" className="rounded-pui-full">
            Subscribe
          </Button>
        </StickyCta>
      }
    >
      <article className="flex flex-col gap-4 px-6 py-8 text-sm leading-relaxed text-pui-muted-foreground">
        <h3 className="m-0 text-2xl font-semibold tracking-tight text-pui-foreground">What we learned shipping a design system twice</h3>
        {[
          "The first version had every component anyone asked for. Nobody used half of them, and the half they used drifted in a year.",
          "The second time we started from the five screens that made money and only kept what those screens needed.",
          "Tokens came before components. Once color, radius and motion were variables, dark mode cost a week instead of a quarter.",
          "Every component got one owner, one changelog line per change and a demo that shows it doing real work.",
          "We stopped measuring adoption by imports and started measuring how many custom buttons were left in the product.",
          "Docs moved next to the code. A component without a live example did not ship, which killed most of the arguments early.",
          "Breaking changes got a codemod or they did not happen. Teams upgraded in minutes instead of planning a sprint for it.",
          "Accessibility checks ran on every pull request, so keyboard and screen reader bugs were caught before review.",
          "The biggest win was saying no: one select, one date picker, one way to show a toast across every product.",
        ].map((p) => (
          <p key={p.slice(0, 16)} className="m-0">
            {p}
          </p>
        ))}
        <form ref={signup} onSubmit={(e) => e.preventDefault()} className="mt-4 flex flex-col gap-2 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
          <span className="text-sm font-semibold text-pui-foreground">Get the weekly field notes</span>
          <div className="flex gap-2">
            <Input type="email" placeholder="you@example.com" aria-label="Email" className="flex-1" />
            <Button type="submit">Subscribe</Button>
          </div>
        </form>
      </article>
    </Frame>
  );
}
function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none relative h-28 w-64 overflow-hidden rounded-pui-lg border border-pui-border bg-pui-background">
      <div className="flex flex-col gap-2 p-3">
        <span className="block h-2 w-24 rounded-pui-full bg-pui-muted" />
        <span className="block h-2 w-40 rounded-pui-full bg-pui-muted" />
        <span className="block h-2 w-32 rounded-pui-full bg-pui-muted" />
      </div>
      <StickyCta open strategy="absolute" barClassName="py-2">
        <span className="flex-1 text-xs font-semibold">Relay Pro</span>
        <Button size="sm">Start trial</Button>
      </StickyCta>
    </div>
  );
}
const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ hideOnPricing, ...props }) =>
    toJsx<Record<string, unknown>>("StickyCta", props, { variant: "bar", side: "bottom", progress: false, dismissible: false }, "<p>Relay Pro</p>\n<Button>Start free trial</Button>").replace(
      "<StickyCta",
      `<StickyCta watch={[heroCtaRef]}${hideOnPricing ? " hideWhen={[pricingRef, footerRef]}" : ""}`,
    ),
  propsTable: propDocs<StickyCtaProps>()([
    { name: "children", type: "ReactNode", required: true, description: "A short pitch and the main action." },
    { name: "watch", type: "RefObject<Element>[]", description: "Calls to action to stand in for: the bar shows once all have scrolled out above the view." },
    { name: "hideWhen", type: "RefObject<Element>[]", description: "Sections with their own call to action; the bar hides while any is on screen." },
    { name: "container", type: "RefObject<HTMLElement>", description: "Scroll container. Default: the page." },
    { name: "side", type: '"bottom" | "top"', default: '"bottom"', description: "Edge it slides in from." },
    { name: "strategy", type: '"fixed" | "absolute"', default: '"fixed"', description: "Pin to the viewport, or to the nearest positioned ancestor for scroll boxes." },
    { name: "variant", type: '"bar" | "floating"', default: '"bar"', description: "Edge-to-edge bar or a centered capsule." },
    { name: "threshold", type: "number", default: "320", description: "Scroll px that shows it when nothing is watched." },
    { name: "open", type: "boolean", description: "Force shown or hidden." },
    { name: "onVisibleChange", type: "(visible: boolean) => void", description: "Shown or hidden." },
    { name: "dismissible", type: "boolean", default: "false", description: "Adds a close button; it stays closed until remount." },
    { name: "onDismiss", type: "() => void", description: "The close button was pressed." },
    { name: "progress", type: "boolean", default: "false", description: "Hairline that fills with scroll progress." },
    { name: "label", type: "string", default: '"Quick actions"', description: "Accessible name of the region." },
    { name: "barClassName", type: "string", description: "Classes for the inner bar." },
  ]),
  keyboard: [
    { keys: "Tab", action: "Reaches the bar's actions after the page content" },
    { keys: "Enter / Space", action: "Activate the focused action or the close button" },
  ],
  a11y: [
    "The bar is a labelled region that appears without moving focus, so reading is never interrupted.",
    "While focus is inside it stays put, even if a hideWhen section scrolls into view.",
    "Hidden means unmounted, so it never leaves invisible buttons in the tab order.",
  ],
  reducedMotion: "The bar fades in and out in place instead of sliding.",
  examples: [
    { title: "Mobile product page", description: "Takes over from Add to bag and steps aside for the bundle offer.", Demo: MobileDemo },
    { title: "Article newsletter", description: "No watched button: a floating capsule after 160px with reading progress, hidden over the inline signup.", Demo: ArticleDemo },
  ],
};
export default item;
