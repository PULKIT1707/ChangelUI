import { Badge, Button, CouponTicket, type CouponTicketProps } from "changelui";
import { useState } from "react";
import { toJsx } from "../../lib/to-jsx";
import { propDocs } from "../prop-docs";
import type { ControlSpec, ItemModule } from "../types";

type Expiry = "none" | "3 weeks" | "5 hours" | "expired";
type DemoProps = {
  tone: NonNullable<CouponTicketProps["tone"]>;
  orientation: NonNullable<CouponTicketProps["orientation"]>;
  expiry: Expiry;
  concealed: boolean;
  terms: boolean;
  code: string;
  discount: string;
};
const defaults: DemoProps = { tone: "primary", orientation: "horizontal", expiry: "3 weeks", concealed: false, terms: true, code: "AUTUMN25", discount: "25%" };
const controls: ControlSpec<DemoProps>[] = [
  { type: "select", prop: "tone", label: "Tone", options: ["primary", "success", "warning", "danger", "info", "neutral"] },
  { type: "select", prop: "orientation", label: "Orientation", options: ["horizontal", "vertical"] },
  { type: "select", prop: "expiry", label: "Expires", options: ["none", "3 weeks", "5 hours", "expired"] },
  { type: "boolean", prop: "concealed", label: "Tear-off reveal" },
  { type: "boolean", prop: "terms", label: "Terms" },
  { type: "text", prop: "code", label: "Code", maxLength: 16 },
  { type: "text", prop: "discount", label: "Discount", maxLength: 6 },
];

const TERMS = ["Valid on full-price items only.", "One use per account.", "Cannot be combined with other offers or used on gift cards."];
const OFFSET: Record<Expiry, number | null> = { none: null, "3 weeks": 21 * 86_400_000, "5 hours": 5 * 3_600_000 + 12 * 60_000, expired: -3_600_000 };

function useExpiry(expiry: Expiry) {
  const [base] = useState(() => Date.now());
  const offset = OFFSET[expiry];
  return offset === null ? undefined : base + offset;
}

function Preview({ props }: { props: DemoProps }) {
  const { expiry, terms, ...rest } = props;
  const expiresAt = useExpiry(expiry);
  return (
    <div className={rest.orientation === "vertical" ? "w-full max-w-72" : "w-full max-w-md"}>
      <CouponTicket
        key={`${rest.concealed}-${rest.orientation}`}
        {...rest}
        title="Autumn sale"
        description="On orders over $60, sitewide"
        expiresAt={expiresAt}
        terms={terms ? TERMS : undefined}
        action={
          <Button size="sm" variant="link" tone={rest.tone} className="h-auto p-0">
            Shop the sale
          </Button>
        }
      />
    </div>
  );
}

function WalletDemo() {
  const [base] = useState(() => Date.now());
  return (
    <div className="flex w-full flex-col gap-4">
      <CouponTicket code="WELCOME10" discount="10%" title="Welcome offer" description="Your first order" tone="info" expiresAt={base + 40 * 86_400_000} />
      <CouponTicket code="FLASH15" discount="$15" discountLabel="Off $75" title="Flash sale" description="Ends tonight" tone="warning" expiresAt={base + 3 * 3_600_000 + 40 * 60_000} />
      <CouponTicket code="SUMMER30" discount="30%" title="Summer clearance" description="Swimwear and sandals" tone="success" expiresAt={base - 2 * 86_400_000} />
    </div>
  );
}

const SUBTOTAL = 84;
function CheckoutDemo() {
  const [applied, setApplied] = useState(false);
  const [base] = useState(() => Date.now());
  const discount = applied ? SUBTOTAL * 0.2 : 0;
  return (
    <div className="flex w-full flex-col gap-4 rounded-pui-xl border border-pui-border bg-pui-surface p-4">
      <CouponTicket
        code="CART20"
        discount="20%"
        title="Saved for you"
        description="Applies to the items in your cart"
        expiresAt={base + 26 * 3_600_000}
        tone="danger"
        action={
          applied ? (
            <Badge size="sm" variant="soft" tone="success">
              Applied
            </Badge>
          ) : (
            <Button size="sm" tone="danger" onClick={() => setApplied(true)}>
              Apply to order
            </Button>
          )
        }
      />
      <dl className="flex flex-col gap-1.5 text-sm">
        <div className="flex justify-between text-pui-muted-foreground">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">${SUBTOTAL.toFixed(2)}</dd>
        </div>
        <div className="flex justify-between text-pui-success-text">
          <dt>CART20</dt>
          <dd className="tabular-nums">{applied ? `−$${discount.toFixed(2)}` : "—"}</dd>
        </div>
        <div className="flex justify-between border-t border-pui-border pt-1.5 font-semibold text-pui-foreground">
          <dt>Total</dt>
          <dd className="tabular-nums">${(SUBTOTAL - discount).toFixed(2)}</dd>
        </div>
      </dl>
      {applied ? (
        <Button size="sm" variant="ghost" tone="neutral" className="self-start" onClick={() => setApplied(false)}>
          Remove code
        </Button>
      ) : null}
    </div>
  );
}

