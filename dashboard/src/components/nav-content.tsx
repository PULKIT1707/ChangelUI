import { cn, Input, Kbd } from "changelui";
import { springs } from "@pui-src/lib/motion";
import { usePrefersReducedMotion } from "@pui-src/lib/use-reduced-motion";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { CATEGORIES, type Category } from "../../../scripts/entries";
import { CATEGORY_LABELS } from "../lib/nav";
import { PICKS_TITLE } from "../lib/picks";
import { groupByTag } from "../lib/tags";
import { registryMeta } from "../registry/meta";
import { categoryHref, docHref, homeHref, itemHref, picksHref, playgroundHref, templatesHref, type Route } from "../router";
import { SparkleIcon } from "./sparkle-icon";

interface NavLink {
  key: string;
  href: string;
  label: string;
  /** Lowercased text the filter matches against. */
  haystack: string;
  isNew?: boolean;
  /** A small sparkle before the label (Developer's Pick). */
  accent?: boolean;
}

interface NavGroup {
  key: string;
  label: string;
  /** The group's overview page (category pages); absent for "Getting started". */
  href?: string;
  count?: number;
  /** Sub-groups by primary tag; a single sub-group renders without a heading. */
  sections: { label: string | null; links: NavLink[] }[];
}

const doc = (key: string, href: string, label: string, isNew?: boolean): NavLink => ({
  key,
  href,
  label,
  haystack: `${label} docs guide`.toLowerCase(),
  isNew,
});

const START: NavGroup = {
  key: "start",
  label: "Getting started",
  sections: [
    {
      label: null,
      links: [
        doc("home", homeHref(), "Introduction"),
        {
          ...doc("picks", picksHref(), PICKS_TITLE, true),
          haystack: "developer's pick developers picks creative showcase featured surprise favorites",
          accent: true,
        },
        doc("docs/installation", docHref("installation"), "Installation"),
        doc("docs/theming", docHref("theming"), "Theming"),
        doc("docs/themes", docHref("themes"), "Themes", true),
        { ...doc("docs/privacy", docHref("privacy"), "Privacy"), haystack: "privacy cookies consent analytics settings docs" },
        { ...doc("templates", templatesHref(), "Templates", true), haystack: "templates blocks sections hero pricing faq landing copy" },
      ],
    },
  ],
};

function categoryGroup(category: Category): NavGroup | null {
  const metas = registryMeta.filter((meta) => meta.category === category);
  if (metas.length === 0) return null; // a new category shows up once it has an item
  const sections = groupByTag(category, metas).map((group) => ({
    label: group.tag,
    links: group.items.map((meta) => ({
      key: `item/${meta.slug}`,
      href: itemHref(category, meta.slug),
      label: meta.title,
      haystack: [meta.title, meta.slug, group.tag, ...meta.keywords].join(" ").toLowerCase(),
      isNew: meta.isNew,
    })),
  }));
  const grouped = sections.length === 1 ? sections.map((section) => ({ ...section, label: null })) : sections;
  // Charts open with the chart chooser (#/charts), so "which chart do I need?" is one click away.
  const overview: NavGroup["sections"] =
    category === "charts"
      ? [
          {
            label: null,
            links: [
              {
                key: "category/charts",
                href: categoryHref(category),
                label: "Chart chooser",
                haystack: "chart chooser gallery which chart intent overview",
              },
              {
                key: "charts/playground",
                href: playgroundHref(),
                label: "Playground",
                haystack: "chart playground data json csv paste editor randomize stream live snippet try",
                isNew: true,
              },
            ],
          },
        ]
      : [];
  return {
    key: category,
    label: CATEGORY_LABELS[category],
    href: categoryHref(category),
    count: metas.length,
    sections: [...overview, ...grouped],
  };
}

const GROUPS: NavGroup[] = [START, ...CATEGORIES.flatMap((category) => categoryGroup(category) ?? [])];

function activeKey(route: Route): string | null {
  if (route.kind === "home") return "home";
  if (route.kind === "docs") return `docs/${route.slug}`;
  if (route.kind === "item") return `item/${route.slug}`;
  if (route.kind === "category") return `category/${route.category}`;
  if (route.kind === "templates" || route.kind === "template") return "templates";
  if (route.kind === "picks") return "picks";
  if (route.kind === "playground") return "charts/playground";
  return null;
}

/** The group holding the active page, so a collapsed group opens when you land on one of its pages. */
function activeGroup(route: Route): string | null {
  if (route.kind === "home" || route.kind === "docs" || route.kind === "templates" || route.kind === "template" || route.kind === "picks") {
    return START.key;
  }
  if (route.kind === "item" || route.kind === "category") return route.category;
  if (route.kind === "playground") return "charts";
  return null;
}

const COLLAPSED_KEY = "pui-dashboard-nav-collapsed";

