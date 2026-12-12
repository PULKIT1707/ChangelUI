import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SpoilerText } from "../../src/text/spoiler-text";

describe("SpoilerText", () => {
  it("hides the text behind a labelled button, merges className and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <SpoilerText ref={ref} className="extra">
        Secret
      </SpoilerText>,
    );
    const button = screen.getByRole("button", { name: "Spoiler, press to reveal" });
    expect(ref.current).toBe(button);
    expect(button.className).toContain("extra");
    expect(button).toHaveAttribute("data-state", "hidden");
  });

  it("reveals with Enter and is then plain text (a11y)", () => {
    render(<SpoilerText>Secret</SpoilerText>);
    fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("Secret").closest("[data-state]")).toHaveAttribute("data-state", "revealed");
  });

  it("toggles back when toggleable, also under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <SpoilerText toggleable>Secret</SpoilerText>
      </MotionConfig>,
    );
    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("renders on the server", () => {
    expect(renderToString(<SpoilerText>Secret</SpoilerText>)).toContain('role="button"');
  });
});
