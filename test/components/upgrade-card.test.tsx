import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { UpgradeCard } from "../../src/components/upgrade-card";
describe("UpgradeCard", () => {
  it("renders a named region with a usage meter and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<UpgradeCard ref={ref} usage={{ used: 9, limit: 10, label: "Storage" }} className="x" />);
    expect(ref.current).toBe(screen.getByRole("region", { name: "Upgrade to Pro" }));
    expect(ref.current).toHaveAttribute("data-level", "high");
    expect(screen.getByRole("meter", { name: "Storage" })).toHaveAttribute("aria-valuetext", "9 of 10 used");
    expect(ref.current?.className).toContain("x");
  });
  it("switches copy at the limit and dismisses", () => {
    const onDismiss = vi.fn();
    render(<UpgradeCard usage={{ used: 10, limit: 10 }} onDismiss={onDismiss} />);
    expect(screen.getByRole("region", { name: "You've hit your limit" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalled();
  });
  it("renders on the server", () => {
    expect(renderToString(<UpgradeCard />)).toContain("Upgrade plan");
  });
});