function readCollapsed(): Set<string> {
  try {
    const raw = window.localStorage.getItem(COLLAPSED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const known = new Set(GROUPS.map((group) => group.key));
    return new Set(Array.isArray(parsed) ? parsed.filter((key): key is string => typeof key === "string" && known.has(key)) : []);
  } catch {
    return new Set();
  }
}

function writeCollapsed(collapsed: Set<string>): void {
  try {
    window.localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...collapsed]));
  } catch {
    // Blocked storage: the open/closed state simply is not remembered.
  }
}

function filterGroups(query: string): NavGroup[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return GROUPS;
  const matches = (link: NavLink) => terms.every((term) => link.haystack.includes(term));
  return GROUPS.flatMap((group) => {
    const sections = group.sections
      .map((section) => ({ ...section, links: section.links.filter(matches) }))
      .filter((section) => section.links.length > 0);
    return sections.length > 0 ? [{ ...group, sections }] : [];
  });
}

const isTypingTarget = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true">
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" />
    </svg>
  );
}

const ICON_PATHS: Record<string, string> = {
  start: "M3 8.5 8 4l5 4.5M4.5 7.5V13h7V7.5",
  components: "M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z",
  text: "M3 4h10M8 4v9M5.5 13h5",
  effects: "M8 2.5v2M8 11.5v2M2.5 8h2M11.5 8h2M4.2 4.2l1.4 1.4M10.4 10.4l1.4 1.4M4.2 11.8l1.4-1.4M10.4 5.6l1.4-1.4",
  backgrounds: "M2.5 3.5h11v9h-11zM2.5 10l3.5-3 3 2.5 2-1.5 2.5 2",
  charts: "M3 13V8M6.5 13V4M10 13V9.5M13.5 13V6",
  hooks: "M6 4 2.5 8 6 12M10 4l3.5 4-3.5 4",
};

function GroupIcon({ group }: { group: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICON_PATHS[group] ?? ICON_PATHS.components} />
    </svg>
  );
}

function Chevron({ open, reduced }: { open: boolean; reduced: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="size-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={false}
      animate={{ rotate: open ? 90 : 0 }}
      transition={reduced ? { duration: 0 } : springs.snappy}
    >
      <path d="m6 4 4 4-4 4" />
    </motion.svg>
  );
}

export interface NavContentProps {
  route: Route;
  /** Namespaces the sliding pill so the sidebar and the drawer never animate into each other. */
  layoutGroup: string;
  onNavigate?: () => void;
  /** "/" focuses the filter (the always-mounted desktop sidebar only). */
  filterShortcut?: boolean;
  /** Background of the sticky filter bar, matching the surface it sits on. */
  filterClassName?: string;
  className?: string;
}

/**
 * Sidebar navigation shared by the desktop sidebar and the mobile drawer (roadmap I-3): a sticky
 * filter, collapsible groups whose open state persists in localStorage, and tag sub-groups per
 * category. Filtering opens every group with a match; the active page's group always opens.
 */
