import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BentoCard, BentoGrid } from "../../src/components/bento-grid";

describe("BentoGrid", () => {
  it("renders spanning cards with one link each", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <BentoGrid ref={ref} className="mt-4" columns={4}>
        <BentoCard colSpan={2} rowSpan={2} title="Analytics" description="Live" href="/a" cta="Open" />
        <BentoCard title="Inbox" />
      </BentoGrid>,
    );
    expect(ref.current?.className).toContain("mt-4");
    expect(ref.current?.className).toContain("md:grid-cols-4");
    const link = screen.getByRole("link", { name: /Open/ });
    expect(link).toHaveAttribute("href", "/a");
    expect(link).toHaveAccessibleDescription("Analytics");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Inbox", level: 3 })).toBeInTheDocument();
    fireEvent.pointerMove(link.closest("[data-state]") as HTMLElement, { clientX: 5, clientY: 5 });
  });
  it("renders on the server", () => {
    expect(renderToString(<BentoGrid><BentoCard title="Goals" /></BentoGrid>)).toContain("Goals");
  });
});
