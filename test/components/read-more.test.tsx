import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReadMore } from "../../src/components/read-more";

describe("ReadMore", () => {
  it("hides the toggle when nothing overflows and toggles when expanded", () => {
    const ref = createRef<HTMLDivElement>();
    const { unmount } = render(
      <ReadMore ref={ref} className="mt-4">
        Short
      </ReadMore>,
    );
    expect(ref.current?.className).toContain("mt-4");
    expect(screen.queryByRole("button")).toBeNull();
    unmount();
    render(
      <ReadMore ref={ref} defaultExpanded>
        Short
      </ReadMore>,
    );
    const btn = screen.getByRole("button", { name: /Show less/ });
    expect(btn).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(btn);
    expect(ref.current).not.toHaveAttribute("data-expanded");
  });
  it("renders on the server", () => {
    expect(renderToString(<ReadMore>Server text</ReadMore>)).toContain("Server text");
  });
});