export function NavContent({ route, layoutGroup, onNavigate, filterShortcut = false, filterClassName, className }: NavContentProps) {
  const active = activeKey(route);
  const currentGroup = activeGroup(route);
  const reduced = usePrefersReducedMotion();
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(readCollapsed);

  // Landing on a page inside a collapsed group opens that group (adjusting state during render).
  const [openedFor, setOpenedFor] = useState(currentGroup);
  if (openedFor !== currentGroup) {
    setOpenedFor(currentGroup);
    if (currentGroup !== null && collapsed.has(currentGroup)) {
      const next = new Set(collapsed);
      next.delete(currentGroup);
      setCollapsed(next);
      writeCollapsed(next);
    }
  }

  const filtering = query.trim() !== "";
  const groups = filterGroups(query);
  const matchCount = groups.reduce((sum, group) => sum + group.sections.reduce((n, section) => n + section.links.length, 0), 0);

  useEffect(() => {
    if (active === null) return;
    listRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
  }, [active]);

  useEffect(() => {
    if (!filterShortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
      const input = inputRef.current;
      if (!input || input.offsetParent === null) return; // hidden below lg
      event.preventDefault();
      input.focus();
      input.select();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filterShortcut]);

  const toggle = (key: string) => {
    const next = new Set(collapsed);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setCollapsed(next);
    writeCollapsed(next);
  };

  const onFilterKey = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && query !== "") {
      event.preventDefault();
      event.stopPropagation(); // keep the drawer open while clearing
      setQuery("");
    } else if (event.key === "ArrowDown") {
      const first = listRef.current?.querySelector<HTMLAnchorElement>("a[data-nav-link]");
      if (first) {
        event.preventDefault();
        first.focus();
      }
    } else if (event.key === "Enter" && filtering) {
      const first = listRef.current?.querySelector<HTMLAnchorElement>("a[data-nav-link]");
      if (first) {
        event.preventDefault();
        setQuery("");
        first.click();
      }
    }
  };

  const transition = reduced ? { duration: 0 } : springs.smooth;

  return (
    <LayoutGroup id={layoutGroup}>
      <div className={cn("flex flex-col", className)}>
        <div className={cn("sticky top-0 z-10 -mx-1 px-1 pb-3 pt-1", filterClassName)}>
          <Input
            ref={inputRef}
            type="search"
            size="sm"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onFilterKey}
            placeholder="Filter…"
            aria-label="Filter navigation"
            aria-describedby={`${baseId}-status`}
            autoComplete="off"
            spellCheck={false}
            leadingIcon={<SearchIcon />}
            trailingIcon={filterShortcut && !filtering ? <Kbd className="pointer-events-none">/</Kbd> : undefined}
            wrapperClassName="w-full"
          />
          <p id={`${baseId}-status`} aria-live="polite" className="sr-only">
            {filtering ? `${matchCount} ${matchCount === 1 ? "match" : "matches"}` : ""}
          </p>
        </div>

        <div ref={listRef} className="flex flex-col gap-3">
          {groups.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-pui-muted-foreground">
              Nothing matches “{query.trim()}”.
            </p>
          ) : null}
          {groups.map((group) => {
            const open = filtering || !collapsed.has(group.key);
            const panelId = `${baseId}-${group.key}`;
            const categoryActive = active === `category/${group.key}`;
            return (
              <section key={group.key} aria-labelledby={`${panelId}-label`}>
                <div className="flex items-center gap-1">
                  <h2 className="min-w-0 flex-1">
                    <button
                      type="button"
                      id={`${panelId}-label`}
                      aria-expanded={open}
                      aria-controls={panelId}
                      disabled={filtering}
                      onClick={() => toggle(group.key)}
                      className="group/head flex w-full items-center gap-2 rounded-pui-md px-2 py-1.5 text-left text-[13px] font-semibold text-pui-foreground transition-colors hover:bg-pui-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring disabled:cursor-default disabled:hover:bg-transparent"
                    >
                      <span className="grid size-6 shrink-0 place-items-center rounded-pui-md border border-pui-border bg-pui-muted/50 text-pui-muted-foreground transition-colors group-hover/head:text-pui-foreground">
                        <GroupIcon group={group.key} />
                      </span>
                      <span className="flex-1 truncate">{group.label}</span>
                      <span className="text-pui-muted-foreground">
                        <Chevron open={open} reduced={reduced} />
                      </span>
                    </button>
                  </h2>
                  {group.href !== undefined && group.count !== undefined ? (
                    <a
                      href={group.href}
                      onClick={onNavigate}
                      aria-current={categoryActive ? "page" : undefined}
                      aria-label={`All ${group.label.toLowerCase()}, ${group.count} items`}
                      title={`All ${group.label.toLowerCase()}`}
                      className={cn(
                        "shrink-0 rounded-pui-full border border-pui-border px-2 py-0.5 text-[11px] font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring",
                        categoryActive
                          ? "bg-pui-primary text-pui-primary-foreground"
                          : "text-pui-muted-foreground hover:bg-pui-muted hover:text-pui-foreground",
                      )}
                    >
                      {group.count}
                    </a>
                  ) : null}
                </div>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      key="panel"
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={transition}
                      className="overflow-hidden"
                    >
                      <div className="ml-[19px] mt-1 flex flex-col gap-2 border-l border-pui-border pl-2">
                        {group.sections.map((section, sectionIndex) => (
                          <div key={section.label ?? `all-${sectionIndex}`}>
                            {section.label !== null ? (
                              <h3 className="px-2.5 pb-1 pt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-pui-muted-foreground/70">
                                {section.label}
                              </h3>
                            ) : null}
                            <ul className="flex flex-col gap-0.5">
                              {section.links.map((link) => {
                                const current = link.key === active;
                                return (
                                  <li key={link.key}>
                                    <a
                                      href={link.href}
                                      data-nav-link=""
                                      aria-current={current ? "page" : undefined}
                                      onClick={onNavigate}
                                      className={cn(
                                        "relative isolate flex items-center justify-between gap-2 rounded-pui-md px-2.5 py-[5px] text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pui-ring",
                                        current
                                          ? "font-medium text-pui-primary-text"
                                          : "text-pui-muted-foreground hover:bg-pui-muted/50 hover:text-pui-foreground",
                                      )}
                                    >
                                      {current ? (
                                        <motion.span
                                          layoutId="sidebar-active"
                                          transition={reduced ? { duration: 0 } : springs.snappy}
                                          aria-hidden="true"
                                          className="absolute inset-0 -z-10 rounded-pui-md bg-pui-primary/10 ring-1 ring-inset ring-pui-primary/20"
                                        >
                                          <span className="absolute -left-[9px] top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-pui-primary" />
                                        </motion.span>
                                      ) : null}
                                      <span className="flex min-w-0 items-center gap-1.5">
                                        {link.accent ? <SparkleIcon className="size-3.5 shrink-0 text-pui-primary-text" /> : null}
                                        <span className="truncate">{link.label}</span>
                                      </span>
                                      {link.isNew ? (
                                        <span title="New" className="flex shrink-0 items-center">
                                          <span aria-hidden="true" className="size-1.5 rounded-full bg-pui-primary shadow-[0_0_6px] shadow-pui-primary/60" />
                                          <span className="sr-only">New</span>
                                        </span>
                                      ) : null}
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </section>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
}
