import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AllocationBar } from "../../src/components/allocation-bar";

const segments = [
  { id: "ads", label: "Ads" },
  { id: "email", label: "Email" },
  { id: "events", label: "Events" },
];

describe("AllocationBar", () => {
  it("moves share between neighbours with the keyboard and keeps the total", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<AllocationBar ref={ref} className="mt-4" segments={segments} defaultValue={[40, 35, 25]} onValueChange={onValueChange} />);
    expect(ref.current?.className).toContain("mt-4");
    const first = screen.getByRole("slider", { name: "Split between Ads and Email" });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith([41, 34, 25]);
    fireEvent.keyDown(first, { key: "End" });
    expect(onValueChange).toHaveBeenLastCalledWith([75, 0, 25]);
  });

  it("exposes one slider per divider with value text (a11y)", () => {
    render(<AllocationBar segments={segments} defaultValue={[50, 30, 20]} />);
    expect(screen.getAllByRole("slider")).toHaveLength(2);
    expect(screen.getByRole("slider", { name: "Split between Email and Events" })).toHaveAttribute("aria-valuetext", "Email 30%, Events 20%");
  });

  it("renders on the server with an even default split", () => {
    expect(renderToString(<AllocationBar segments={segments.slice(0, 2)} total={9000} />)).toContain("4,500");
  });
});
