import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TermsAcceptance } from "../../src/components/terms-acceptance";

const sections = [
  { id: "a", title: "Your account", content: "Keep your password safe." },
  { id: "b", title: "Payments", content: "We bill monthly." },
];

describe("TermsAcceptance", () => {
  it("forwards the ref and unlocks when the content fits", () => {
    const ref = createRef<HTMLDivElement>();
    const onAcceptedChange = vi.fn();
    render(<TermsAcceptance ref={ref} className="mt-4" sections={sections} onAcceptedChange={onAcceptedChange} />);
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("checkbox"));
    expect(onAcceptedChange).toHaveBeenCalledWith(true);
  });

  it("labels the region and the checkbox (a11y)", () => {
    render(<TermsAcceptance sections={sections} title="Privacy policy" summary="We never sell your data." />);
    expect(screen.getByRole("group", { name: "Privacy policy" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "I have read and agree to the terms" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Plain-language summary" })).toHaveAttribute("aria-expanded", "false");
  });

  it("renders locked on the server", () => {
    const html = renderToString(<TermsAcceptance sections={sections} />);
    expect(html).toContain('data-state="locked"');
    expect(html).toContain("Read to the end to accept.");
  });
});
