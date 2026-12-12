import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { formatHotkey, HotkeyRecorder, matchesHotkey } from "../../src/components/hotkey-recorder";

const field = () => screen.getByRole("button", { name: /^Shortcut:/ });

describe("HotkeyRecorder", () => {
  it("records a combo with a modifier", () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    render(<HotkeyRecorder ref={ref} platform="other" onValueChange={onValueChange} />);
    expect(ref.current).toHaveAttribute("role", "group");
    fireEvent.click(field());
    expect(field()).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(field(), { key: "Control", code: "ControlLeft", ctrlKey: true });
    expect(field()).toHaveTextContent("Ctrl");
    fireEvent.keyDown(field(), { key: "K", code: "KeyK", ctrlKey: true, shiftKey: true });
    expect(onValueChange).toHaveBeenLastCalledWith("mod+shift+k");
    expect(field()).toHaveAttribute("aria-pressed", "false");
    expect(field()).toHaveAccessibleName("Shortcut: Control Shift K");
  });

  it("refuses bare keys and browser-reserved combos", () => {
    const onValueChange = vi.fn();
    render(<HotkeyRecorder platform="other" onValueChange={onValueChange} />);
    fireEvent.click(field());
    fireEvent.keyDown(field(), { key: "k", code: "KeyK" });
    expect(screen.getByRole("status")).toHaveTextContent("Add a modifier key.");
    fireEvent.keyDown(field(), { key: "w", code: "KeyW", ctrlKey: true });
    expect(screen.getByRole("status")).toHaveTextContent("Control W is taken by the browser.");
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: "Escape", code: "Escape" });
    expect(field()).toHaveAttribute("aria-pressed", "false");
  });

  it("asks before taking a combo another action uses (a11y)", () => {
    const onReassign = vi.fn();
    const onValueChange = vi.fn();
    render(
      <HotkeyRecorder
        platform="other"
        bindingId="search"
        bindings={[
          { id: "search", keys: null, label: "Search" },
          { id: "palette", keys: "mod+k", label: "Command palette" },
        ]}
        onReassign={onReassign}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(field());
    fireEvent.keyDown(field(), { key: "k", code: "KeyK", ctrlKey: true });
    expect(screen.getByRole("status")).toHaveTextContent("Control K is used by Command palette");
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Reassign" }));
    expect(onReassign).toHaveBeenCalledWith("palette");
    expect(onValueChange).toHaveBeenLastCalledWith("mod+k");
  });

  it("formats per platform, matches events and renders on the server", () => {
    expect(formatHotkey("mod+shift+k", "mac")).toBe("⌘⇧K");
    expect(formatHotkey("mod+shift+k", "other")).toBe("Ctrl+Shift+K");
    expect(matchesHotkey(new KeyboardEvent("keydown", { key: "K", code: "KeyK", metaKey: true }), "mod+k", "mac")).toBe(true);
    expect(matchesHotkey(new KeyboardEvent("keydown", { key: "K", code: "KeyK", ctrlKey: true }), "mod+k", "mac")).toBe(false);
    expect(renderToString(<HotkeyRecorder platform="other" defaultValue="mod+j" />)).toContain("Ctrl");
  });
});
