/**
 * Settings page. A section nav that follows the scroll (with a dot on sections that have unsaved
 * edits), one card per section, an unsaved-changes bar that springs up as soon as the form differs
 * from what's saved (Save / Discard, Mod+S, a leave-page warning while dirty) and a danger zone
 * whose delete needs the workspace name typed out.
 *
 * Copy-only template. It owns its scroll area (the frame below is 820px tall) so the sticky nav
 * and save bar work inside any app shell; drop the fixed height if your page scrolls the window.
 * Render <Toaster /> once at your app root (from changelui/toast) so the toasts show.
 * Wrap your app in <MotionConfig reducedMotion="user">.
 */
import { Avatar } from "changelui/avatar";
import { Badge } from "changelui/badge";
import { Button } from "changelui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "changelui/dialog";
import { FormField } from "changelui/form-field";
import { Input } from "changelui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "changelui/input-group";
import { SegmentedControl, SegmentedControlItem } from "changelui/segmented-control";
import { Switch } from "changelui/switch";
import { Textarea } from "changelui/textarea";
import { toast } from "changelui/toast";
import { usePrefersReducedMotion } from "changelui/use-prefers-reduced-motion";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

interface Settings {
  name: string;
  username: string;
  email: string;
  bio: string;
  mentions: boolean;
  digest: boolean;
  product: boolean;
  channel: string;
  theme: string;
  accent: string;
  reduceMotion: boolean;
  twoFactor: boolean;
}

const SAVED: Settings = {
  name: "Maya Lindqvist",
  username: "maya",
  email: "maya@northwind.studio",
  bio: "Product designer. I make the empty states nobody notices.",
  mentions: true,
  digest: true,
  product: false,
  channel: "email",
  theme: "system",
  accent: "indigo",
  reduceMotion: false,
  twoFactor: false,
};

type SectionId = "profile" | "notifications" | "appearance" | "security" | "danger";

const SECTIONS: { id: SectionId; label: string; fields: (keyof Settings)[] }[] = [
  { id: "profile", label: "Profile", fields: ["name", "username", "email", "bio"] },
  { id: "notifications", label: "Notifications", fields: ["mentions", "digest", "product", "channel"] },
  { id: "appearance", label: "Appearance", fields: ["theme", "accent", "reduceMotion"] },
  { id: "security", label: "Security", fields: ["twoFactor"] },
  { id: "danger", label: "Danger zone", fields: [] },
];

const ACCENTS = [
  { id: "indigo", label: "Indigo", className: "bg-pui-chart-1" },
  { id: "teal", label: "Teal", className: "bg-pui-chart-2" },
  { id: "amber", label: "Amber", className: "bg-pui-chart-3" },
  { id: "rose", label: "Rose", className: "bg-pui-chart-4" },
  { id: "pink", label: "Pink", className: "bg-pui-chart-5" },
];

const TAKEN = new Set(["admin", "support", "help", "root", "maya.l"]);
const WORKSPACE = "northwind-studio";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Card({ id, title, description, tone, children, footer }: { id: SectionId; title: string; description: string; tone?: "danger"; children: ReactNode; footer?: ReactNode }) {
  return (
    <section
      id={`settings-${id}`}
      data-section={id}
      aria-labelledby={`settings-${id}-title`}
      className={`scroll-mt-6 overflow-hidden rounded-pui-xl border bg-pui-surface shadow-pui-sm ${tone === "danger" ? "border-pui-danger/40" : "border-pui-border"}`}
    >
      <div className="px-5 pt-5 pb-1 sm:px-6">
        <h2 id={`settings-${id}-title`} className={`text-base font-semibold ${tone === "danger" ? "text-pui-danger-text" : "text-pui-foreground"}`}>
          {title}
        </h2>
        <p className="mt-1 text-sm text-pui-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">{children}</div>
      {footer ? <div className="border-t border-pui-border bg-pui-muted/40 px-5 py-3 text-xs text-pui-muted-foreground sm:px-6">{footer}</div> : null}
    </section>
  );
}

