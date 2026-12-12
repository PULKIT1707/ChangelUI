import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ExtendedFab } from "../../src/components/extended-fab";

describe("ExtendedFab", () => {
  it("keeps the label as the name when collapsed and adds the badge", () => {
    const ref = createRef<HTMLButtonElement>();
    const { rerender } = render(<ExtendedFab ref={ref} icon={<span />} label="Compose" placement="inline" />);
    expect(ref.current).toHaveAttribute("data-extended");
    rerender(<ExtendedFab ref={ref} icon={<span />} label="Compose" placement="inline" extended={false} badge={4} />);
    expect(screen.getByRole("button", { name: "Compose, 4" })).not.toHaveAttribute("data-extended");
  });
  it("renders on the server", () => {
    expect(renderToString(<ExtendedFab icon={<span />} label="Compose" />)).toContain("Compose");
  });
});
