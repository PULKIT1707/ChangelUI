import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ScrollFade } from "../../src/components/scroll-fade";

describe("ScrollFade", () => {
  it("forwards the ref to the scroller and merges className on the root", () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <ScrollFade ref={ref} className="mt-4">
        Content
      </ScrollFade>,
    );
    expect(ref.current).toBe(screen.getByText("Content"));
    expect((container.firstChild as HTMLElement).className).toContain("mt-4");
    expect(container.firstChild).toHaveAttribute("data-orientation", "horizontal");
  });
  it("becomes a focusable named region with a label (a11y)", () => {
    render(<ScrollFade label="Tags">Content</ScrollFade>);
    const region = screen.getByRole("region", { name: "Tags" });
    expect(region).toHaveAttribute("tabindex", "0");
  });
  it("keeps the arrow buttons out of the tab order", () => {
    const { container } = render(<ScrollFade buttons>Content</ScrollFade>);
    for (const button of container.querySelectorAll("button")) expect(button).toHaveAttribute("tabindex", "-1");
  });
  it("renders on the server", () => {
    expect(renderToString(<ScrollFade orientation="vertical">Server</ScrollFade>)).toContain("Server");
  });
});
