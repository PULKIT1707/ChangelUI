import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { RecoveryCodes } from "../../src/components/recovery-codes";
const codes = ["a1b2-c3d4", "e5f6-g7h8", "i9j0-k1l2", "m3n4-o5p6"];
describe("RecoveryCodes", () => {
  it("renders a named region, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(<RecoveryCodes ref={ref} codes={codes} className="mt-4" />);
    const region = screen.getByRole("region", { name: "Save your recovery codes" });
    expect(ref.current).toBe(region);
    expect(region.className).toContain("mt-4");
    expect(screen.getByText("a1b2-c3d4")).toBeInTheDocument();
  });
  it("counts used codes and gates Continue on the acknowledgment (a11y)", () => {
    const onContinue = vi.fn();
    render(<RecoveryCodes codes={codes} usedCodes={["e5f6-g7h8"]} onContinue={onContinue} />);
    expect(screen.getByText("3 of 4 left")).toBeInTheDocument();
    const next = screen.getByRole("button", { name: "Continue" });
    expect(next).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(next);
    expect(onContinue).toHaveBeenCalled();
  });
  it("asks before regenerating", () => {
    const onRegenerate = vi.fn();
    render(<RecoveryCodes codes={codes} onRegenerate={onRegenerate} />);
    fireEvent.click(screen.getByRole("button", { name: "Regenerate" }));
    expect(onRegenerate).not.toHaveBeenCalled();
    expect(screen.getByText("Old codes will stop working. Regenerate?")).toBeInTheDocument();
  });
  it("renders on the server", () => {
    expect(renderToString(<RecoveryCodes codes={codes} concealed />)).toContain("Reveal codes");
  });
});
