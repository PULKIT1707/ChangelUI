import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnnouncementBar, type Announcement } from "../../src/components/announcement-bar";
const MESSAGES: Announcement[] = [
  { id: "launch", content: "Version 2 is live", badge: "New", href: "/changelog" },
  { id: "ship", content: "Free shipping through Sunday" },
  { id: "jobs", content: "We are hiring designers" },
];
afterEach(() => {
  window.localStorage.clear();
  vi.useRealTimers();
});
describe("AnnouncementBar", () => {
  it("renders a labelled region with the first message, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<AnnouncementBar ref={ref} messages={MESSAGES} className="sticky" />);
    const region = screen.getByRole("region", { name: "Announcements" });
    expect(ref.current).toBe(region);
    expect(region.className).toContain("sticky");
    expect(screen.getByText("Version 2 is live")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Learn more/ })).toHaveAttribute("href", "/changelog");
  });
  it("steps with the arrows, pauses and rotates on a timer (a11y)", () => {
    vi.useFakeTimers();
    render(<AnnouncementBar messages={MESSAGES} interval={1000} />);
    fireEvent.click(screen.getByRole("button", { name: "Next announcement" }));
    expect(screen.getByText("Free shipping through Sunday")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pause announcements" }));
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText("Free shipping through Sunday")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resume announcements" }));
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.getByText("We are hiring designers")).toBeInTheDocument();
  });
  it("remembers a dismissal per version", () => {
    const onDismiss = vi.fn();
    const { unmount } = render(<AnnouncementBar messages={MESSAGES} version="2" onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss announcement" }));
    expect(onDismiss).toHaveBeenCalledOnce();
    expect(window.localStorage.getItem("pui-announcement")).toBe("2");
    expect(screen.getByRole("region")).toHaveAttribute("data-state", "closed");
    unmount();
    render(<AnnouncementBar messages={MESSAGES} version="2" />);
    expect(screen.getByRole("region")).toHaveAttribute("data-state", "closed");
  });
  it("shows again for a new version and renders on the server", () => {
    window.localStorage.setItem("pui-announcement", "1");
    render(<AnnouncementBar messages={MESSAGES} version="2" />);
    expect(screen.getByRole("region")).toHaveAttribute("data-state", "open");
    expect(renderToString(<AnnouncementBar messages={MESSAGES} endsAt="2030-01-01T00:00:00Z" />)).toContain("Version 2 is live");
  });
});
