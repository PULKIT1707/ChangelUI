import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { EnvelopeReveal } from "../../src/effects/envelope-reveal";

describe("EnvelopeReveal", () => {
  it("opens from the button, forwards the ref and keeps the letter readable", () => {
    const ref = createRef<HTMLDivElement>();
    const onOpenChange = vi.fn();
    const { container } = render(
      <EnvelopeReveal ref={ref} className="mt-4" onOpenChange={onOpenChange} openLabel="Open invite">
        <p>Dinner at eight</p>
      </EnvelopeReveal>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current).toHaveClass("mt-4");
    expect(ref.current).toHaveAttribute("data-state", "closed");
    expect(screen.getByText("Dinner at eight")).toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Open invite" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Close envelope" })).toHaveAttribute("aria-expanded", "true");
    expect(ref.current).toHaveAttribute("data-state", "open");
  });

  it("opens when focus moves into the letter", () => {
    render(
      <EnvelopeReveal>
        <a href="#rsvp">RSVP</a>
      </EnvelopeReveal>,
    );
    fireEvent.focus(screen.getByRole("link", { name: "RSVP" }));
    expect(screen.getByRole("button", { name: "Close envelope" })).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<EnvelopeReveal seal="AB">Letter</EnvelopeReveal>)).toContain("Letter");
  });
});