function ToggleRow({ title, description, checked, onCheckedChange, badge }: { title: string; description: string; checked: boolean; onCheckedChange: (v: boolean) => void; badge?: ReactNode }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-pui-foreground">
          {title}
          {badge}
        </label>
        <p id={`${id}-d`} className="mt-0.5 text-sm text-pui-muted-foreground">
          {description}
        </p>
      </div>
      <Switch id={id} aria-describedby={`${id}-d`} checked={checked} onCheckedChange={onCheckedChange} className="mt-0.5 shrink-0" />
    </div>
  );
}

function SessionRow({ device, place, current, onSignOut }: { device: string; place: string; current?: boolean; onSignOut?: () => void }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center rounded-pui-lg bg-pui-muted text-pui-muted-foreground">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-4">
          {device.includes("iPhone") ? <path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18h.01" /> : <path d="M4 5h16a1 1 0 0 1 1 1v10H3V6a1 1 0 0 1 1-1zM2 20h20" />}
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-sm font-medium text-pui-foreground">
          {device}
          {current ? (
            <Badge tone="success" dot>
              This device
            </Badge>
          ) : null}
        </div>
        <div className="truncate text-xs text-pui-muted-foreground">{place}</div>
      </div>
      {current ? null : (
        <Button size="sm" variant="outline" tone="neutral" onClick={onSignOut}>
          Sign out
        </Button>
      )}
    </div>
  );
}

