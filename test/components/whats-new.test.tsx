import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { countUnread, WhatsNew, WhatsNewList } from "../../src/components/whats-new";
const wrap = (ui: ReactElement) => render(<MotionConfig reducedMotion="always">{ui}</MotionConfig>);
const entries = [
  { id: "c", title: "Bulk edit", tag: "new" as const, release: "v2.4", date: "Nov 12" },
  { id: "b", title: "Faster search", tag: "improved" as const, release: "v2.4", date: "Nov 12" },
  { id: "a", title: "Export fix", tag: "fixed" as const, release: "v2.3", date: "Oct 30" },
];
describe("WhatsNew", () => {
  it("counts unread entries by id", () => {
    expect(countUnread(entries, undefined)).toBe(3);
    expect(countUnread(entries, "b")).toBe(1);
    expect(countUnread(entries, "gone")).toBe(0);
  });
  it("forwards the ref and className and names the unread count (a11y)", () => {
    const ref = createRef<HTMLDivElement>();
    wrap(<WhatsNew ref={ref} entries={entries} defaultLastSeenId="a" className="mt-4" />);
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByRole("button", { name: "What's new, 2 unread" })).toHaveAttribute("aria-haspopup", "dialog");
  });
  it("marks all read and reports the newest id", () => {
    const onSeen = vi.fn();
    wrap(<WhatsNew entries={entries} defaultOpen onSeen={onSeen} />);
    expect(screen.getByText("v2.4")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mark all read" }));
    expect(onSeen).toHaveBeenCalledWith("c");
    expect(screen.getByRole("button", { name: "What's new" })).toBeInTheDocument();
  });
  it("renders the list on the server", () => {
    const html = renderToString(<WhatsNewList entries={entries} lastSeenId="b" />);
    expect(html).toContain("Bulk edit");
    expect(html).toContain("1 new");
  });
});
