import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CouponTicket } from "../../src/components/coupon-ticket";

const NOW = Date.parse("2026-11-20T12:00:00Z");

afterEach(() => {
  vi.useRealTimers();
});

describe("CouponTicket", () => {
  it("renders a named group, merges className, forwards the ref and copies the code (a11y)", async () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const onCopy = vi.fn();
    const ref = createRef<HTMLDivElement>();
    render(<CouponTicket ref={ref} className="max-w-md" code="SPRING20" discount="20%" title="Spring sale" expiresAt="2026-12-31T23:00:00Z" onCopy={onCopy} />);
    const group = screen.getByRole("group", { name: "Coupon: 20% off, Spring sale" });
    expect(ref.current).toBe(group);
    expect(group.className).toContain("max-w-md");
    expect(group).toHaveAttribute("data-state", "active");
    expect(group).toHaveTextContent("Expires Dec 31");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy code SPRING20" }));
    });
    expect(writeText).toHaveBeenCalledWith("SPRING20");
    expect(onCopy).toHaveBeenCalledWith("SPRING20");
    expect(screen.getByRole("status")).toHaveTextContent("Code SPRING20 copied");
  });

  it("counts down near the end, stamps an expired ticket and disables its code", () => {
    vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    const { rerender } = render(<CouponTicket code="LAST" discount="$15" title="Weekend" expiresAt={NOW + 5 * 3_600_000 + 12 * 60_000} />);
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "urgent");
    expect(screen.getByRole("group")).toHaveTextContent("Ends in 5h 12m");
    rerender(<CouponTicket code="LAST" discount="$15" title="Weekend" expiresAt={NOW - 1000} />);
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "expired");
    expect(screen.getByRole("button", { name: "Copy code LAST" })).toBeDisabled();
  });

  it("hides a concealed code until the tab is torn off, and opens the terms", () => {
    const onReveal = vi.fn();
    render(<CouponTicket code="SECRET" discount="30%" title="Members" concealed copyOnReveal={false} onReveal={onReveal} terms={["One use per account", "Not valid on gift cards"]} />);
    expect(screen.queryByRole("button", { name: /Copy code/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reveal code" }));
    expect(onReveal).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Copy code SECRET" })).toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: "Terms" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "Terms" })).toHaveTextContent("Not valid on gift cards");
  });

  it("renders on the server without a clock value", () => {
    const html = renderToString(<CouponTicket code="SSR" discount="10%" title="Server" expiresAt="2030-01-01T00:00:00Z" />);
    expect(html).toContain('data-state="active"');
    expect(html).toContain("Expires Jan 1");
  });
});
