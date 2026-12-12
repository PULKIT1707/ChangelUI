import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { BadgeGroup } from "../../src/components/badge-group";

describe("BadgeGroup", () => {
  it("renders as a link with a separate dismiss button", () => {
    const ref = createRef<HTMLDivElement>();
    const onDismiss = vi.fn();
    render(
      <BadgeGroup ref={ref} badge="New" href="/changelog" tone="success" onDismiss={onDismiss}>
        Offline mode
      </BadgeGroup>,
    );
    expect(ref.current).toHaveAttribute("data-tone", "success");
    expect(screen.getByRole("link", { name: /New\s*Offline mode/ })).toHaveAttribute("href", "/changelog");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalled();
  });
  it("renders on the server", () => {
    expect(renderToString(<BadgeGroup badge="New">Hello</BadgeGroup>)).toContain("Hello");
  });
});