export default function SettingsPage() {
  const reduced = usePrefersReducedMotion();
  const [saved, setSaved] = useState<Settings>(SAVED);
  const [draft, setDraft] = useState<Settings>(SAVED);
  const [saving, setSaving] = useState(false);
  const [active, setActive] = useState<SectionId>("profile");
  const [sessions, setSessions] = useState([
    { id: "s2", device: "iPhone 15 · Safari", place: "Stockholm, Sweden · 2 hours ago" },
    { id: "s3", device: "Windows · Edge", place: "Berlin, Germany · 6 days ago" },
  ]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const changed = (Object.keys(draft) as (keyof Settings)[]).filter((k) => draft[k] !== saved[k]);
  const dirty = changed.length > 0;
  const nameError = draft.name.trim().length < 2;

  const save = async () => {
    if (!dirty || saving) return;
    if (nameError) {
      toast.danger("Fix the highlighted field first");
      document.getElementById("settings-name")?.focus();
      return;
    }
    setSaving(true);
    await wait(900);
    setSaved(draft);
    setSaving(false);
    toast.success("Settings saved", { description: `${changed.length} ${changed.length === 1 ? "change" : "changes"} applied.` });
  };
  const discard = () => {
    setDraft(saved);
    setResetKey((k) => k + 1);
  };

  // Mod+S saves; leaving with unsaved edits asks first.
  const saveRef = useRef(save);
  useEffect(() => {
    saveRef.current = save;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  /** Set by a nav click; cleared when the person scrolls by hand. */
  const pinned = useRef(false);
  // Scroll spy: the last section whose top has passed a line 30% down the scroll area is active
  // (the last one once the area is scrolled to the end).
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      // A nav click keeps its section while the smooth scroll runs and after it lands (even at the
      // bottom), until the person scrolls by hand.
      if (pinned.current) return;
      const line = root.getBoundingClientRect().top + root.clientHeight * 0.3;
      const atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 2;
      let current: SectionId = SECTIONS[0]?.id ?? "profile";
      for (const s of SECTIONS) {
        const el = document.getElementById(`settings-${s.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      setActive(atEnd ? "danger" : current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Scrolling by hand takes over from a nav click.
    const unpin = () => {
      pinned.current = false;
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    root.addEventListener("scroll", onScroll, { passive: true });
    for (const type of inputs) root.addEventListener(type, unpin, { passive: true });
    return () => {
      root.removeEventListener("scroll", onScroll);
      for (const type of inputs) root.removeEventListener(type, unpin);
      cancelAnimationFrame(frame);
    };
  }, []);
  // Scrolls only this page's scroll area, never the window around it.
  const jump = (id: SectionId) => {
    const root = scrollRef.current;
    const el = document.getElementById(`settings-${id}`);
    if (!root || !el) return;
    setActive(id);
    const top = root.scrollTop + el.getBoundingClientRect().top - root.getBoundingClientRect().top - 24;
    pinned.current = true;
    root.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  const dirtySections = new Set(SECTIONS.filter((s) => s.fields.some((f) => changed.includes(f))).map((s) => s.id));

  return (
    <div ref={scrollRef} className="relative h-[820px] overflow-y-auto bg-pui-background text-pui-foreground [scrollbar-gutter:stable]">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:px-8 lg:grid-cols-[200px_minmax(0,1fr)]">
        <header className="lg:col-span-2">
          <p className="text-sm text-pui-muted-foreground">Northwind Studio</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Settings</h1>
        </header>

        <nav aria-label="Settings sections" className="lg:sticky lg:top-8 lg:self-start">
          <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
            {SECTIONS.map((s) => {
              const isActive = active === s.id;
              return (
                <li key={s.id} className="shrink-0">
                  <a
                    href={`#settings-${s.id}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      jump(s.id);
                    }}
                    className={`relative isolate flex items-center gap-2 rounded-pui-md px-3 py-1.5 text-sm transition-colors outline-hidden focus-visible:outline-2 focus-visible:outline-pui-ring ${isActive ? "font-medium text-pui-foreground" : "text-pui-muted-foreground hover:text-pui-foreground"} ${s.id === "danger" ? "lg:mt-3" : ""}`}
                  >
                    {isActive ? (
                      <motion.span layoutId="settings-nav-pill" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }} className="absolute inset-0 -z-10 rounded-pui-md bg-pui-muted" />
                    ) : null}
                    {s.label}
                    {dirtySections.has(s.id) ? <span aria-label="unsaved changes" className="ms-auto size-1.5 rounded-pui-full bg-pui-warning" /> : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-col gap-6">
          <div key={resetKey} className="flex min-w-0 flex-col gap-6">
            <Card id="profile" title="Profile" description="How you appear to people in this workspace." footer="Your email is only visible to workspace admins.">
              <div className="flex items-center gap-4">
                <Avatar name={draft.name || "?"} size="xl" />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" tone="neutral" onClick={() => toast("Photo upload is up to your app")}>
                    Upload photo
                  </Button>
                  <Button size="sm" variant="ghost" tone="neutral">
                    Remove
                  </Button>
                </div>
              </div>
              <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                <FormField
                  id="settings-name"
                  label="Display name"
                  value={draft.name}
                  onValueChange={(v) => set("name", v)}
                  required
                  validate={(v) => (v.trim().length < 2 ? "Use at least 2 characters" : undefined)}
                >
                  {(control) => <Input {...control} autoComplete="name" />}
                </FormField>
                <FormField
                  label="Username"
                  value={draft.username}
                  onValueChange={(v) => set("username", v.toLowerCase())}
                  validate={(v) => (/^[a-z0-9._-]{2,24}$/.test(v) ? undefined : "2–24 letters, numbers, dots or dashes")}
                  validateAsync={async (v, { signal }) => {
                    await wait(500);
                    if (signal.aborted || v === saved.username) return undefined;
                    return TAKEN.has(v) ? `@${v} is taken` : undefined;
                  }}
                  successMessage={draft.username !== saved.username ? "Available" : undefined}
                >
                  {(control) => (
                    <InputGroup>
                      <InputGroupAddon>
                        <InputGroupText>northwind.app/</InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput {...control} autoComplete="username" spellCheck={false} />
                    </InputGroup>
                  )}
                </FormField>
                <FormField
                  label="Email"
                  value={draft.email}
                  onValueChange={(v) => set("email", v)}
                  validate={(v) => (/^\S+@\S+\.\S+$/.test(v) ? undefined : "Enter an email like name@company.com")}
                  hint="We'll send a link to confirm a new address."
                  className="sm:col-span-2"
                >
                  {(control) => <Input {...control} type="email" autoComplete="email" />}
                </FormField>
                <FormField label="Bio" value={draft.bio} onValueChange={(v) => set("bio", v)} maxLength={160} optional className="sm:col-span-2">
                  {(control) => <Textarea {...control} rows={3} />}
                </FormField>
              </div>
            </Card>

            <Card id="notifications" title="Notifications" description="Choose what reaches you and how.">
              <ToggleRow title="Comments and mentions" description="When someone replies to you or @mentions you." checked={draft.mentions} onCheckedChange={(v) => set("mentions", v)} />
              <ToggleRow title="Weekly digest" description="A Monday summary of activity in your projects." checked={draft.digest} onCheckedChange={(v) => set("digest", v)} />
              <ToggleRow title="Product updates" description="New features, at most twice a month." checked={draft.product} onCheckedChange={(v) => set("product", v)} />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pui-border pt-4">
                <div>
                  <div id="channel-label" className="text-sm font-medium">
                    Deliver via
                  </div>
                  <p className="text-sm text-pui-muted-foreground">Push needs the mobile app.</p>
                </div>
                <SegmentedControl aria-labelledby="channel-label" value={draft.channel} onValueChange={(v) => set("channel", v)} size="sm">
                  <SegmentedControlItem value="email">Email</SegmentedControlItem>
                  <SegmentedControlItem value="push">Push</SegmentedControlItem>
                  <SegmentedControlItem value="both">Both</SegmentedControlItem>
                </SegmentedControl>
              </div>
            </Card>

            <Card id="appearance" title="Appearance" description="Only changes how the app looks for you.">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div id="theme-label" className="text-sm font-medium">
                  Theme
                </div>
                <SegmentedControl aria-labelledby="theme-label" value={draft.theme} onValueChange={(v) => set("theme", v)} size="sm">
                  <SegmentedControlItem value="light">Light</SegmentedControlItem>
                  <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
                  <SegmentedControlItem value="system">System</SegmentedControlItem>
                </SegmentedControl>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div id="accent-label" className="text-sm font-medium">
                  Accent
                </div>
                <div role="radiogroup" aria-labelledby="accent-label" className="flex gap-2">
                  {ACCENTS.map((a) => {
                    const checked = draft.accent === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        aria-label={a.label}
                        tabIndex={checked ? 0 : -1}
                        onClick={() => set("accent", a.id)}
                        onKeyDown={(e) => {
                          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                          e.preventDefault();
                          const i = ACCENTS.findIndex((x) => x.id === draft.accent);
                          const next = ACCENTS[(i + (e.key === "ArrowRight" ? 1 : -1) + ACCENTS.length) % ACCENTS.length];
                          if (!next) return;
                          set("accent", next.id);
                          (e.currentTarget.parentElement?.querySelector(`[aria-label="${next.label}"]`) as HTMLElement | null)?.focus();
                        }}
                        className={`relative size-7 cursor-pointer rounded-pui-full ${a.className} ring-offset-2 ring-offset-pui-surface outline-hidden transition-shadow focus-visible:ring-2 focus-visible:ring-pui-ring ${checked ? "ring-2 ring-pui-foreground" : ""}`}
                      >
                        {checked ? (
                          <motion.span
                            aria-hidden="true"
                            initial={reduced ? false : { scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 500, damping: 24 }}
                            className="absolute inset-0 m-auto size-2.5 rounded-pui-full bg-pui-background"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
              <ToggleRow title="Reduce motion" description="Fades instead of slides, everywhere in the app." checked={draft.reduceMotion} onCheckedChange={(v) => set("reduceMotion", v)} />
            </Card>

            <Card id="security" title="Security" description="Keep your account yours." footer="Signing out a session takes effect right away; it isn't part of Save.">
              <ToggleRow
                title="Two-factor authentication"
                description="Ask for a code from your authenticator app when you sign in."
                checked={draft.twoFactor}
                onCheckedChange={(v) => set("twoFactor", v)}
                badge={saved.twoFactor ? <Badge tone="success">On</Badge> : <Badge tone="warning">Recommended</Badge>}
              />
              <div className="border-t border-pui-border pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium">Active sessions</span>
                  {sessions.length > 0 ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      tone="neutral"
                      onClick={() => {
                        setSessions([]);
                        toast.success("Signed out of all other sessions");
                      }}
                    >
                      Sign out all others
                    </Button>
                  ) : null}
                </div>
                <ul className="-my-3 divide-y divide-pui-border">
                  <li>
                    <SessionRow device="MacBook Pro · Chrome" place="Stockholm, Sweden · now" current />
                  </li>
                  <AnimatePresence initial={false}>
                    {sessions.map((s) => (
                      <motion.li key={s.id} initial={false} exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }} className="overflow-hidden">
                        <SessionRow
                          device={s.device}
                          place={s.place}
                          onSignOut={() => {
                            setSessions((list) => list.filter((x) => x.id !== s.id));
                            toast.success(`Signed out of ${s.device}`);
                          }}
                        />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </div>
            </Card>

            <Card id="danger" title="Danger zone" description="These can't be undone, so they ask twice." tone="danger">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium">Transfer ownership</div>
                  <p className="text-sm text-pui-muted-foreground">Make another admin the owner of this workspace.</p>
                </div>
                <Button size="sm" variant="outline" tone="neutral">
                  Transfer
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pui-border pt-4">
                <div>
                  <div className="text-sm font-medium">Delete workspace</div>
                  <p className="text-sm text-pui-muted-foreground">Removes 14 projects and 2,381 files for everyone.</p>
                </div>
                <Button
                  size="sm"
                  tone="danger"
                  onClick={() => {
                    setConfirmText("");
                    setDeleteOpen(true);
                  }}
                >
                  Delete workspace
                </Button>
              </div>
            </Card>
          </div>
          {/* Unsaved-changes bar: sticks to the bottom of the scroll area, centered on the content, while the draft differs. */}
          <div className="pointer-events-none sticky bottom-5 z-10 flex justify-center">
            <AnimatePresence>
              {dirty ? (
                <motion.div
                  role="region"
                  aria-label="Unsaved changes"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.96 }}
                  transition={reduced ? { duration: 0.12 } : { type: "spring", stiffness: 420, damping: 32 }}
                  className="pointer-events-auto flex items-center gap-3 rounded-pui-xl border border-pui-border bg-pui-surface py-2 ps-4 pe-2 shadow-pui-lg"
                >
                  <span aria-hidden="true" className="size-2 rounded-pui-full bg-pui-warning" />
                  <span role="status" className="text-sm font-medium">
                    {changed.length} unsaved {changed.length === 1 ? "change" : "changes"}
                  </span>
                  <span className="hidden text-xs text-pui-muted-foreground sm:inline">⌘S to save</span>
                  <Button size="sm" variant="ghost" tone="neutral" onClick={discard} disabled={saving}>
                    Discard
                  </Button>
                  <Button size="sm" onClick={() => void save()} loading={saving} loadingText="Saving…">
                    Save changes
                  </Button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>


      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Delete {WORKSPACE}?</DialogTitle>
            <DialogDescription>Everything in this workspace is removed for all 9 members. This can't be undone.</DialogDescription>
          </DialogHeader>
          <form
            id="delete-workspace"
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (confirmText !== WORKSPACE) return;
              setDeleteOpen(false);
              toast.danger("Workspace scheduled for deletion", { description: "You have 7 days to restore it from the admin console." });
            }}
          >
            <label htmlFor="confirm-workspace" className="text-sm text-pui-muted-foreground">
              Type <span className="rounded-pui-sm bg-pui-muted px-1 font-mono text-pui-foreground">{WORKSPACE}</span> to confirm
            </label>
            <Input id="confirm-workspace" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" spellCheck={false} data-autofocus="" />
          </form>
          <DialogFooter>
            <Button variant="outline" tone="neutral" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="delete-workspace" tone="danger" disabled={confirmText !== WORKSPACE}>
              Delete workspace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
