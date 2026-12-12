import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Watermark } from "../../src/components/watermark";

describe("Watermark", () => {
  it("wraps content, hides the pattern and gives one screen-reader note", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <Watermark ref={ref} text={["Confidential", "dana@example.com"]} className="mt-4">
        Content
      </Watermark>,
    );
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getByText("Content")).toBeInTheDocument();
    expect(screen.getByText("Confidential, dana@example.com")).toHaveClass("sr-only");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("pattern")).not.toBeNull();
  });

  it("supports the under layer", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Watermark ref={ref} text="Draft" layer="under" label="Draft copy" />);
    expect(ref.current).toHaveAttribute("data-layer", "under");
    expect(screen.getByText("Draft copy")).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<Watermark text="Draft">Server</Watermark>)).toContain("Server");
  });
});
