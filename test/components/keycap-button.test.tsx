import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { KeycapButton, matchesShortcut, parseShortcut } from "../../src/components/keycap-button";
describe("KeycapButton", () => {
  it("renders a button with caps, merges className and forwards the ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <KeycapButton ref={ref} keys="mod+k" className="mt-4">
        Search
      </KeycapButton>,
    );
    const button = screen.getByRole("button", { name: "Search" });
    expect(ref.current).toBe(button);
    expect(button.className).toContain("mt-4");
    expect(button).toHaveAttribute("aria-keyshortcuts", "Control+K");
    expect(button.querySelectorAll("kbd")).toHaveLength(2);
  });
  it("names icon-only caps by the spoken keys (a11y)", () => {
    render(<KeycapButton keys="shift+enter" />);
    expect(screen.getByRole("button", { name: "Shift Enter" })).toBeInTheDocument();
  });
  it("clicks on the global shortcut but not while typing", () => {
    const onClick = vi.fn();
    render(
      <>
        <input aria-label="Notes" />
        <KeycapButton keys="?" onClick={onClick}>
          Help
        </KeycapButton>
      </>,
    );
    fireEvent.keyDown(document.body, { key: "?", shiftKey: true });
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(screen.getByLabelText("Notes"), { key: "?", shiftKey: true });
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it("parses and matches shortcuts per platform", () => {
    const s = parseShortcut("mod+shift+P");
    expect(s).toEqual({ key: "p", mod: true, ctrl: false, shift: true, alt: false });
    const e = { key: "P", metaKey: true, ctrlKey: false, shiftKey: true, altKey: false };
    expect(matchesShortcut(e, s, true)).toBe(true);
    expect(matchesShortcut(e, s, false)).toBe(false);
  });
  it("renders on the server", () => {
    expect(renderToString(<KeycapButton keys="mod+k">Server</KeycapButton>)).toContain("Ctrl");
  });
});
