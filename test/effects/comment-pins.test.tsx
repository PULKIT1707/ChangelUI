import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CommentPins, type CommentPin } from "../../src/effects/comment-pins";
const PINS: CommentPin[] = [
  { id: "a", x: 0.2, y: 0.3, author: "Maya Chen", text: "Bigger title?" },
  { id: "b", x: 0.7, y: 0.7, author: "Jonas Weber", text: "Done", resolved: true },
];
describe("CommentPins", () => {
  it("renders a div, merges className, forwards the ref and hides resolved pins", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <CommentPins ref={ref} defaultPins={PINS} className="mt-4">
        <div>Canvas</div>
      </CommentPins>,
    );
    expect(ref.current).toBe(container.firstElementChild);
    expect(container.firstElementChild?.className).toContain("mt-4");
    expect(screen.getAllByRole("button", { name: /^Comment / })).toHaveLength(1);
  });
  it("opens a thread card and resolves (a11y)", () => {
    const onPinsChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <CommentPins defaultPins={PINS} onPinsChange={onPinsChange}>
          <div>Canvas</div>
        </CommentPins>
      </MotionConfig>,
    );
    const pin = screen.getByRole("button", { name: "Comment 1 by Maya Chen: Bigger title?" });
    fireEvent.click(pin);
    expect(pin).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Comment 1" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resolve" }));
    expect(onPinsChange.mock.calls[0]![0][0]).toMatchObject({ id: "a", resolved: true });
    expect(screen.getByRole("status")).toHaveTextContent("Comment resolved");
  });
  it("drops a pin with the keyboard and posts it", () => {
    const onPinsChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <CommentPins adding onPinsChange={onPinsChange} currentUser="Sam Rivera" label="Mockup">
          <div>Canvas</div>
        </CommentPins>
      </MotionConfig>,
    );
    fireEvent.keyDown(screen.getByRole("group", { name: /^Mockup\./ }), { key: "Enter" });
    const box = screen.getByRole("textbox", { name: "Comment" });
    fireEvent.change(box, { target: { value: "Looks good" } });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onPinsChange.mock.calls[0]![0][0]).toMatchObject({ x: 0.5, y: 0.5, author: "Sam Rivera", text: "Looks good" });
  });
  it("renders on the server", () => {
    expect(
      renderToString(
        <CommentPins defaultPins={PINS}>
          <div>Server</div>
        </CommentPins>,
      ),
    ).toContain("Server");
  });
});
