import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { GlassIcons } from "../../src/effects/glass-icons";
describe("GlassIcons", () => {
  it("renders a list of buttons and links, merges className and forwards the ref", () => {
    const ref = createRef<HTMLUListElement>();
    const onClick = vi.fn();
    render(
      <GlassIcons
        ref={ref}
        className="mt-4"
        items={[
          { icon: "A", label: "Files", onClick },
          { icon: "B", label: "Docs", href: "#docs" },
        ]}
      />,
    );
    expect(ref.current?.tagName).toBe("UL");
    expect(ref.current?.className).toContain("mt-4");
    fireEvent.click(screen.getByRole("button", { name: "Files" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "#docs");
  });
  it("keeps an accessible name when labels are hidden (a11y)", () => {
    render(<GlassIcons labels="none" items={[{ icon: "A", label: "Mail" }]} />);
    expect(screen.getByRole("button", { name: "Mail" })).toBeVisible();
  });
  it("renders on the server", () => {
    expect(renderToString(<GlassIcons items={[{ icon: "A", label: "Mail" }]} />)).toContain("Mail");
  });
});