function MobileDemo() {
  const [base] = useState(() => Date.now());
  return (
    <div className="mx-auto flex w-full max-w-64 flex-col gap-3 rounded-[2rem] border border-pui-border bg-pui-background p-4 shadow-pui-md">
      <p className="text-center text-xs font-medium text-pui-muted-foreground">Rewards</p>
      <CouponTicket
        orientation="vertical"
        concealed
        code="MEMBER40"
        discount="40%"
        discountLabel="Members"
        title="Members' week"
        description="Tear the tab to get your code"
        tone="primary"
        expiresAt={base + 6 * 86_400_000}
        terms="Members only. One redemption per account while the week lasts."
      />
    </div>
  );
}

function Mini() {
  return (
    <div aria-hidden="true" inert className="pointer-events-none w-60">
      <CouponTicket code="AUTUMN25" discount="25%" title="Autumn sale" description="Sitewide" />
    </div>
  );
}

const item: ItemModule<DemoProps> = {
  Preview,
  Mini,
  defaults,
  controls,
  snippet: ({ tone, orientation, expiry, concealed, terms, code, discount }) =>
    toJsx<Record<string, unknown>>(
      "CouponTicket",
      { code, discount, title: "Autumn sale", description: "On orders over $60", tone, orientation, concealed },
      { tone: "primary", orientation: "horizontal", concealed: false } as Record<string, unknown>,
    ).replace(
      " />",
      `${expiry === "none" ? "" : '\n  expiresAt="2026-11-30T23:59:00Z"'}${terms ? '\n  terms={["Valid on full-price items only.", "One use per account."]}' : ""}\n  onCopy={(code) => track(code)}\n/>`,
    ),
  propsTable: propDocs<CouponTicketProps>()([
    { name: "code", type: "string", required: true, description: "The promo code; the code button copies it." },
    { name: "discount", type: "ReactNode", required: true, description: 'Big value on the stub, "20%" or "$15".' },
    { name: "discountLabel", type: "ReactNode", default: '"OFF"', description: "Small line under the discount." },
    { name: "title", type: "ReactNode", required: true, description: "Offer name." },
    { name: "description", type: "ReactNode", description: "Conditions in one line." },
    { name: "expiresAt", type: "string | number | Date", description: "When the code stops working. Shows the date, a countdown near the end, then an Expired stamp." },
    { name: "urgentWithin", type: "number", default: "172800000", description: "ms left below which the chip counts down (48 hours)." },
    { name: "terms", type: "ReactNode | string[]", description: "Fine print in a disclosure; a list renders as bullets." },
    { name: "concealed", type: "boolean", default: "false", description: "Hide the code under a tab that tears off on press." },
    { name: "copyOnReveal", type: "boolean", default: "true", description: "Copy the code when the tab is torn off." },
    { name: "onReveal", type: "() => void", description: "The tab was torn off." },
    { name: "onCopy", type: "(code: string) => void", description: "The code reached the clipboard." },
    { name: "tone", type: "Tone", default: '"primary"', description: "Stub and accent color." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Stub on the left or on top (narrow cards)." },
    { name: "action", type: "ReactNode", description: "Call to action under the code." },
    { name: "locale", type: "string", default: '"en-US"', description: "Expiry date format." },
    { name: "labels", type: "Partial<CouponTicketLabels>", description: "copy, copied, reveal, expired, expires, endsIn, terms." },
  ]),
  a11y: [
    'A group named "Coupon: 25% off, Autumn sale"; the code button is named "Copy code AUTUMN25" and a polite status confirms the copy.',
    "A concealed code is hidden from screen readers and the tab order until the Reveal code tab is pressed; focus then moves to the code.",
    "Terms use a disclosure button with aria-expanded and aria-controls; an expired code button is disabled, not just greyed.",
  ],
  reducedMotion: "The tab fades instead of tearing away, the copy icon swaps without blur or burst, the urgent dot stops pulsing and the Expired stamp appears without its drop.",
  examples: [
    { title: "Wallet", description: "Active, ending tonight and expired offers side by side.", Demo: WalletDemo },
    { title: "Apply at checkout", description: "The action slot applies the code to the order directly.", Demo: CheckoutDemo },
    { title: "Tear-off on mobile", description: "Vertical ticket with a concealed code and plain-text terms.", Demo: MobileDemo },
  ],
};
export default item;
