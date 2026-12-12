import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Toggletip } from "../../src/components/toggletip";
describe("Toggletip", () => {
  it("renders a labelled icon button and forwards the ref", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Toggletip ref={ref} content="Billed on the 1st." className="ml-1" />);
    const button = screen.getByRole("button", { name: "More information" });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button.className).toContain("ml-1");
  });
  it("opens on click with the title, content and action (a11y)", () => {
    render(<Toggletip label="About seats" title="Seats" content="One per member." action={{ label: "Learn more", href: "#seats" }} />);
    fireEvent.click(screen.getByRole("button", { name: "About seats" }));
    expect(screen.getByRole("dialog", { name: "Seats" })).toHaveTextContent("One per member.");
    expect(screen.getByRole("link", { name: "Learn more" })).toHaveAttribute("href", "#seats");
  });
  it("renders on the server", () => {
    expect(renderToString(<Toggletip content="x" />)).toContain("More information");
  });
});
