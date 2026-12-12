import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CollapsingHeader } from "../../src/components/collapsing-header";

describe("CollapsingHeader", () => {
  it("renders one heading, slots and forwards the ref", () => {
    const ref = createRef<HTMLElement>();
    render(
      <CollapsingHeader ref={ref} title="Inbox" subtitle="3 unread" leading={<button type="button">Back</button>} className="mt-4">
        <input aria-label="Search" />
      </CollapsingHeader>,
    );
    expect(ref.current?.tagName).toBe("HEADER");
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Inbox" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Search" })).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(<CollapsingHeader title="Server" level={2} />)).toContain("<h2");
  });
});
