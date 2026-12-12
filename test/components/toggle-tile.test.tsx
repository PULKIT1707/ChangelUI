import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ToggleTile } from "../../src/components/toggle-tile";

describe("ToggleTile", () => {
  it("toggles and describes its state", () => {
    const ref = createRef<HTMLDivElement>();
    const onPressedChange = vi.fn();
    render(<ToggleTile ref={ref} label="Wi-Fi" onText="On · Home" onPressedChange={onPressedChange} />);
    const button = screen.getByRole("button", { name: "Wi-Fi" });
    fireEvent.click(button);
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAccessibleDescription("On · Home");
    expect(ref.current).toHaveAttribute("data-state", "on");
  });
  it("ignores clicks while pending and opens details separately", () => {
    const onPressedChange = vi.fn();
    const onDetails = vi.fn();
    render(<ToggleTile label="Bluetooth" pending onPressedChange={onPressedChange} onDetails={onDetails} />);
    const toggle = screen.getByRole("button", { name: "Bluetooth" });
    expect(toggle).toHaveAccessibleDescription("Turning on…");
    fireEvent.click(toggle);
    expect(onPressedChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Bluetooth settings" }));
    expect(onDetails).toHaveBeenCalledTimes(1);
  });
  it("renders on the server", () => {
    expect(renderToString(<ToggleTile label="Focus" defaultPressed />)).toContain("Focus");
  });
});
