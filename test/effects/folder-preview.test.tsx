import { fireEvent, render, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FolderPreview } from "../../src/effects/folder-preview";
describe("FolderPreview", () => {
  it("renders a button, merges className, forwards the ref and opens on focus", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<FolderPreview ref={ref} label="Brand assets" meta="12 files" items={["a", "b", "c", "d"]} className="mt-4" />);
    const button = screen.getByRole("button", { name: /Brand assets/ });
    expect(ref.current).toBe(button);
    expect(button.className).toContain("mt-4");
    expect(button).toHaveAttribute("data-state", "closed");
    fireEvent.focus(button);
    expect(button).toHaveAttribute("data-state", "open");
    fireEvent.blur(button);
    expect(button).toHaveAttribute("data-state", "closed");
  });
  it("keeps the previews out of the accessible name (a11y)", () => {
    render(<FolderPreview label="Q3 reports" items={["Revenue.pdf"]} />);
    expect(screen.getByRole("button")).toHaveAccessibleName("Q3 reports");
  });
  it("honors open under reduced motion", () => {
    render(
      <MotionConfig reducedMotion="always">
        <FolderPreview label="Still" open />
      </MotionConfig>,
    );
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "open");
  });
  it("renders on the server", () => {
    expect(renderToString(<FolderPreview label="Server" />)).toContain('data-state="closed"');
  });
});
