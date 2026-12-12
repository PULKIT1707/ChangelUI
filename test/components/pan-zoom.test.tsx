import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PanZoom } from "../../src/components/pan-zoom";

describe("PanZoom", () => {
  it("renders a labelled, focusable application surface, merges className and forwards the ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <PanZoom ref={ref} label="Plan" className="h-40">
        <div>Content</div>
      </PanZoom>,
    );
    const group = screen.getByRole("application", { name: "Plan" });
    expect(ref.current).toBe(group);
    expect(group).toHaveAttribute("tabindex", "0");
    expect(group.className).toContain("h-40");
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("zooms with the toolbar and the keyboard (a11y)", () => {
    render(
      <PanZoom label="Plan" minimap={false} fitOnMount={false}>
        <div>Content</div>
      </PanZoom>,
    );
    expect(screen.getByRole("toolbar", { name: "Zoom controls" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByRole("button", { name: /Zoom 125%/ })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("application", { name: "Plan" }), { key: "-" });
    expect(screen.getByRole("button", { name: /Zoom 100%/ })).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<PanZoom>Sample</PanZoom>)).toContain("Sample");
  });
});
